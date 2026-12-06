// Workshop SMP - barriere de prairie (course de karts).
// Ce fichier et les fichiers kubejs/assets/kubejs/.../barriere_prairie* doivent etre identiques sur le
// serveur et chez les joueurs (nouveau bloc : sans la mise a jour du pack, on ne peut pas se connecter).
//  - Bloc entier qui bloque comme une barriere invisible (collision d'un bloc).
//  - La cloture est dessinee sur les 4 cotes (pas dessus ni dessous), sur les 3/4 du bas, le haut est
//    transparent. Comme le verre : on ne voit que la face tournee vers soi, et deux barrieres collees
//    cachent les faces entre elles (une rangee = une seule cloture continue).
//  - 4 dessins (propriete "variante"), tire au hasard a chaque pose (pas selon les coordonnees) :
//    casser et reposer peut donner un autre dessin.

const BarriereIntegerProperty = Java.loadClass('net.minecraft.world.level.block.state.properties.IntegerProperty')
const BARRIERE_VARIANTE = BarriereIntegerProperty.create('variante', 0, 3)

StartupEvents.registry('block', event => {
  const barriere = event.create('barriere_prairie')
    .property(BARRIERE_VARIANTE)
    .defaultState(state => state.set(BARRIERE_VARIANTE, 0))
    .placementState(state => state.set(BARRIERE_VARIANTE, Math.floor(Math.random() * 4)))
    .defaultCutout()
    .transparent(true)
    .opaque(false)
    .woodSoundType()
    .hardness(0.8)
    .resistance(3)
    .requiresTool(false)
    .tagBlock('minecraft:mineable/axe')
    .item(item => item.texture('kubejs:block/barriere_prairie_0'))
  // Un modele par dessin (fichiers kubejs/assets/kubejs/models/block/barriere_prairie_0..3.json).
  barriere.blockstateJson = {
    variants: {
      'variante=0': { model: 'kubejs:block/barriere_prairie_0' },
      'variante=1': { model: 'kubejs:block/barriere_prairie_1' },
      'variante=2': { model: 'kubejs:block/barriere_prairie_2' },
      'variante=3': { model: 'kubejs:block/barriere_prairie_3' }
    }
  }

  // Barriere de prairie sur dalle : demi-dalle d'herbe en bas (vert du biome, comme les dalles imitation)
  // et la meme cloture posee dessus. Le dessin depasse de 1/4 au-dessus du bloc (cloture de 0,5 a 1,25) ;
  // la collision reste celle d'un bloc, le bloc barriere pose au-dessus bloque le reste.
  const dalle = event.create('barriere_prairie_dalle')
    .property(BARRIERE_VARIANTE)
    .defaultState(state => state.set(BARRIERE_VARIANTE, 0))
    .placementState(state => state.set(BARRIERE_VARIANTE, Math.floor(Math.random() * 4)))
    .defaultCutout()
    .transparent(true)
    .opaque(false)
    .grassSoundType()
    .hardness(0.8)
    .resistance(3)
    .requiresTool(false)
    .tagBlock('minecraft:mineable/shovel')
    .color(0, 'grass')
    .item(item => item.color(0, 0x79C05A))
  dalle.blockstateJson = {
    variants: {
      'variante=0': { model: 'kubejs:block/barriere_prairie_dalle_0' },
      'variante=1': { model: 'kubejs:block/barriere_prairie_dalle_1' },
      'variante=2': { model: 'kubejs:block/barriere_prairie_dalle_2' },
      'variante=3': { model: 'kubejs:block/barriere_prairie_dalle_3' }
    }
  }
})