// Workshop SMP - mini-jeu Among Us (monde guac:amongus).
// Pendant une partie (/amongus partie : le joueur est dans l'equipe Imposteur ou Innocent), la camera est
// bloquee en 1re personne : F5 est annule a chaque tick. Les fantomes (spectateurs) et ceux qui ne jouent
// pas (equipe vide, ex. batisseurs) gardent la camera libre. Les equipes sont envoyees au client par le jeu
// lui-meme : aucun echange avec le serveur n'est necessaire.
// La minimap FTB Chunks est cachee dans ce monde par workshop_kart_map.js.

var AUC_DIM = 'guac:amongus'
var AucCameraType = null
var aucError = false

function aucInRound() {
  var p = Client.player
  if (p == null || Client.level == null || p.isSpectator()) return false
  if (kmCurrentDim() != AUC_DIM) return false   // lecture de la dimension : workshop_kart_map.js
  var t = p.getTeam()
  if (t == null) return false
  var n = String(t.getName())
  return n == 'Imposteur' || n == 'Innocent'
}

ClientEvents.tick(event => {
  try {
    if (!aucInRound()) return
    if (AucCameraType == null) AucCameraType = Java.loadClass('net.minecraft.client.CameraType')
    var o = Client.options
    if (o.getCameraType() != AucCameraType.FIRST_PERSON) o.setCameraType(AucCameraType.FIRST_PERSON)
  } catch (e) {
    if (!aucError) { aucError = true; console.warn('[amongus] camera : ' + e) }
  }
})
