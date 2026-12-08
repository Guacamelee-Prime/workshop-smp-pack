// Workshop SMP - barrieres de prairie (course de karts).
// Ce fichier et les fichiers kubejs/assets/kubejs/.../barriere_prairie* doivent etre identiques sur le
// serveur et chez les joueurs (nouveau bloc : sans la mise a jour du pack, on ne peut pas se connecter).
//  - Bloc entier qui bloque comme une barriere invisible (collision d'un bloc).
//  - 4 faces (north / south / east / west) allumees ou eteintes une par une : une face allumee affiche
//    la cloture (3/4 du bas, haut transparent), visible des deux cotes, quels que soient les voisins.
//    A la pose : seule la face tournee vers le joueur. Un op change les faces au baton (clic droit,
//    server_scripts/workshop_barriere.js).
//  - 4 dessins (propriete "variante"), tire au hasard a chaque pose (pas selon les coordonnees).
//  - barriere_prairie_dalle : pareil, mais posee sur une demi-dalle d'herbe (cloture de 0,5 a 1,25).
// Les blocs poses avant les faces se chargent avec les 4 faces allumees (valeur par defaut).
// Clotures jamais noires : forge_data sky_light 13 = lumiere minimale (ombrage normal, pas de lueur la nuit).
// Avec la collision d'un bloc plein, Minecraft prend la lumiere du voisin, noire contre un bloc plein.

const BarriereIntegerProperty = Java.loadClass('net.minecraft.world.level.block.state.properties.IntegerProperty')
const BarriereStateProps = Java.loadClass('net.minecraft.world.level.block.state.properties.BlockStateProperties')
const BARRIERE_VARIANTE = BarriereIntegerProperty.create('variante', 0, 3)
const BARRIERE_FACES = {
  north: BarriereStateProps.NORTH,
  south: BarriereStateProps.SOUTH,
  east: BarriereStateProps.EAST,
  west: BarriereStateProps.WEST
}
const BARRIERE_ROT = { north: 0, east: 90, south: 180, west: 270 }

function barriereBlockstate(name, base) {
  const parts = []
  if (base) parts.push({ apply: { model: 'kubejs:block/' + base } })
  for (var v = 0; v < 4; v++) {
    for (var s in BARRIERE_ROT) {
      var when = { variante: String(v) }
      when[s] = 'true'
      parts.push({ when: when, apply: { model: 'kubejs:block/' + name + '_' + v, y: BARRIERE_ROT[s] } })
    }
  }
  return { multipart: parts }
}

function barriereSetup(builder) {
  builder.property(BARRIERE_VARIANTE)
  for (var s in BARRIERE_FACES) builder.property(BARRIERE_FACES[s])
  return builder
    .defaultState(state => {
      state.set(BARRIERE_VARIANTE, 0)
      for (var s in BARRIERE_FACES) state.set(BARRIERE_FACES[s], true)
    })
    .placementState(state => {
      state.set(BARRIERE_VARIANTE, Math.floor(Math.random() * 4))
      // Face tournee vers le joueur = l'oppose de la direction ou il regarde.
      var toward = String(state.getHorizontalDirection().getOpposite().getName())
      for (var s in BARRIERE_FACES) state.set(BARRIERE_FACES[s], s == toward)
    })
    .defaultCutout()
    .transparent(true)
    .opaque(false)
    .hardness(0.8)
    .resistance(3)
    .requiresTool(false)
}

StartupEvents.registry('block', event => {
  const barriere = barriereSetup(event.create('barriere_prairie'))
    .woodSoundType()
    .tagBlock('minecraft:mineable/axe')
    .item(item => item.parentModel('kubejs:block/barriere_prairie_objet'))
  barriere.blockstateJson = barriereBlockstate('barriere_prairie', null)

  const dalle = barriereSetup(event.create('barriere_prairie_dalle'))
    .grassSoundType()
    .tagBlock('minecraft:mineable/shovel')
    .color(0, 0x79D64B)   // vert fixe = herbe du biome guac:minijeu (grass_color 7984715)
    .item(item => item.parentModel('kubejs:block/barriere_prairie_dalle_objet').color(0, 0x79D64B))
  dalle.blockstateJson = barriereBlockstate('barriere_prairie_dalle', 'barriere_prairie_dalle_base')
})
