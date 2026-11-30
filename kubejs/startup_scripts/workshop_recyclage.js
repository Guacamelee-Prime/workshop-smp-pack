// Workshop SMP - objets et bloc du recyclage (remplace Create Recycle Everything / Create Compact Exp)
// Ce fichier doit etre identique sur le serveur et chez les joueurs.

StartupEvents.registry('item', event => {
  event.create('diamond_shard')
  event.create('netherite_shard').fireResistant()
  event.create('feather_fluff')
})

StartupEvents.registry('block', event => {
  event.create('compressed_experience_block')
    .soundType('amethyst')
    .hardness(1.5)
    .resistance(6)
    .lightLevel(1.0)
    .requiresTool(false)
    .tagBlock('minecraft:mineable/pickaxe')
    .item(item => item.rarity('uncommon'))
})
