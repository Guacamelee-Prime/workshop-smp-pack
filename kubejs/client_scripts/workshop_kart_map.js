// Workshop SMP - carte du circuit facon Mario Kart dans le monde kart (guac:kart).
// - Pendant la course seulement (depart 3-2-1 compris) : dessine kubejs:textures/gui/kart_map.png a droite de l'ecran (place et taille de Mario Kart Wii :
//   ~42 % de la hauteur, un peu sous le milieu) avec un point par joueur a la couleur de son kart.
// - Positions des autres joueurs : envoyees par le serveur (server_scripts/kart_course.js, canal guac_kart_map).
// - Cache la minimap FTB Chunks tant qu'on est dans le monde kart ou Among Us (guac:amongus), la remet en sortant.

var KM_DIM = 'guac:kart'
var KM_TEX = 'kubejs:textures/gui/kart_map.png'
var KM_W = 522            // taille de l'image (px)
var KM_H = 483
var KM_X0 = -87           // coin nord-ouest de l'image dans le monde
var KM_Z0 = -81
var KM_PPB = 3            // pixels de l'image par bloc

var KM_COLORS = {
  white: 0xF9FFFE, orange: 0xF9801D, magenta: 0xC74EBD, light_blue: 0x3AB3DA, yellow: 0xFED83D,
  lime: 0x80C71F, pink: 0xF38BAA, gray: 0x474F52, light_gray: 0x9D9D97, cyan: 0x169C9C,
  purple: 0x8932B8, blue: 0x3C44AA, brown: 0x835432, green: 0x5E7C16, red: 0xB02E26, black: 0x1D1D21
}
var KM_DARK = { black: 1, gray: 1, blue: 1, brown: 1, green: 1, purple: 1 }

var kmPlayers = {}        // nom -> { color, x, z, dx, dz, seen }
var kmInKart = false
var kmFtbHidden = false
var kmFtbValue = null
var kmTick = 0
var kmRace = false      // course en cours (envoye par le serveur) : la carte ne s'affiche que la
var kmClock = 0         // ticks client
var kmLastData = -1000  // tick client du dernier envoi du serveur

function kmArgb(rgb) { return (0xFF << 24) | rgb }

var kmDimError = false

// KubeJS expose level.dimension comme propriete (ResourceLocation "guac:kart"), pas comme methode.
function kmCurrentDim() {
  try {
    if (Client.level == null || Client.player == null) return ''
    var d = Client.level.dimension
    if (typeof d == 'function') d = Client.level.dimension().location()
    var s = String(d)
    var m = s.match(/\/\s*([a-z0-9_.-]+:[a-z0-9_.\/-]+)\]/)   // au cas ou : "ResourceKey[minecraft:dimension / guac:kart]"
    return m ? m[1] : s
  } catch (e) {
    if (!kmDimError) { kmDimError = true; console.warn('[kart_map] dimension illisible : ' + e) }
    return ''
  }
}

function kmFtb() {
  if (kmFtbValue == null) {
    try { kmFtbValue = Java.loadClass('dev.ftb.mods.ftbchunks.client.FTBChunksClientConfig').MINIMAP_ENABLED }
    catch (e) { kmFtbValue = false; console.warn('[kart_map] minimap FTB introuvable : ' + e) }
  }
  return kmFtbValue || null
}

function kmSetFtbHidden(hide) {
  var v = kmFtb()
  if (v == null) return
  try {
    if (hide && !kmFtbHidden) {
      if (v.get()) { v.set(false); kmFtbHidden = true }
    } else if (!hide && kmFtbHidden) {
      v.set(true)
      kmFtbHidden = false
    }
  } catch (e) { console.warn('[kart_map] minimap FTB : ' + e) }
}

NetworkEvents.dataReceived('guac_kart_map', event => {
  var msg = String(event.data.getString('p'))
  kmTick++
  kmRace = event.data.getInt('r') == 1
  kmLastData = kmClock
  if (msg.length > 0) {
    var rows = msg.split(';')
    for (var i = 0; i < rows.length; i++) {
      var f = rows[i].split('|')
      if (f.length < 4) continue
      var x = Number(f[2])
      var z = Number(f[3])
      var o = kmPlayers.hasOwnProperty(f[0]) ? kmPlayers[f[0]] : null
      if (o == null) { o = { dx: x, dz: z }; kmPlayers[f[0]] = o }
      o.color = f[1]
      o.x = x
      o.z = z
      o.seen = kmTick
    }
  }
  for (var name in kmPlayers) {
    if (kmPlayers.hasOwnProperty(name) && kmPlayers[name].seen != kmTick) delete kmPlayers[name]
  }
})

ClientEvents.tick(event => {
  kmClock++
  var inKart = kmCurrentDim() == KM_DIM
  if (inKart != kmInKart) {
    kmInKart = inKart
    console.info('[kart_map] ' + (inKart ? 'entree dans' : 'sortie de') + ' ' + KM_DIM)
    kmPlayers = {}
  }
  // Minimap cachee aussi dans le monde Among Us (pour tout le monde, partie en cours ou non).
  kmSetFtbHidden(inKart || kmCurrentDim() == 'guac:amongus')
})

ClientEvents.loggedOut(event => {
  kmInKart = false
  kmPlayers = {}
  kmSetFtbHidden(false)
})

function kmDot(event, sx, sy, size, rgb, outline) {
  var o = size + 2
  event.rectangle(sx - o / 2, sy - o / 2, 0, o, o, outline)
  event.rectangle(sx - size / 2, sy - size / 2, 0, size, size, kmArgb(rgb))
}

ClientEvents.paintScreen(event => {
  if (event.inventory || !kmInKart) return
  if (!kmRace || kmClock - kmLastData > 40) return   // seulement pendant la course
  if (Client.options.hideGui) return
  var H = event.height
  var h = H * 0.42
  var w = h * KM_W / KM_H
  var x = event.width - w - 10
  var y = (H - h) / 2 + H * 0.06
  var k = KM_PPB * w / KM_W          // pixels ecran par bloc

  // La carte
  event.setPositionColorTextureShader()
  event.setShaderTexture(KM_TEX)
  event.blend(true)
  event.beginQuads(true)
  event.rectangle(x, y, 0, w, h, -1, 0, 0, 1, 1)
  event.end()

  // Les joueurs (les autres d'abord, soi-meme par-dessus)
  var me = Client.player
  var myName = me == null ? '' : String(me.username)
  var dot = Math.max(3, Math.round(h * 0.028))
  event.setPositionColorShader()
  event.blend(true)
  event.beginQuads(false)
  var myColor = 'white'
  for (var name in kmPlayers) {
    if (!kmPlayers.hasOwnProperty(name)) continue
    var p = kmPlayers[name]
    if (name == myName) { myColor = p.color; continue }
    p.dx += (p.x - p.dx) * 0.3
    p.dz += (p.z - p.dz) * 0.3
    var rgb = KM_COLORS.hasOwnProperty(p.color) ? KM_COLORS[p.color] : 0xF9FFFE
    kmDot(event, x + (p.dx - KM_X0) * k, y + (p.dz - KM_Z0) * k, dot,
      rgb, KM_DARK.hasOwnProperty(p.color) ? 0xFFFFFFFF | 0 : 0xFF1A1A1A | 0)
  }
  if (me != null) {
    var mrgb = KM_COLORS.hasOwnProperty(myColor) ? KM_COLORS[myColor] : 0xF9FFFE
    var mx = x + (Number(me.x) - KM_X0) * k
    var mz = y + (Number(me.z) - KM_Z0) * k
    event.rectangle(mx - (dot + 6) / 2, mz - (dot + 6) / 2, 0, dot + 6, dot + 6, 0xFF1A1A1A | 0)
    kmDot(event, mx, mz, dot + 2, mrgb, -1)
  }
  event.end()
})
