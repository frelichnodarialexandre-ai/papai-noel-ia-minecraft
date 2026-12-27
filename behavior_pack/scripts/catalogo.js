/**
 * Catálogo combinatório modular do Papai Noel (100% offline, em português do Brasil).
 *
 * Estrutura combinatória (Base x Modo/Quantidade x Modificador/Entrega/Bônus):
 *  - Mobs e Bichos: 81 criaturas x 6 modos x 6 modificadores = 2.916 combinações
 *  - Armas e Armaduras: 42 equipamentos x 5 modos x 8 modificadores = 1.680 combinações
 *  - Blocos: 152 blocos x 5 modos x 4 entregas = 3.040 combinações
 *  - Comidas e Poções: 60 consumíveis x 5 modos x 4 bônus = 1.200 combinações
 *  Total geral: 8.836 combinações válidas com IDs reais do Minecraft Bedrock Edition.
 */

export const CONFIG_SEGURANCA = {
  // Altere para true se quiser liberar mobs/itens destrutivos (Wither, Ender Dragon, TNT, Creeper, etc.)
  modoCaos: false,
  // Limite máximo de mobs invocados por pedido para evitar lag no celular
  maxMobsPorPedido: 10,
  // Limite máximo de blocos colocados no mundo por pedido (torre/plataforma)
  maxBlocosConstrucao: 40,
  // Limite máximo de itens empilhados fora do modo baú cheio
  maxItensPorPedido: 64
};

// ============================================================================
// 1. MOBS E BICHOS (81 criaturas x 6 modos x 6 modificadores = 2.916)
// ============================================================================
export const MOBS_BASE = [
  // Animais amigáveis e companheiros (usados também no sorteio de "bichos")
  { id: "minecraft:wolf", nome: "Lobo", amigavel: true, suportaBebe: true, sinonimos: ["lobo", "lobos", "cachorro", "cachorros", "cao", "caes", "dog", "dogs", "doguinho", "pet", "pets", "auau", "filhote"] },
  { id: "minecraft:cat", nome: "Gato", amigavel: true, suportaBebe: true, sinonimos: ["gato", "gatos", "gatinho", "gatinhos", "felino", "bichano", "miau", "cat"] },
  { id: "minecraft:fox", nome: "Raposa", amigavel: true, suportaBebe: true, sinonimos: ["raposa", "raposas", "raposinha", "fox"] },
  { id: "minecraft:cow", nome: "Vaca", amigavel: true, suportaBebe: true, sinonimos: ["vaca", "vacas", "vaquinha", "boi", "gado", "bezerro", "cow"] },
  { id: "minecraft:mooshroom", nome: "Coguvaca", amigavel: true, suportaBebe: true, sinonimos: ["coguvaca", "coguvacas", "vaca cogumelo", "mooshroom"] },
  { id: "minecraft:pig", nome: "Porco", amigavel: true, suportaBebe: true, sinonimos: ["porco", "porcos", "porquinho", "leitao", "pig"] },
  { id: "minecraft:sheep", nome: "Ovelha", amigavel: true, suportaBebe: true, sinonimos: ["ovelha", "ovelhas", "ovelhinha", "carneiro", "cordeiro", "sheep"] },
  { id: "minecraft:chicken", nome: "Galinha", amigavel: true, suportaBebe: true, sinonimos: ["galinha", "galinhas", "frango", "pintinho", "galo", "chicken"] },
  { id: "minecraft:rabbit", nome: "Coelho", amigavel: true, suportaBebe: true, sinonimos: ["coelho", "coelhos", "coelhinho", "lebre", "rabbit"] },
  { id: "minecraft:horse", nome: "Cavalo", amigavel: true, suportaBebe: true, sinonimos: ["cavalo", "cavalos", "cavalinho", "ponei", "potro", "egua", "horse"] },
  { id: "minecraft:donkey", nome: "Burro", amigavel: true, suportaBebe: true, sinonimos: ["burro", "burros", "jumento", "asno", "burrinho", "donkey"] },
  { id: "minecraft:mule", nome: "Mula", amigavel: true, suportaBebe: true, sinonimos: ["mula", "mulas", "mule"] },
  { id: "minecraft:llama", nome: "Lhama", amigavel: true, suportaBebe: true, sinonimos: ["lhama", "lhamas", "alpaca", "llama"] },
  { id: "minecraft:trader_llama", nome: "Lhama Comerciante", amigavel: true, suportaBebe: true, sinonimos: ["lhama comerciante", "lhama ambulante", "lhama azul"] },
  { id: "minecraft:camel", nome: "Camelo", amigavel: true, suportaBebe: true, sinonimos: ["camelo", "camelos", "dromedario", "camel"] },
  { id: "minecraft:goat", nome: "Cabra", amigavel: true, suportaBebe: true, sinonimos: ["cabra", "cabras", "bode", "cabrito", "goat"] },
  { id: "minecraft:panda", nome: "Panda", amigavel: true, suportaBebe: true, sinonimos: ["panda", "pandas", "urso panda", "pandinha"] },
  { id: "minecraft:polar_bear", nome: "Urso Polar", amigavel: true, suportaBebe: true, sinonimos: ["urso polar", "urso", "ursos", "ursinho", "polar bear"] },
  { id: "minecraft:bee", nome: "Abelha", amigavel: true, suportaBebe: true, sinonimos: ["abelha", "abelhas", "abelhinha", "bee"] },
  { id: "minecraft:parrot", nome: "Papagaio", amigavel: true, suportaBebe: false, sinonimos: ["papagaio", "papagaios", "arara", "passaro", "passarinho", "ave", "parrot"] },
  { id: "minecraft:ocelot", nome: "Jaguatirica", amigavel: true, suportaBebe: true, sinonimos: ["jaguatirica", "jaguatiricas", "ocelote", "onca", "ocelot"] },
  { id: "minecraft:axolotl", nome: "Axolote", amigavel: true, suportaBebe: true, sinonimos: ["axolote", "axolotes", "axolotl", "axolot"] },
  { id: "minecraft:frog", nome: "Sapo", amigavel: true, suportaBebe: false, sinonimos: ["sapo", "sapos", "sapinho", "ra", "perereca", "frog"] },
  { id: "minecraft:tadpole", nome: "Girino", amigavel: true, suportaBebe: false, sinonimos: ["girino", "girinos", "tadpole"] },
  { id: "minecraft:turtle", nome: "Tartaruga", amigavel: true, suportaBebe: true, sinonimos: ["tartaruga", "tartarugas", "jabuti", "cagado", "turtle"] },
  { id: "minecraft:dolphin", nome: "Golfinho", amigavel: true, suportaBebe: false, sinonimos: ["golfinho", "golfinhos", "dolphin"] },
  { id: "minecraft:squid", nome: "Lula", amigavel: true, suportaBebe: false, sinonimos: ["lula", "lulas", "polvo", "squid"] },
  { id: "minecraft:glow_squid", nome: "Lula Brilhante", amigavel: true, suportaBebe: false, sinonimos: ["lula brilhante", "lula neon", "glow squid"] },
  { id: "minecraft:cod", nome: "Bacalhau", amigavel: true, suportaBebe: false, sinonimos: ["bacalhau", "peixe", "peixes", "peixinho", "cod"] },
  { id: "minecraft:salmon", nome: "Salmão", amigavel: true, suportaBebe: false, sinonimos: ["salmao", "salmoes", "salmon"] },
  { id: "minecraft:tropicalfish", nome: "Peixe Tropical", amigavel: true, suportaBebe: false, sinonimos: ["peixe tropical", "nemo", "peixe colorido", "tropicalfish"] },
  { id: "minecraft:pufferfish", nome: "Baiacu", amigavel: true, suportaBebe: false, sinonimos: ["baiacu", "baiacus", "pufferfish"] },
  { id: "minecraft:allay", nome: "Allay", amigavel: true, suportaBebe: false, sinonimos: ["allay", "allays", "fada", "fadinha", "ajudante"] },
  { id: "minecraft:sniffer", nome: "Farejador", amigavel: true, suportaBebe: true, sinonimos: ["farejador", "sniffer", "sniffers"] },
  { id: "minecraft:armadillo", nome: "Tatu", amigavel: true, suportaBebe: true, sinonimos: ["tatu", "tatus", "tatuzinho", "armadillo"] },
  { id: "minecraft:bat", nome: "Morcego", amigavel: true, suportaBebe: false, sinonimos: ["morcego", "morcegos", "bat"] },
  { id: "minecraft:strider", nome: "Lavagante", amigavel: true, suportaBebe: true, sinonimos: ["lavagante", "strider", "striders"] },
  { id: "minecraft:snow_golem", nome: "Boneco de Neve", amigavel: true, suportaBebe: false, sinonimos: ["boneco de neve", "golem de neve", "olaf", "snow golem"] },
  { id: "minecraft:iron_golem", nome: "Golem de Ferro", amigavel: true, suportaBebe: false, sinonimos: ["golem de ferro", "golem", "golens", "iron golem"] },
  { id: "minecraft:villager_v2", nome: "Aldeão", amigavel: true, suportaBebe: true, sinonimos: ["aldeao", "aldeoes", "villager", "villagers", "morador"] },
  { id: "minecraft:wandering_trader", nome: "Vendedor Ambulante", amigavel: true, suportaBebe: false, sinonimos: ["vendedor ambulante", "comerciante", "mercador", "trader"] },
  { id: "minecraft:skeleton_horse", nome: "Cavalo Esqueleto", amigavel: true, suportaBebe: false, sinonimos: ["cavalo esqueleto", "skeleton horse"] },
  { id: "minecraft:zombie_horse", nome: "Cavalo Zumbi", amigavel: true, suportaBebe: false, sinonimos: ["cavalo zumbi", "zombie horse"] },

  // Mobs neutros e hostis comuns
  { id: "minecraft:zombie", nome: "Zumbi", amigavel: false, suportaBebe: true, sinonimos: ["zumbi", "zumbis", "zombie", "zombies"] },
  { id: "minecraft:husk", nome: "Zumbi Seco", amigavel: false, suportaBebe: true, sinonimos: ["zumbi seco", "husk", "mumia"] },
  { id: "minecraft:drowned", nome: "Afogado", amigavel: false, suportaBebe: true, sinonimos: ["afogado", "afogados", "drowned", "zumbi da agua"] },
  { id: "minecraft:zombie_villager_v2", nome: "Aldeão Zumbi", amigavel: false, suportaBebe: true, sinonimos: ["aldeao zumbi", "villager zumbi"] },
  { id: "minecraft:skeleton", nome: "Esqueleto", amigavel: false, suportaBebe: false, sinonimos: ["esqueleto", "esqueletos", "caveira", "skeleton"] },
  { id: "minecraft:stray", nome: "Esqueleto Errante", amigavel: false, suportaBebe: false, sinonimos: ["errante", "esqueleto de gelo", "stray"] },
  { id: "minecraft:bogged", nome: "Esqueleto Pantanoso", amigavel: false, suportaBebe: false, sinonimos: ["pantanoso", "bogged", "esqueleto do pantano"] },
  { id: "minecraft:wither_skeleton", nome: "Esqueleto Wither", amigavel: false, suportaBebe: false, sinonimos: ["esqueleto wither", "wither skeleton"] },
  { id: "minecraft:spider", nome: "Aranha", amigavel: false, suportaBebe: false, sinonimos: ["aranha", "aranhas", "spider"] },
  { id: "minecraft:cave_spider", nome: "Aranha da Caverna", amigavel: false, suportaBebe: false, sinonimos: ["aranha da caverna", "aranha venenosa", "cave spider"] },
  { id: "minecraft:slime", nome: "Slime", amigavel: false, suportaBebe: false, sinonimos: ["slime", "slimes", "geleia", "gosma"] },
  { id: "minecraft:magma_cube", nome: "Cubo de Magma", amigavel: false, suportaBebe: false, sinonimos: ["cubo de magma", "slime de fogo", "magma cube"] },
  { id: "minecraft:enderman", nome: "Enderman", amigavel: false, suportaBebe: false, sinonimos: ["enderman", "endermans", "endermen"] },
  { id: "minecraft:endermite", nome: "Endermite", amigavel: false, suportaBebe: false, sinonimos: ["endermite", "endermites"] },
  { id: "minecraft:silverfish", nome: "Traça", amigavel: false, suportaBebe: false, sinonimos: ["traca", "tracas", "silverfish"] },
  { id: "minecraft:witch", nome: "Bruxa", amigavel: false, suportaBebe: false, sinonimos: ["bruxa", "bruxas", "witch"] },
  { id: "minecraft:pillager", nome: "Saqueador", amigavel: false, suportaBebe: false, sinonimos: ["saqueador", "saqueadores", "pillager"] },
  { id: "minecraft:vindicator", nome: "Vingador", amigavel: false, suportaBebe: false, sinonimos: ["vingador", "vingadores", "vindicator"] },
  { id: "minecraft:evocation_illager", nome: "Evocador", amigavel: false, suportaBebe: false, sinonimos: ["evocador", "evocadores", "evoker"] },
  { id: "minecraft:vex", nome: "Vex", amigavel: false, suportaBebe: false, sinonimos: ["vex", "espirito", "fantasminha"] },
  { id: "minecraft:phantom", nome: "Fantasma", amigavel: false, suportaBebe: false, sinonimos: ["fantasma", "fantasmas", "phantom"] },
  { id: "minecraft:piglin", nome: "Piglin", amigavel: false, suportaBebe: true, sinonimos: ["piglin", "piglins"] },
  { id: "minecraft:piglin_brute", nome: "Piglin Bárbaro", amigavel: false, suportaBebe: false, sinonimos: ["piglin barbaro", "piglin brute"] },
  { id: "minecraft:zombie_pigman", nome: "Piglin Zumbificado", amigavel: false, suportaBebe: true, sinonimos: ["piglin zumbi", "porco zumbi", "zombie pigman"] },
  { id: "minecraft:hoglin", nome: "Hoglin", amigavel: false, suportaBebe: true, sinonimos: ["hoglin", "hoglins", "javali"] },
  { id: "minecraft:zoglin", nome: "Zoglin", amigavel: false, suportaBebe: true, sinonimos: ["zoglin", "zoglins"] },
  { id: "minecraft:breeze", nome: "Breeze", amigavel: false, suportaBebe: false, sinonimos: ["breeze", "brisa"] },
  { id: "minecraft:shulker", nome: "Shulker", amigavel: false, suportaBebe: false, sinonimos: ["shulker", "shulkers"] },
  { id: "minecraft:guardian", nome: "Guardião", amigavel: false, suportaBebe: false, sinonimos: ["guardiao", "guardioes", "guardian"] },
  { id: "minecraft:creaking", nome: "Rangente", amigavel: false, suportaBebe: false, sinonimos: ["rangente", "creaking"] },

  // Mobs destrutivos ou chefes (bloqueados quando modoCaos === false)
  { id: "minecraft:blaze", nome: "Blaze", amigavel: false, suportaBebe: false, perigoso: true, sinonimos: ["blaze", "blazes", "chama"] },
  { id: "minecraft:creeper", nome: "Creeper", amigavel: false, suportaBebe: false, perigoso: true, sinonimos: ["creeper", "creepers", "criper"] },
  { id: "minecraft:ghast", nome: "Ghast", amigavel: false, suportaBebe: false, perigoso: true, sinonimos: ["ghast", "ghasts"] },
  { id: "minecraft:ravager", nome: "Devastador", amigavel: false, suportaBebe: false, perigoso: true, sinonimos: ["devastador", "ravager"] },
  { id: "minecraft:elder_guardian", nome: "Guardião Ancião", amigavel: false, suportaBebe: false, perigoso: true, sinonimos: ["guardiao anciao", "elder guardian"] },
  { id: "minecraft:warden", nome: "Warden", amigavel: false, suportaBebe: false, perigoso: true, sinonimos: ["warden", "guardiao profundo"] },
  { id: "minecraft:wither", nome: "Wither", amigavel: false, suportaBebe: false, perigoso: true, sinonimos: ["wither", "chefe wither", "boss wither"] },
  { id: "minecraft:ender_dragon", nome: "Dragão do End", amigavel: false, suportaBebe: false, perigoso: true, sinonimos: ["dragao", "dragao do end", "ender dragon"] }
];

export const MOBS_MODOS = [
  { id: "1", nome: "Único (1)", quantidade: 1, padrao: "frente", palavras: ["um", "uma", "unico", "sozinho"] },
  { id: "3", nome: "Trio (3)", quantidade: 3, padrao: "frente", palavras: ["trio", "tres", "alguns", "poucos"] },
  { id: "5", nome: "Bando (5)", quantidade: 5, padrao: "frente", palavras: ["bando", "cinco", "grupo", "turma", "varios"] },
  { id: "10", nome: "Manada (10)", quantidade: 10, padrao: "frente", palavras: ["manada", "dez", "muitos", "monte", "exercito", "horda", "cheio"] },
  { id: "chuva", nome: "Chuva do Céu", quantidade: 6, padrao: "chuva", palavras: ["chuva", "chovendo", "ceu", "caindo"] },
  { id: "roda", nome: "Roda ao Redor", quantidade: 6, padrao: "roda", palavras: ["roda", "circulo", "redor", "volta", "cercado"] }
];

export const MOBS_MODIFICADORES = [
  { id: "normal", nome: "Normal", palavras: ["normal", "comum", "padrao"] },
  { id: "rapido", nome: "Rápido", palavras: ["rapido", "rapida", "rapidos", "rapidas", "veloz", "velozes", "turbo", "flash", "corredor"] },
  { id: "resistente", nome: "Resistente", palavras: ["resistente", "resistentes", "forte", "fortes", "tanque", "blindado", "imortal", "poderoso"] },
  { id: "bebe", nome: "Bebê", palavras: ["bebe", "bebes", "filhote", "filhotes", "pequeno", "pequenos", "mini", "nenem", "fofo", "fofinho"] },
  { id: "nome_colorido", nome: "Nome Colorido", palavras: ["colorido", "colorida", "coloridos", "nome", "arco iris", "natalino", "brilhoso", "especial"] },
  { id: "com_efeito", nome: "Com Efeito Mágico", palavras: ["efeito", "efeitos", "magico", "magica", "brilhante", "encantado", "festa", "fogos"] }
];

// ============================================================================
// 2. ARMAS E ARMADURAS (42 equipamentos x 5 modos x 8 modificadores = 1.680)
// ============================================================================
export const EQUIPAMENTOS_BASE = [
  // Espadas
  { id: "minecraft:wooden_sword", nome: "Espada de Madeira", tipo: "espada", tier: "madeira", sinonimos: ["espada de madeira", "espada madeira"] },
  { id: "minecraft:stone_sword", nome: "Espada de Pedra", tipo: "espada", tier: "pedra", sinonimos: ["espada de pedra", "espada pedra"] },
  { id: "minecraft:iron_sword", nome: "Espada de Ferro", tipo: "espada", tier: "ferro", sinonimos: ["espada de ferro", "espada ferro"] },
  { id: "minecraft:golden_sword", nome: "Espada de Ouro", tipo: "espada", tier: "ouro", sinonimos: ["espada de ouro", "espada dourada"] },
  { id: "minecraft:diamond_sword", nome: "Espada de Diamante", tipo: "espada", tier: "diamante", sinonimos: ["espada", "espadas", "espada de diamante", "espada dima", "lamina"] },
  { id: "minecraft:netherite_sword", nome: "Espada de Netherita", tipo: "espada", tier: "netherita", sinonimos: ["espada de netherita", "espada de netherite", "espada suprema"] },

  // Machados
  { id: "minecraft:iron_axe", nome: "Machado de Ferro", tipo: "machado", tier: "ferro", sinonimos: ["machado de ferro"] },
  { id: "minecraft:golden_axe", nome: "Machado de Ouro", tipo: "machado", tier: "ouro", sinonimos: ["machado de ouro"] },
  { id: "minecraft:diamond_axe", nome: "Machado de Diamante", tipo: "machado", tier: "diamante", sinonimos: ["machado", "machados", "machado de diamante"] },
  { id: "minecraft:netherite_axe", nome: "Machado de Netherita", tipo: "machado", tier: "netherita", sinonimos: ["machado de netherita", "machado de netherite"] },

  // Picaretas
  { id: "minecraft:iron_pickaxe", nome: "Picareta de Ferro", tipo: "picareta", tier: "ferro", sinonimos: ["picareta de ferro"] },
  { id: "minecraft:golden_pickaxe", nome: "Picareta de Ouro", tipo: "picareta", tier: "ouro", sinonimos: ["picareta de ouro"] },
  { id: "minecraft:diamond_pickaxe", nome: "Picareta de Diamante", tipo: "picareta", tier: "diamante", sinonimos: ["picareta", "picaretas", "picareta de diamante", "picareta dima"] },
  { id: "minecraft:netherite_pickaxe", nome: "Picareta de Netherita", tipo: "picareta", tier: "netherita", sinonimos: ["picareta de netherita", "picareta de netherite"] },

  // Pás e enxadas
  { id: "minecraft:diamond_shovel", nome: "Pá de Diamante", tipo: "ferramenta", tier: "diamante", sinonimos: ["pa", "pa de diamante", "pazinha"] },
  { id: "minecraft:netherite_shovel", nome: "Pá de Netherita", tipo: "ferramenta", tier: "netherita", sinonimos: ["pa de netherita", "pa de netherite"] },
  { id: "minecraft:diamond_hoe", nome: "Enxada de Diamante", tipo: "ferramenta", tier: "diamante", sinonimos: ["enxada", "enxada de diamante"] },
  { id: "minecraft:netherite_hoe", nome: "Enxada de Netherita", tipo: "ferramenta", tier: "netherita", sinonimos: ["enxada de netherita", "enxada de netherite"] },

  // Armas especiais e utilitários de combate
  { id: "minecraft:bow", nome: "Arco", tipo: "arco", tier: "especial", sinonimos: ["arco", "arcos", "arco e flecha", "bow"] },
  { id: "minecraft:crossbow", nome: "Besta", tipo: "besta", tier: "especial", sinonimos: ["besta", "bestas", "balestra", "crossbow"] },
  { id: "minecraft:trident", nome: "Tridente", tipo: "tridente", tier: "especial", sinonimos: ["tridente", "tridentes", "lanca", "trident"] },
  { id: "minecraft:mace", nome: "Maça", tipo: "maca", tier: "especial", sinonimos: ["maca de guerra", "clava", "martelo", "mace"] },
  { id: "minecraft:shield", nome: "Escudo", tipo: "escudo", tier: "especial", sinonimos: ["escudo", "escudos", "shield"] },
  { id: "minecraft:fishing_rod", nome: "Vara de Pescar", tipo: "vara", tier: "especial", sinonimos: ["vara", "vara de pescar", "vara de pesca", "pesca"] },

  // Capacetes
  { id: "minecraft:leather_helmet", nome: "Capacete de Couro", tipo: "armadura", tier: "couro", sinonimos: ["capacete de couro", "chapeu de couro"] },
  { id: "minecraft:iron_helmet", nome: "Capacete de Ferro", tipo: "armadura", tier: "ferro", sinonimos: ["capacete de ferro"] },
  { id: "minecraft:golden_helmet", nome: "Capacete de Ouro", tipo: "armadura", tier: "ouro", sinonimos: ["capacete de ouro", "coroa"] },
  { id: "minecraft:diamond_helmet", nome: "Capacete de Diamante", tipo: "armadura", tier: "diamante", sinonimos: ["capacete", "capacete de diamante", "elmo"] },
  { id: "minecraft:netherite_helmet", nome: "Capacete de Netherita", tipo: "armadura", tier: "netherita", sinonimos: ["capacete de netherita", "capacete de netherite"] },

  // Peitorais
  { id: "minecraft:leather_chestplate", nome: "Peitoral de Couro", tipo: "armadura", tier: "couro", sinonimos: ["peitoral de couro", "casaco de couro"] },
  { id: "minecraft:iron_chestplate", nome: "Peitoral de Ferro", tipo: "armadura", tier: "ferro", sinonimos: ["peitoral de ferro", "armadura de ferro"] },
  { id: "minecraft:golden_chestplate", nome: "Peitoral de Ouro", tipo: "armadura", tier: "ouro", sinonimos: ["peitoral de ouro", "armadura de ouro"] },
  { id: "minecraft:diamond_chestplate", nome: "Peitoral de Diamante", tipo: "armadura", tier: "diamante", sinonimos: ["peitoral", "peitoral de diamante", "armadura", "armaduras", "armadura de diamante"] },
  { id: "minecraft:netherite_chestplate", nome: "Peitoral de Netherita", tipo: "armadura", tier: "netherita", sinonimos: ["peitoral de netherita", "armadura de netherita", "armadura de netherite"] },

  // Calças
  { id: "minecraft:iron_leggings", nome: "Calças de Ferro", tipo: "armadura", tier: "ferro", sinonimos: ["calca de ferro", "calcas de ferro"] },
  { id: "minecraft:golden_leggings", nome: "Calças de Ouro", tipo: "armadura", tier: "ouro", sinonimos: ["calca de ouro", "calcas de ouro"] },
  { id: "minecraft:diamond_leggings", nome: "Calças de Diamante", tipo: "armadura", tier: "diamante", sinonimos: ["calca", "calcas", "calca de diamante", "calcas de diamante"] },
  { id: "minecraft:netherite_leggings", nome: "Calças de Netherita", tipo: "armadura", tier: "netherita", sinonimos: ["calca de netherita", "calcas de netherita"] },

  // Botas e Elitro
  { id: "minecraft:iron_boots", nome: "Botas de Ferro", tipo: "armadura", tier: "ferro", sinonimos: ["bota de ferro", "botas de ferro"] },
  { id: "minecraft:diamond_boots", nome: "Botas de Diamante", tipo: "armadura", tier: "diamante", sinonimos: ["bota", "botas", "bota de diamante", "botas de diamante"] },
  { id: "minecraft:netherite_boots", nome: "Botas de Netherita", tipo: "armadura", tier: "netherita", sinonimos: ["bota de netherita", "botas de netherita"] },
  { id: "minecraft:elytra", nome: "Elitro (Asas)", tipo: "asa", tier: "especial", sinonimos: ["elitro", "elytra", "asa", "asas", "voar"] }
];

export const EQUIPAMENTOS_MODOS = [
  { id: "simples", nome: "Simples", nivelBase: 0, palavras: ["simples", "basico", "comum", "normal"] },
  { id: "bom", nome: "Bom (Encantado)", nivelBase: 2, palavras: ["bom", "boa", "legal", "encantado", "encantada", "forte"] },
  { id: "maximo", nome: "Máximo (OP)", nivelBase: 5, palavras: ["maximo", "maxima", "op", "apelao", "supremo", "suprema", "full", "top", "lendario", "insano", "deus"] },
  { id: "kit", nome: "Kit Completo", nivelBase: 3, palavras: ["kit", "conjunto", "set", "completo", "completa", "pacote", "combo"] },
  { id: "aleatorio", nome: "Aleatório Mágico", nivelBase: 3, palavras: ["aleatorio", "surpresa", "sorteio", "misterioso", "qualquer"] }
];

export const EQUIPAMENTOS_MODIFICADORES = [
  { id: "normal", nome: "Padrão", encantamentos: [], palavras: ["padrao"] },
  { id: "afiado", nome: "Afiado / Poderoso", encantamentos: ["sharpness", "power", "impaling", "efficiency"], palavras: ["afiado", "afiada", "dano", "poder", "forte", "letal"] },
  { id: "fogo", nome: "Chamas", encantamentos: ["fire_aspect", "flame", "fire_protection"], palavras: ["fogo", "flamejante", "chamas", "queimando", "quente"] },
  { id: "inquebravel", nome: "Inquebrável + Remendo", encantamentos: ["unbreaking", "mending"], palavras: ["inquebravel", "eterno", "infinito", "remendo", "duravel"] },
  { id: "repulsao", nome: "Repulsão", encantamentos: ["knockback", "punch", "thorns"], palavras: ["repulsao", "empurrao", "knockback", "espinhos"] },
  { id: "saque", nome: "Saque / Fortuna", encantamentos: ["looting", "fortune", "luck_of_the_sea"], palavras: ["saque", "fortuna", "sorte", "pilhagem", "rico"] },
  { id: "protecao", nome: "Proteção Total", encantamentos: ["protection", "feather_falling", "respiration"], palavras: ["protecao", "defesa", "blindado", "seguro", "leve"] },
  { id: "turbo", nome: "Turbo Natalino", encantamentos: ["efficiency", "quick_charge", "swift_sneak", "depth_strider"], efeitoJogador: "speed", palavras: ["turbo", "rapido", "veloz", "agil", "velocidade"] }
];

// ============================================================================
// 3. BLOCOS (152 blocos x 5 modos x 4 entregas = 3.040)
// ============================================================================
export const BLOCOS_BASE = [
  // Minérios e blocos preciosos (18)
  { id: "minecraft:diamond_block", nome: "Bloco de Diamante", sinonimos: ["diamante", "diamantes", "dima", "bloco de diamante"] },
  { id: "minecraft:emerald_block", nome: "Bloco de Esmeralda", sinonimos: ["esmeralda", "esmeraldas", "bloco de esmeralda"] },
  { id: "minecraft:gold_block", nome: "Bloco de Ouro", sinonimos: ["ouro", "bloco de ouro", "dourado"] },
  { id: "minecraft:iron_block", nome: "Bloco de Ferro", sinonimos: ["ferro", "bloco de ferro"] },
  { id: "minecraft:netherite_block", nome: "Bloco de Netherita", sinonimos: ["netherita", "netherite", "bloco de netherita"] },
  { id: "minecraft:lapis_block", nome: "Bloco de Lápis-Lazúli", sinonimos: ["lapis", "lapis lazuli", "bloco de lapis"] },
  { id: "minecraft:redstone_block", nome: "Bloco de Redstone", sinonimos: ["redstone", "bloco de redstone"] },
  { id: "minecraft:coal_block", nome: "Bloco de Carvão", sinonimos: ["carvao", "bloco de carvao"] },
  { id: "minecraft:copper_block", nome: "Bloco de Cobre", sinonimos: ["cobre", "bloco de cobre"] },
  { id: "minecraft:amethyst_block", nome: "Bloco de Ametista", sinonimos: ["ametista", "bloco de ametista", "cristal roxo"] },
  { id: "minecraft:quartz_block", nome: "Bloco de Quartzo", sinonimos: ["quartzo", "bloco de quartzo"] },
  { id: "minecraft:diamond_ore", nome: "Minério de Diamante", sinonimos: ["minerio de diamante"] },
  { id: "minecraft:emerald_ore", nome: "Minério de Esmeralda", sinonimos: ["minerio de esmeralda"] },
  { id: "minecraft:gold_ore", nome: "Minério de Ouro", sinonimos: ["minerio de ouro"] },
  { id: "minecraft:iron_ore", nome: "Minério de Ferro", sinonimos: ["minerio de ferro"] },
  { id: "minecraft:ancient_debris", nome: "Detritos Ancestrais", sinonimos: ["detritos ancestrais", "ancient debris"] },
  { id: "minecraft:raw_gold_block", nome: "Bloco de Ouro Bruto", sinonimos: ["ouro bruto"] },
  { id: "minecraft:raw_iron_block", nome: "Bloco de Ferro Bruto", sinonimos: ["ferro bruto"] },

  // Pedras e construção (22)
  { id: "minecraft:stone", nome: "Pedra", sinonimos: ["pedra", "pedras", "stone"] },
  { id: "minecraft:cobblestone", nome: "Pedregulho", sinonimos: ["pedregulho", "cobblestone", "pedra quebrada"] },
  { id: "minecraft:stone_bricks", nome: "Tijolos de Pedra", sinonimos: ["tijolo de pedra", "tijolos de pedra"] },
  { id: "minecraft:mossy_stone_bricks", nome: "Tijolos de Pedra com Musgo", sinonimos: ["tijolo com musgo", "pedra com musgo"] },
  { id: "minecraft:cracked_stone_bricks", nome: "Tijolos de Pedra Rachados", sinonimos: ["tijolo rachado"] },
  { id: "minecraft:chiseled_stone_bricks", nome: "Tijolos de Pedra Talhados", sinonimos: ["tijolo talhado"] },
  { id: "minecraft:smooth_stone", nome: "Pedra Lisa", sinonimos: ["pedra lisa"] },
  { id: "minecraft:granite", nome: "Granito", sinonimos: ["granito"] },
  { id: "minecraft:polished_granite", nome: "Granito Polido", sinonimos: ["granito polido"] },
  { id: "minecraft:diorite", nome: "Diorito", sinonimos: ["diorito"] },
  { id: "minecraft:polished_diorite", nome: "Diorito Polido", sinonimos: ["diorito polido"] },
  { id: "minecraft:andesite", nome: "Andesito", sinonimos: ["andesito"] },
  { id: "minecraft:polished_andesite", nome: "Andesito Polido", sinonimos: ["andesito polido"] },
  { id: "minecraft:deepslate", nome: "Ardósia Profunda", sinonimos: ["ardosia", "deepslate"] },
  { id: "minecraft:cobbled_deepslate", nome: "Pedregulho de Ardósia", sinonimos: ["pedregulho de ardosia"] },
  { id: "minecraft:deepslate_bricks", nome: "Tijolos de Ardósia", sinonimos: ["tijolo de ardosia", "tijolos de ardosia"] },
  { id: "minecraft:deepslate_tiles", nome: "Ladrilhos de Ardósia", sinonimos: ["ladrilho de ardosia"] },
  { id: "minecraft:polished_deepslate", nome: "Ardósia Polida", sinonimos: ["ardosia polida"] },
  { id: "minecraft:brick_block", nome: "Bloco de Tijolos", sinonimos: ["tijolo", "tijolos", "tijolo vermelho"] },
  { id: "minecraft:mud_bricks", nome: "Tijolos de Barro", sinonimos: ["tijolo de barro", "barro"] },
  { id: "minecraft:sandstone", nome: "Arenito", sinonimos: ["arenito", "sandstone"] },
  { id: "minecraft:red_sandstone", nome: "Arenito Vermelho", sinonimos: ["arenito vermelho"] },

  // Madeiras: tábuas e troncos (20)
  { id: "minecraft:oak_planks", nome: "Tábuas de Carvalho", sinonimos: ["madeira", "tabua", "tabuas", "carvalho", "tabuas de carvalho"] },
  { id: "minecraft:spruce_planks", nome: "Tábuas de Pinheiro", sinonimos: ["pinheiro", "tabuas de pinheiro", "madeira de pinheiro"] },
  { id: "minecraft:birch_planks", nome: "Tábuas de Bétula", sinonimos: ["betula", "tabuas de betula", "madeira branca"] },
  { id: "minecraft:jungle_planks", nome: "Tábuas da Selva", sinonimos: ["madeira da selva", "selva"] },
  { id: "minecraft:acacia_planks", nome: "Tábuas de Acácia", sinonimos: ["acacia", "tabuas de acacia"] },
  { id: "minecraft:dark_oak_planks", nome: "Tábuas de Carvalho Escuro", sinonimos: ["carvalho escuro", "madeira escura"] },
  { id: "minecraft:mangrove_planks", nome: "Tábuas de Mangue", sinonimos: ["mangue", "madeira de mangue"] },
  { id: "minecraft:cherry_planks", nome: "Tábuas de Cerejeira", sinonimos: ["cerejeira", "madeira rosa", "cherry"] },
  { id: "minecraft:bamboo_planks", nome: "Tábuas de Bambu", sinonimos: ["bambu", "tabuas de bambu"] },
  { id: "minecraft:crimson_planks", nome: "Tábuas Carmesim", sinonimos: ["carmesim", "madeira carmesim"] },
  { id: "minecraft:warped_planks", nome: "Tábuas Distorcidas", sinonimos: ["madeira distorcida", "madeira azul"] },
  { id: "minecraft:oak_log", nome: "Tronco de Carvalho", sinonimos: ["tronco", "troncos", "tronco de carvalho", "tora"] },
  { id: "minecraft:spruce_log", nome: "Tronco de Pinheiro", sinonimos: ["tronco de pinheiro"] },
  { id: "minecraft:birch_log", nome: "Tronco de Bétula", sinonimos: ["tronco de betula"] },
  { id: "minecraft:jungle_log", nome: "Tronco da Selva", sinonimos: ["tronco da selva"] },
  { id: "minecraft:acacia_log", nome: "Tronco de Acácia", sinonimos: ["tronco de acacia"] },
  { id: "minecraft:dark_oak_log", nome: "Tronco de Carvalho Escuro", sinonimos: ["tronco escuro"] },
  { id: "minecraft:cherry_log", nome: "Tronco de Cerejeira", sinonimos: ["tronco de cerejeira"] },
  { id: "minecraft:mangrove_log", nome: "Tronco de Mangue", sinonimos: ["tronco de mangue"] },
  { id: "minecraft:bamboo_block", nome: "Bloco de Bambu", sinonimos: ["bloco de bambu"] },

  // Concretos coloridos (16)
  { id: "minecraft:white_concrete", nome: "Concreto Branco", sinonimos: ["concreto", "concreto branco"] },
  { id: "minecraft:orange_concrete", nome: "Concreto Laranja", sinonimos: ["concreto laranja"] },
  { id: "minecraft:magenta_concrete", nome: "Concreto Magenta", sinonimos: ["concreto magenta"] },
  { id: "minecraft:light_blue_concrete", nome: "Concreto Azul-Claro", sinonimos: ["concreto azul claro"] },
  { id: "minecraft:yellow_concrete", nome: "Concreto Amarelo", sinonimos: ["concreto amarelo"] },
  { id: "minecraft:lime_concrete", nome: "Concreto Verde-Limão", sinonimos: ["concreto verde limao", "concreto limao"] },
  { id: "minecraft:pink_concrete", nome: "Concreto Rosa", sinonimos: ["concreto rosa"] },
  { id: "minecraft:gray_concrete", nome: "Concreto Cinza", sinonimos: ["concreto cinza"] },
  { id: "minecraft:light_gray_concrete", nome: "Concreto Cinza-Claro", sinonimos: ["concreto cinza claro"] },
  { id: "minecraft:cyan_concrete", nome: "Concreto Ciano", sinonimos: ["concreto ciano"] },
  { id: "minecraft:purple_concrete", nome: "Concreto Roxo", sinonimos: ["concreto roxo"] },
  { id: "minecraft:blue_concrete", nome: "Concreto Azul", sinonimos: ["concreto azul"] },
  { id: "minecraft:brown_concrete", nome: "Concreto Marrom", sinonimos: ["concreto marrom"] },
  { id: "minecraft:green_concrete", nome: "Concreto Verde", sinonimos: ["concreto verde"] },
  { id: "minecraft:red_concrete", nome: "Concreto Vermelho", sinonimos: ["concreto vermelho"] },
  { id: "minecraft:black_concrete", nome: "Concreto Preto", sinonimos: ["concreto preto"] },

  // Lãs coloridas (16)
  { id: "minecraft:white_wool", nome: "Lã Branca", sinonimos: ["la", "la branca"] },
  { id: "minecraft:orange_wool", nome: "Lã Laranja", sinonimos: ["la laranja"] },
  { id: "minecraft:magenta_wool", nome: "Lã Magenta", sinonimos: ["la magenta"] },
  { id: "minecraft:light_blue_wool", nome: "Lã Azul-Clara", sinonimos: ["la azul clara"] },
  { id: "minecraft:yellow_wool", nome: "Lã Amarela", sinonimos: ["la amarela"] },
  { id: "minecraft:lime_wool", nome: "Lã Verde-Limão", sinonimos: ["la verde limao", "la limao"] },
  { id: "minecraft:pink_wool", nome: "Lã Rosa", sinonimos: ["la rosa"] },
  { id: "minecraft:gray_wool", nome: "Lã Cinza", sinonimos: ["la cinza"] },
  { id: "minecraft:light_gray_wool", nome: "Lã Cinza-Clara", sinonimos: ["la cinza clara"] },
  { id: "minecraft:cyan_wool", nome: "Lã Ciano", sinonimos: ["la ciano"] },
  { id: "minecraft:purple_wool", nome: "Lã Roxa", sinonimos: ["la roxa"] },
  { id: "minecraft:blue_wool", nome: "Lã Azul", sinonimos: ["la azul"] },
  { id: "minecraft:brown_wool", nome: "Lã Marrom", sinonimos: ["la marrom"] },
  { id: "minecraft:green_wool", nome: "Lã Verde", sinonimos: ["la verde"] },
  { id: "minecraft:red_wool", nome: "Lã Vermelha", sinonimos: ["la vermelha"] },
  { id: "minecraft:black_wool", nome: "Lã Preta", sinonimos: ["la preta"] },

  // Vidros e iluminação (18)
  { id: "minecraft:glass", nome: "Vidro", sinonimos: ["vidro", "vidros", "glass"] },
  { id: "minecraft:tinted_glass", nome: "Vidro Escuro", sinonimos: ["vidro escuro", "vidro fume"] },
  { id: "minecraft:white_stained_glass", nome: "Vidro Branco", sinonimos: ["vidro branco"] },
  { id: "minecraft:red_stained_glass", nome: "Vidro Vermelho", sinonimos: ["vidro vermelho"] },
  { id: "minecraft:green_stained_glass", nome: "Vidro Verde", sinonimos: ["vidro verde"] },
  { id: "minecraft:blue_stained_glass", nome: "Vidro Azul", sinonimos: ["vidro azul"] },
  { id: "minecraft:yellow_stained_glass", nome: "Vidro Amarelo", sinonimos: ["vidro amarelo"] },
  { id: "minecraft:purple_stained_glass", nome: "Vidro Roxo", sinonimos: ["vidro roxo"] },
  { id: "minecraft:cyan_stained_glass", nome: "Vidro Ciano", sinonimos: ["vidro ciano"] },
  { id: "minecraft:glowstone", nome: "Pedra Luminosa", sinonimos: ["pedra luminosa", "glowstone", "luz"] },
  { id: "minecraft:sea_lantern", nome: "Lanterna do Mar", sinonimos: ["lanterna do mar", "sea lantern"] },
  { id: "minecraft:shroomlight", nome: "Cogubrilho", sinonimos: ["cogubrilho", "shroomlight"] },
  { id: "minecraft:lantern", nome: "Lampião", sinonimos: ["lampiao", "lanterna", "lantern"] },
  { id: "minecraft:soul_lantern", nome: "Lampião das Almas", sinonimos: ["lampiao azul", "lanterna azul"] },
  { id: "minecraft:ochre_froglight", nome: "Sapoluz Ocre", sinonimos: ["sapoluz", "sapoluz amarela", "froglight"] },
  { id: "minecraft:verdant_froglight", nome: "Sapoluz Verde", sinonimos: ["sapoluz verde"] },
  { id: "minecraft:pearlescent_froglight", nome: "Sapoluz Perolada", sinonimos: ["sapoluz roxa", "sapoluz rosa"] },
  { id: "minecraft:beacon", nome: "Sinalizador (Beacon)", sinonimos: ["beacon", "sinalizador", "farol"] },

  // Natureza, gelo e clima natalino (20)
  { id: "minecraft:grass_block", nome: "Bloco de Grama", sinonimos: ["grama", "bloco de grama"] },
  { id: "minecraft:dirt", nome: "Terra", sinonimos: ["terra", "bloco de terra"] },
  { id: "minecraft:podzol", nome: "Podzol", sinonimos: ["podzol"] },
  { id: "minecraft:mycelium", nome: "Micélio", sinonimos: ["micelio"] },
  { id: "minecraft:sand", nome: "Areia", sinonimos: ["areia", "sand"] },
  { id: "minecraft:red_sand", nome: "Areia Vermelha", sinonimos: ["areia vermelha"] },
  { id: "minecraft:gravel", nome: "Cascalho", sinonimos: ["cascalho", "gravel"] },
  { id: "minecraft:clay", nome: "Argila", sinonimos: ["argila", "clay"] },
  { id: "minecraft:snow", nome: "Bloco de Neve", sinonimos: ["neve", "bloco de neve", "snow"] },
  { id: "minecraft:ice", nome: "Gelo", sinonimos: ["gelo", "ice"] },
  { id: "minecraft:packed_ice", nome: "Gelo Compactado", sinonimos: ["gelo compactado", "gelo duro"] },
  { id: "minecraft:blue_ice", nome: "Gelo Azul", sinonimos: ["gelo azul", "pista de gelo"] },
  { id: "minecraft:moss_block", nome: "Bloco de Musgo", sinonimos: ["musgo", "bloco de musgo"] },
  { id: "minecraft:oak_leaves", nome: "Folhas de Carvalho", sinonimos: ["folha", "folhas"] },
  { id: "minecraft:spruce_leaves", nome: "Folhas de Pinheiro", sinonimos: ["folhas de pinheiro", "arvore de natal"] },
  { id: "minecraft:cherry_leaves", nome: "Folhas de Cerejeira", sinonimos: ["folhas de cerejeira", "folhas rosas"] },
  { id: "minecraft:pumpkin", nome: "Abóbora", sinonimos: ["abobora", "pumpkin"] },
  { id: "minecraft:lit_pumpkin", nome: "Abóbora de Halloween", sinonimos: ["abobora iluminada", "halloween"] },
  { id: "minecraft:melon_block", nome: "Melancia Inteira", sinonimos: ["bloco de melancia"] },
  { id: "minecraft:hay_block", nome: "Fardo de Feno", sinonimos: ["feno", "palha", "fardo de feno"] },

  // Nether, End e blocos úteis (22)
  { id: "minecraft:obsidian", nome: "Obsidiana", sinonimos: ["obsidiana", "obsidian"] },
  { id: "minecraft:crying_obsidian", nome: "Obsidiana Chorona", sinonimos: ["obsidiana chorona"] },
  { id: "minecraft:netherrack", nome: "Netherrack", sinonimos: ["netherrack", "pedra do nether"] },
  { id: "minecraft:nether_brick", nome: "Tijolos do Nether", sinonimos: ["tijolo do nether", "tijolos do nether"] },
  { id: "minecraft:red_nether_brick", nome: "Tijolos Vermelhos do Nether", sinonimos: ["tijolo vermelho do nether"] },
  { id: "minecraft:blackstone", nome: "Pedra-Negra", sinonimos: ["pedra negra", "blackstone"] },
  { id: "minecraft:polished_blackstone_bricks", nome: "Tijolos de Pedra-Negra", sinonimos: ["tijolo de pedra negra"] },
  { id: "minecraft:basalt", nome: "Basalto", sinonimos: ["basalto"] },
  { id: "minecraft:soul_sand", nome: "Areia das Almas", sinonimos: ["areia das almas"] },
  { id: "minecraft:soul_soil", nome: "Terra das Almas", sinonimos: ["terra das almas"] },
  { id: "minecraft:end_stone", nome: "Pedra do End", sinonimos: ["pedra do end"] },
  { id: "minecraft:end_stone_bricks", nome: "Tijolos de Pedra do End", sinonimos: ["tijolo do end"] },
  { id: "minecraft:purpur_block", nome: "Bloco de Púrpura", sinonimos: ["purpura", "bloco roxo do end"] },
  { id: "minecraft:bookshelf", nome: "Estante de Livros", sinonimos: ["estante", "estante de livros", "biblioteca"] },
  { id: "minecraft:crafting_table", nome: "Bancada de Trabalho", sinonimos: ["bancada", "crafting table", "mesa de trabalho"] },
  { id: "minecraft:furnace", nome: "Fornalha", sinonimos: ["fornalha", "forno"] },
  { id: "minecraft:blast_furnace", nome: "Alto-Forno", sinonimos: ["alto forno"] },
  { id: "minecraft:smoker", nome: "Defumador", sinonimos: ["defumador"] },
  { id: "minecraft:anvil", nome: "Bigorna", sinonimos: ["bigorna", "anvil"] },
  { id: "minecraft:enchanting_table", nome: "Mesa de Encantamentos", sinonimos: ["mesa de encantamento", "mesa de encantamentos"] },
  { id: "minecraft:ender_chest", nome: "Baú do Ender", sinonimos: ["bau do ender", "ender chest"] },
  { id: "minecraft:tnt", nome: "TNT", perigoso: true, sinonimos: ["tnt", "dinamite", "bomba", "explosivo"] }
];

export const BLOCOS_MODOS = [
  { id: "16", nome: "Punhado (16)", quantidade: 16, palavras: ["16", "pouco", "punhado", "alguns"] },
  { id: "64", nome: "Pack (64)", quantidade: 64, palavras: ["64", "pack", "stack", "pilha", "cheio"] },
  { id: "bau_cheio", nome: "Baú Cheio", quantidade: 64, palavras: ["bau", "bau cheio", "caixa", "tesouro", "estoque"] },
  { id: "plataforma", nome: "Plataforma 5x5", quantidade: 25, palavras: ["plataforma", "piso", "chao", "base", "quadrado", "ponte"] },
  { id: "torre", nome: "Torre (10 blocos)", quantidade: 10, palavras: ["torre", "pilar", "coluna", "predio", "castelo", "monumento"] }
];

export const BLOCOS_ENTREGAS = [
  { id: "inventario", nome: "No Inventário", palavras: ["inventario", "bolsa", "mochila", "mao"] },
  { id: "chao", nome: "No Chão", palavras: ["chao", "dropar", "jogar", "soltar", "frente"] },
  { id: "chuva", nome: "Chuva do Céu", palavras: ["chuva", "chovendo", "ceu", "caindo"] },
  { id: "redor", nome: "Ao Redor", palavras: ["redor", "volta", "circulo", "espalhado", "roda"] }
];

// ============================================================================
// 4. COMIDAS E POÇÕES (60 consumíveis x 5 modos x 4 bônus = 1.200)
// ============================================================================
export const CONSUMIVEIS_BASE = [
  // Comidas (42)
  { id: "minecraft:apple", nome: "Maçã", tipo: "comida", sinonimos: ["maca", "macas", "apple"] },
  { id: "minecraft:golden_apple", nome: "Maçã Dourada", tipo: "comida", sinonimos: ["maca dourada", "maca de ouro", "gapple"] },
  { id: "minecraft:enchanted_golden_apple", nome: "Maçã Dourada Encantada", tipo: "comida", sinonimos: ["maca encantada", "maca notch", "maca op", "maca roxa"] },
  { id: "minecraft:bread", nome: "Pão", tipo: "comida", sinonimos: ["pao", "paes", "paozinho", "bread"] },
  { id: "minecraft:cookie", nome: "Biscoito", tipo: "comida", sinonimos: ["biscoito", "biscoitos", "bolacha", "cookie", "cookies"] },
  { id: "minecraft:cake", nome: "Bolo", tipo: "comida", sinonimos: ["bolo", "bolos", "torta de aniversario", "cake"] },
  { id: "minecraft:pumpkin_pie", nome: "Torta de Abóbora", tipo: "comida", sinonimos: ["torta", "torta de abobora", "pie"] },
  { id: "minecraft:cooked_beef", nome: "Bife Assado", tipo: "comida", sinonimos: ["bife", "carne", "churrasco", "picanha", "steak"] },
  { id: "minecraft:cooked_porkchop", nome: "Costela de Porco Assada", tipo: "comida", sinonimos: ["costela", "porco assado", "bacon"] },
  { id: "minecraft:cooked_chicken", nome: "Frango Assado", tipo: "comida", sinonimos: ["frango assado", "chester", "peru", "ceia"] },
  { id: "minecraft:cooked_mutton", nome: "Carneiro Assado", tipo: "comida", sinonimos: ["carneiro assado", "cordeiro assado"] },
  { id: "minecraft:cooked_rabbit", nome: "Coelho Assado", tipo: "comida", sinonimos: ["coelho assado"] },
  { id: "minecraft:cooked_cod", nome: "Bacalhau Assado", tipo: "comida", sinonimos: ["peixe assado", "bacalhau assado"] },
  { id: "minecraft:cooked_salmon", nome: "Salmão Assado", tipo: "comida", sinonimos: ["salmao assado"] },
  { id: "minecraft:baked_potato", nome: "Batata Assada", tipo: "comida", sinonimos: ["batata", "batata assada", "batata frita"] },
  { id: "minecraft:carrot", nome: "Cenoura", tipo: "comida", sinonimos: ["cenoura", "cenouras"] },
  { id: "minecraft:golden_carrot", nome: "Cenoura Dourada", tipo: "comida", sinonimos: ["cenoura dourada", "cenoura de ouro"] },
  { id: "minecraft:melon_slice", nome: "Fatia de Melancia", tipo: "comida", sinonimos: ["melancia", "fatia de melancia"] },
  { id: "minecraft:sweet_berries", nome: "Frutas Vermelhas Doces", tipo: "comida", sinonimos: ["frutas doces", "frutinhas", "morango", "framboesa", "berries"] },
  { id: "minecraft:glow_berries", nome: "Frutas Brilhantes", tipo: "comida", sinonimos: ["frutas brilhantes", "fruta luminosa"] },
  { id: "minecraft:honey_bottle", nome: "Frasco de Mel", tipo: "comida", sinonimos: ["mel", "pote de mel", "frasco de mel"] },
  { id: "minecraft:milk_bucket", nome: "Balde de Leite", tipo: "comida", sinonimos: ["leite", "balde de leite"] },
  { id: "minecraft:mushroom_stew", nome: "Ensopado de Cogumelos", tipo: "comida", sinonimos: ["sopa", "sopa de cogumelo", "ensopado"] },
  { id: "minecraft:rabbit_stew", nome: "Ensopado de Coelho", tipo: "comida", sinonimos: ["ensopado de coelho", "sopa de coelho"] },
  { id: "minecraft:beetroot_soup", nome: "Sopa de Beterraba", tipo: "comida", sinonimos: ["sopa de beterraba"] },
  { id: "minecraft:suspicious_stew", nome: "Ensopado Suspeito", tipo: "comida", sinonimos: ["sopa suspeita", "ensopado suspeito"] },
  { id: "minecraft:dried_kelp", nome: "Alga Seca", tipo: "comida", sinonimos: ["alga", "alga seca", "sushi"] },
  { id: "minecraft:chorus_fruit", nome: "Fruta do Coro", tipo: "comida", sinonimos: ["fruta do coro", "fruta teleporte", "chorus"] },
  { id: "minecraft:beetroot", nome: "Beterraba", tipo: "comida", sinonimos: ["beterraba"] },
  { id: "minecraft:potato", nome: "Batata Crua", tipo: "comida", sinonimos: ["batata crua"] },
  { id: "minecraft:beef", nome: "Carne Crua", tipo: "comida", sinonimos: ["carne crua"] },
  { id: "minecraft:porkchop", nome: "Porco Cru", tipo: "comida", sinonimos: ["porco cru"] },
  { id: "minecraft:chicken", nome: "Frango Cru", tipo: "comida", sinonimos: ["frango cru"] },
  { id: "minecraft:mutton", nome: "Carneiro Cru", tipo: "comida", sinonimos: ["carneiro cru"] },
  { id: "minecraft:rabbit", nome: "Coelho Cru", tipo: "comida", sinonimos: ["coelho cru"] },
  { id: "minecraft:cod", nome: "Bacalhau Cru", tipo: "comida", sinonimos: ["peixe cru", "bacalhau cru"] },
  { id: "minecraft:salmon", nome: "Salmão Cru", tipo: "comida", sinonimos: ["salmao cru"] },
  { id: "minecraft:tropical_fish", nome: "Peixe Tropical (Item)", tipo: "comida", sinonimos: ["peixe tropical item"] },
  { id: "minecraft:pufferfish", nome: "Baiacu (Item)", tipo: "comida", sinonimos: ["baiacu item"] },
  { id: "minecraft:spider_eye", nome: "Olho de Aranha", tipo: "comida", sinonimos: ["olho de aranha"] },
  { id: "minecraft:rotten_flesh", nome: "Carne Podre", tipo: "comida", sinonimos: ["carne podre"] },
  { id: "minecraft:sugar", nome: "Açúcar Natalino", tipo: "comida", sinonimos: ["acucar", "doce", "doces", "bala", "balas"] },

  // Poções e elixires natalinos (18)
  { id: "minecraft:potion", nome: "Poção de Cura", tipo: "pocao", pocaoTipo: "healing", efeito: "instant_health", sinonimos: ["pocao de cura", "pocao de vida", "cura", "vida"] },
  { id: "minecraft:potion", nome: "Poção de Regeneração", tipo: "pocao", pocaoTipo: "regeneration", efeito: "regeneration", sinonimos: ["pocao de regeneracao", "regeneracao", "regen"] },
  { id: "minecraft:potion", nome: "Poção de Velocidade", tipo: "pocao", pocaoTipo: "swiftness", efeito: "speed", sinonimos: ["pocao", "pocoes", "pocao de velocidade", "velocidade", "energetico"] },
  { id: "minecraft:potion", nome: "Poção de Força", tipo: "pocao", pocaoTipo: "strength", efeito: "strength", sinonimos: ["pocao de forca", "forca"] },
  { id: "minecraft:potion", nome: "Poção de Super Pulo", tipo: "pocao", pocaoTipo: "leaping", efeito: "jump_boost", sinonimos: ["pocao de pulo", "super pulo", "pulo"] },
  { id: "minecraft:potion", nome: "Poção de Visão Noturna", tipo: "pocao", pocaoTipo: "night_vision", efeito: "night_vision", sinonimos: ["pocao de visao noturna", "visao noturna", "enxergar no escuro"] },
  { id: "minecraft:potion", nome: "Poção de Invisibilidade", tipo: "pocao", pocaoTipo: "invisibility", efeito: "invisibility", sinonimos: ["pocao de invisibilidade", "invisibilidade", "invisivel"] },
  { id: "minecraft:potion", nome: "Poção de Respiração Aquática", tipo: "pocao", pocaoTipo: "water_breathing", efeito: "water_breathing", sinonimos: ["pocao de respiracao", "respirar na agua", "mergulho"] },
  { id: "minecraft:potion", nome: "Poção de Resistência ao Fogo", tipo: "pocao", pocaoTipo: "fire_resistance", efeito: "fire_resistance", sinonimos: ["pocao de fogo", "resistencia ao fogo", "anti fogo", "anti lava"] },
  { id: "minecraft:potion", nome: "Poção de Queda Lenta", tipo: "pocao", pocaoTipo: "slow_falling", efeito: "slow_falling", sinonimos: ["pocao de queda lenta", "queda lenta", "flutuar"] },
  { id: "minecraft:potion", nome: "Poção do Mestre Tartaruga", tipo: "pocao", pocaoTipo: "turtle_master", efeito: "resistance", sinonimos: ["pocao tartaruga", "mestre tartaruga", "resistencia"] },
  { id: "minecraft:potion", nome: "Elixir da Sorte Natalina", tipo: "pocao", pocaoTipo: "water", efeito: "village_hero", sinonimos: ["elixir da sorte", "pocao da sorte", "sorte natalina"] },
  { id: "minecraft:potion", nome: "Elixir do Construtor Veloz", tipo: "pocao", pocaoTipo: "water", efeito: "haste", sinonimos: ["pocao de pressa", "pressa", "minerar rapido", "haste"] },
  { id: "minecraft:potion", nome: "Elixir do Escudo de Neve", tipo: "pocao", pocaoTipo: "water", efeito: "absorption", sinonimos: ["pocao de absorcao", "escudo de neve", "coracoes extras"] },
  { id: "minecraft:potion", nome: "Elixir da Ceia Infinita", tipo: "pocao", pocaoTipo: "water", efeito: "saturation", sinonimos: ["pocao de saturacao", "sem fome", "saturacao"] },
  { id: "minecraft:potion", nome: "Elixir dos Mares Gelados", tipo: "pocao", pocaoTipo: "water", efeito: "conduit_power", sinonimos: ["pocao de conduite", "poder do mar"] },
  { id: "minecraft:potion", nome: "Elixir do Espírito Natalino", tipo: "pocao", pocaoTipo: "water", efeito: "health_boost", sinonimos: ["elixir natalino", "espirito natalino", "vida extra"] },
  { id: "minecraft:potion", nome: "Poção da Preguiça", tipo: "pocao", pocaoTipo: "weakness", efeito: "weakness", sinonimos: ["pocao de fraqueza", "preguica"] }
];

export const CONSUMIVEIS_MODOS = [
  { id: "unidade", nome: "Unidade", quantidade: 1, palavras: ["unidade", "um", "uma", "unico", "pouco"] },
  { id: "pack", nome: "Pack", quantidade: 64, palavras: ["pack", "stack", "muito", "cheio", "estoque", "bastante"] },
  { id: "banquete", nome: "Banquete de Natal", quantidade: 16, palavras: ["banquete", "ceia", "festa", "jantar", "almoco", "mesa"] },
  { id: "mega_efeito", nome: "Mega Efeito", quantidade: 4, palavras: ["mega", "poder", "super", "turbo", "efeito", "magico", "op"] },
  { id: "combo", nome: "Combo Natalino", quantidade: 8, palavras: ["combo", "kit", "lanche", "completo", "sobremesa"] }
];

export const CONSUMIVEIS_BONUS = [
  { id: "fogos", nome: "Com Fogos de Artifício", palavras: ["fogos", "fogo de artificio", "foguete", "foguetes", "festa"] },
  { id: "neve", nome: "Com Neve Natalina", palavras: ["neve", "nevando", "flocos", "inverno", "frio"] },
  { id: "som_especial", nome: "Com Sinos Especiais", palavras: ["som", "musica", "sino", "sinos", "especial", "cantar"] },
  { id: "aviso_chat", nome: "Com Aviso no Chat", palavras: ["aviso", "anuncio", "chat", "gritar", "todos", "global"] }
];

// ============================================================================
// 5. PRESENTES MODERNOS, ELETRÔNICOS E BRINQUEDOS
//    (65 presentes x 6 edições x 5 embalagens/bônus = +1.950 combinações!)
// ============================================================================
export const MODERNOS_BASE = [
  // Destaques natalinos exclusivos do Add-on (Trenó e Saco de Presentes)
  {
    id: "moderno:treno",
    nome: "Trenó do Papai Noel",
    icone: "🛷",
    entidadeSpawn: "natal:treno",
    itens: [
      { id: "natal:saco_presentes", quantidade: 1, nome: "Saco de Presentes do Papai Noel" },
      { id: "minecraft:firework_rocket", quantidade: 8, nome: "Fogos do Trenó" }
    ],
    sinonimos: ["treno", "treno do papai noel", "treno natalino", "treno magico", "sleigh"]
  },
  {
    id: "moderno:saco_presentes",
    nome: "Saco de Presentes Mágico",
    icone: "🎁",
    itens: [
      { id: "natal:saco_presentes", quantidade: 1, nome: "Saco de Presentes do Papai Noel" }
    ],
    sinonimos: ["saco de presentes", "saco de presente", "saco magico", "saco do papai noel", "saco do noel", "saco"]
  },

  // Destaques pedidos: TV, Bicicleta, PS5 e Eletrônicos Gamer
  {
    id: "moderno:tv",
    nome: "Smart TV 4K",
    icone: "📺",
    montarMiniEstrutura: "tv",
    itens: [
      { id: "minecraft:painting", quantidade: 1, nome: "Tela Smart TV 4K" },
      { id: "minecraft:black_concrete", quantidade: 6, nome: "Painel LED 4K" },
      { id: "minecraft:jukebox", quantidade: 1, nome: "Soundbar da TV" },
      { id: "minecraft:observer", quantidade: 1, nome: "Controle Remoto Smart" }
    ],
    sinonimos: ["tv", "televisao", "televisor", "smart tv", "tv 4k", "tv gamer", "tv grande"]
  },
  {
    id: "moderno:smart_tv_oled",
    nome: "TV OLED Cinema 8K",
    icone: "📺",
    montarMiniEstrutura: "tv",
    itens: [
      { id: "minecraft:painting", quantidade: 2, nome: "Tela OLED 8K Cinema" },
      { id: "minecraft:black_concrete", quantidade: 9, nome: "Moldura Cinema 8K" },
      { id: "minecraft:redstone_lamp", quantidade: 4, nome: "Luzes Ambilight" },
      { id: "minecraft:jukebox", quantidade: 1, nome: "Home Theater" }
    ],
    sinonimos: ["tv oled", "tv 8k", "cinema em casa", "home theater", "telao"]
  },
  {
    id: "moderno:bicicleta",
    nome: "Bicicleta",
    icone: "🚲",
    efeitoJogador: "speed",
    itens: [
      { id: "minecraft:saddle", quantidade: 1, nome: "Banco da Bicicleta" },
      { id: "minecraft:iron_horse_armor", quantidade: 1, nome: "Quadro da Bicicleta" },
      { id: "minecraft:bell", quantidade: 1, nome: "Campainha da Bicicleta" },
      { id: "minecraft:minecart", quantidade: 1, nome: "Rodas da Bicicleta" }
    ],
    sinonimos: ["bicicleta", "bicicletas", "bike", "bicicletinha", "magrela", "caloi", "bmx"]
  },
  {
    id: "moderno:bicicleta_eletrica",
    nome: "Bicicleta Elétrica Turbo",
    icone: "⚡",
    efeitoJogador: "speed",
    itens: [
      { id: "minecraft:saddle", quantidade: 1, nome: "Bike Elétrica Turbo" },
      { id: "minecraft:redstone_block", quantidade: 1, nome: "Bateria de Lítio" },
      { id: "minecraft:bell", quantidade: 1, nome: "Buzina Elétrica" },
      { id: "minecraft:lantern", quantidade: 1, nome: "Farol LED da Bike" }
    ],
    sinonimos: ["bicicleta eletrica", "bike eletrica", "ebike"]
  },
  {
    id: "moderno:ps5",
    nome: "PlayStation 5 (PS5)",
    icone: "🎮",
    itens: [
      { id: "minecraft:white_concrete", quantidade: 2, nome: "Console PlayStation 5" },
      { id: "minecraft:observer", quantidade: 2, nome: "Controle DualSense PS5" },
      { id: "minecraft:jukebox", quantidade: 1, nome: "Leitor Blu-Ray PS5" },
      { id: "minecraft:music_disc_pigstep", quantidade: 1, nome: "Jogo Exclusivo PS5" }
    ],
    sinonimos: ["ps5", "play 5", "play5", "playstation 5", "playstation", "plei 5", "ps5 pro", "videogame"]
  },
  {
    id: "moderno:ps4",
    nome: "PlayStation 4 (PS4)",
    icone: "🎮",
    itens: [
      { id: "minecraft:black_concrete", quantidade: 2, nome: "Console PlayStation 4" },
      { id: "minecraft:observer", quantidade: 2, nome: "Controle DualShock 4" },
      { id: "minecraft:music_disc_cat", quantidade: 1, nome: "Jogo Clássico PS4" }
    ],
    sinonimos: ["ps4", "play 4", "play4", "playstation 4"]
  },
  {
    id: "moderno:xbox",
    nome: "Xbox Series X",
    icone: "🎮",
    itens: [
      { id: "minecraft:black_concrete", quantidade: 2, nome: "Console Xbox Series X" },
      { id: "minecraft:emerald", quantidade: 2, nome: "LED Verde Xbox" },
      { id: "minecraft:observer", quantidade: 2, nome: "Controle Sem Fio Xbox" },
      { id: "minecraft:music_disc_blocks", quantidade: 1, nome: "Game Pass Natalino" }
    ],
    sinonimos: ["xbox", "xbox series", "xbox series x", "xbox one"]
  },
  {
    id: "moderno:nintendo_switch",
    nome: "Nintendo Switch OLED",
    icone: "🕹",
    itens: [
      { id: "minecraft:red_concrete", quantidade: 1, nome: "Joy-Con Vermelho" },
      { id: "minecraft:blue_concrete", quantidade: 1, nome: "Joy-Con Azul" },
      { id: "minecraft:painting", quantidade: 1, nome: "Tela Portátil Switch" }
    ],
    sinonimos: ["nintendo", "nintendo switch", "switch", "console portatil"]
  },
  {
    id: "moderno:pc_gamer",
    nome: "PC Gamer RGB",
    icone: "🖥",
    itens: [
      { id: "minecraft:tinted_glass", quantidade: 2, nome: "Gabinete Vidro Temperado" },
      { id: "minecraft:redstone_lamp", quantidade: 2, nome: "Placa de Vídeo RTX RGB" },
      { id: "minecraft:painting", quantidade: 1, nome: "Monitor Gamer 240Hz" },
      { id: "minecraft:note_block", quantidade: 1, nome: "Teclado Mecânico RGB" }
    ],
    sinonimos: ["pc gamer", "pc", "computador", "computador gamer", "setup gamer"]
  },
  {
    id: "moderno:notebook",
    nome: "Notebook Gamer",
    icone: "💻",
    itens: [
      { id: "minecraft:iron_ingot", quantidade: 2, nome: "Corpo Alumínio Notebook" },
      { id: "minecraft:painting", quantidade: 1, nome: "Tela Full HD Notebook" },
      { id: "minecraft:redstone", quantidade: 8, nome: "Processador Turbo" }
    ],
    sinonimos: ["notebook", "laptop", "notebook gamer", "macbook"]
  },
  {
    id: "moderno:celular",
    nome: "Celular Smartphone Pro",
    icone: "📱",
    itens: [
      { id: "minecraft:compass", quantidade: 1, nome: "Smartphone Pro GPS" },
      { id: "minecraft:clock", quantidade: 1, nome: "Tela OLED Smartphone" },
      { id: "minecraft:redstone", quantidade: 8, nome: "Bateria 100%" }
    ],
    sinonimos: ["celular", "iphone", "smartphone", "telefone", "samsung", "xiaomi", "motorola"]
  },
  {
    id: "moderno:tablet",
    nome: "Tablet Digital",
    icone: "📱",
    itens: [
      { id: "minecraft:painting", quantidade: 1, nome: "Tela Tablet Touch" },
      { id: "minecraft:feather", quantidade: 1, nome: "Caneta Touch Stylus" },
      { id: "minecraft:writable_book", quantidade: 1, nome: "Apps de Desenho" }
    ],
    sinonimos: ["tablet", "ipad", "mesa digitalizadora"]
  },
  {
    id: "moderno:fone_gamer",
    nome: "Fone Headset Gamer",
    icone: "🎧",
    itens: [
      { id: "minecraft:jukebox", quantidade: 1, nome: "Headset Surround 7.1" },
      { id: "minecraft:note_block", quantidade: 2, nome: "Drivers de Áudio HD" }
    ],
    sinonimos: ["fone", "fone gamer", "headset", "fone de ouvido", "airpods"]
  },
  {
    id: "moderno:oculos_vr",
    nome: "Óculos de Realidade Virtual (VR)",
    icone: "🥽",
    efeitoJogador: "night_vision",
    itens: [
      { id: "minecraft:tinted_glass", quantidade: 2, nome: "Lentes Óculos VR" },
      { id: "minecraft:spyglass", quantidade: 1, nome: "Sensor 3D VR" },
      { id: "minecraft:observer", quantidade: 2, nome: "Controles de Movimento VR" }
    ],
    sinonimos: ["oculos vr", "vr", "realidade virtual", "meta quest", "psvr"]
  },
  {
    id: "moderno:drone",
    nome: "Drone com Câmera 4K",
    icone: "🚁",
    entidadeSpawn: "minecraft:allay",
    itens: [
      { id: "minecraft:spyglass", quantidade: 1, nome: "Câmera 4K do Drone" },
      { id: "minecraft:compass", quantidade: 1, nome: "Controle do Drone" },
      { id: "minecraft:firework_rocket", quantidade: 8, nome: "Bateria de Voo" }
    ],
    sinonimos: ["drone", "drones", "quadricoptero"]
  },
  {
    id: "moderno:robo",
    nome: "Robô Inteligente",
    icone: "🤖",
    entidadeSpawn: "minecraft:iron_golem",
    itens: [
      { id: "minecraft:redstone_block", quantidade: 1, nome: "Cérebro IA do Robô" },
      { id: "minecraft:observer", quantidade: 1, nome: "Sensor Óptico do Robô" }
    ],
    sinonimos: ["robo", "robos", "robozinho", "androide", "ciborgue"]
  },
  {
    id: "moderno:controle_gamer",
    nome: "Controle Gamer Pro",
    icone: "🎮",
    itens: [
      { id: "minecraft:observer", quantidade: 2, nome: "Controle Gamer Sem Fio" },
      { id: "minecraft:redstone", quantidade: 4, nome: "Cabo Carregador USB-C" }
    ],
    sinonimos: ["controle", "controle gamer", "joystick", "manete", "dualsense"]
  },
  {
    id: "moderno:monitor_4k",
    nome: "Monitor Curvo 4K",
    icone: "🖥",
    itens: [
      { id: "minecraft:painting", quantidade: 2, nome: "Monitor Curvo 4K" },
      { id: "minecraft:black_concrete", quantidade: 4, nome: "Suporte Articulado" }
    ],
    sinonimos: ["monitor", "monitor 4k", "monitor gamer", "tela gamer"]
  },
  {
    id: "moderno:cadeira_gamer",
    nome: "Cadeira Gamer Conforto",
    icone: "💺",
    itens: [
      { id: "minecraft:red_wool", quantidade: 4, nome: "Estofado Cadeira Gamer" },
      { id: "minecraft:black_wool", quantidade: 4, nome: "Encosto Reclinável" },
      { id: "minecraft:minecart", quantidade: 1, nome: "Rodinhas Giratórias" }
    ],
    sinonimos: ["cadeira gamer", "cadeira", "poltrona gamer"]
  },
  {
    id: "moderno:mesa_gamer",
    nome: "Mesa Gamer com LED",
    icone: "🛋",
    itens: [
      { id: "minecraft:black_concrete", quantidade: 6, nome: "Tampo Mesa Gamer" },
      { id: "minecraft:redstone_lamp", quantidade: 2, nome: "Fita LED RGB" }
    ],
    sinonimos: ["mesa gamer", "escrivaninha", "mesa de computador"]
  },
  {
    id: "moderno:microfone",
    nome: "Microfone de Estúdio",
    icone: "🎙",
    itens: [
      { id: "minecraft:note_block", quantidade: 1, nome: "Microfone Condensador" },
      { id: "minecraft:iron_ingot", quantidade: 2, nome: "Braço Articulado" }
    ],
    sinonimos: ["microfone", "mic", "microfone gamer", "microfone de estudio"]
  },
  {
    id: "moderno:camera",
    nome: "Câmera Fotográfica Profissional",
    icone: "📷",
    itens: [
      { id: "minecraft:spyglass", quantidade: 1, nome: "Lente Zoom Profissional" },
      { id: "minecraft:observer", quantidade: 1, nome: "Corpo Câmera DSLR" },
      { id: "minecraft:glowstone", quantidade: 1, nome: "Flash LED" }
    ],
    sinonimos: ["camera", "maquina fotografica", "filmadora", "gopro"]
  },
  {
    id: "moderno:projetor",
    nome: "Projetor de Cinema",
    icone: "📽",
    itens: [
      { id: "minecraft:beacon", quantidade: 1, nome: "Lente Projetor Cinema" },
      { id: "minecraft:white_wool", quantidade: 6, nome: "Telão Branco de Projeção" }
    ],
    sinonimos: ["projetor", "datashow", "projetor de cinema"]
  },
  {
    id: "moderno:caixa_som",
    nome: "Caixa de Som Bluetooth",
    icone: "🔊",
    itens: [
      { id: "minecraft:jukebox", quantidade: 1, nome: "Caixa de Som Bluetooth" },
      { id: "minecraft:note_block", quantidade: 2, nome: "Subwoofer Potente" },
      { id: "minecraft:music_disc_pigstep", quantidade: 1, nome: "Playlist Natalina" }
    ],
    sinonimos: ["caixa de som", "jbl", "som", "radio", "caixinha de som"]
  },
  {
    id: "moderno:relogio_smart",
    nome: "Relógio Inteligente (Smartwatch)",
    icone: "⌚",
    itens: [
      { id: "minecraft:clock", quantidade: 1, nome: "Smartwatch Natalino" },
      { id: "minecraft:compass", quantidade: 1, nome: "GPS Esportivo" }
    ],
    sinonimos: ["smartwatch", "relogio inteligente", "apple watch", "relogio"]
  },
  {
    id: "moderno:impressora_3d",
    nome: "Impressora 3D",
    icone: "🖨",
    itens: [
      { id: "minecraft:crafting_table", quantidade: 1, nome: "Impressora 3D Criativa" },
      { id: "minecraft:redstone", quantidade: 16, nome: "Filamento Colorido 3D" },
      { id: "minecraft:iron_ingot", quantidade: 8, nome: "Bico Extrusor" }
    ],
    sinonimos: ["impressora 3d", "impressora"]
  },

  // Veículos, Esportes e Mobilidade
  {
    id: "moderno:skate",
    nome: "Skate Profissional",
    icone: "🛹",
    efeitoJogador: "speed",
    itens: [
      { id: "minecraft:oak_planks", quantidade: 2, nome: "Shape de Maple Skate" },
      { id: "minecraft:minecart", quantidade: 1, nome: "Rodinhas e Truck" }
    ],
    sinonimos: ["skate", "skat", "longboard", "skatinho"]
  },
  {
    id: "moderno:patinete",
    nome: "Patinete Elétrico",
    icone: "🛴",
    efeitoJogador: "speed",
    itens: [
      { id: "minecraft:iron_ingot", quantidade: 4, nome: "Guidão Patinete Elétrico" },
      { id: "minecraft:redstone", quantidade: 8, nome: "Motor Elétrico" },
      { id: "minecraft:bell", quantidade: 1, nome: "Buzina do Patinete" }
    ],
    sinonimos: ["patinete", "patinete eletrico", "scooter"]
  },
  {
    id: "moderno:patins",
    nome: "Patins Radical",
    icone: "🛼",
    efeitoJogador: "speed",
    itens: [
      { id: "minecraft:iron_boots", quantidade: 1, nome: "Patins com Rodinhas" },
      { id: "minecraft:feather", quantidade: 4, nome: "Rolamento ABEC-9" }
    ],
    sinonimos: ["patins", "patins de rodas", "roller"]
  },
  {
    id: "moderno:patins_gelo",
    nome: "Patins de Gelo",
    icone: "⛸",
    efeitoJogador: "speed",
    itens: [
      { id: "minecraft:diamond_boots", quantidade: 1, nome: "Patins de Gelo do Polo Norte" },
      { id: "minecraft:blue_ice", quantidade: 16, nome: "Pista de Patinação" }
    ],
    sinonimos: ["patins de gelo", "patinacao"]
  },
  {
    id: "moderno:carro_esportivo",
    nome: "Carro Esportivo de Luxo",
    icone: "🏎",
    efeitoJogador: "speed",
    itens: [
      { id: "minecraft:minecart", quantidade: 1, nome: "Carro Esportivo Turbo" },
      { id: "minecraft:golden_rail", quantidade: 16, nome: "Pista Turbo" },
      { id: "minecraft:red_concrete", quantidade: 4, nome: "Lataria Vermelha Esportiva" }
    ],
    sinonimos: ["carro", "carro esportivo", "ferrari", "lamborghini", "fusca", "automovel", "veiculo"]
  },
  {
    id: "moderno:moto",
    nome: "Moto Esportiva",
    icone: "🏍",
    efeitoJogador: "speed",
    itens: [
      { id: "minecraft:saddle", quantidade: 1, nome: "Banco da Moto Esportiva" },
      { id: "minecraft:iron_helmet", quantidade: 1, nome: "Capacete de Motociclista" },
      { id: "minecraft:firework_rocket", quantidade: 8, nome: "Escapamento Turbo" }
    ],
    sinonimos: ["moto", "motocicleta", "motinha", "hornet"]
  },
  {
    id: "moderno:carrinho_rc",
    nome: "Carrinho de Controle Remoto",
    icone: "🚗",
    itens: [
      { id: "minecraft:minecart", quantidade: 1, nome: "Carrinho Controle Remoto" },
      { id: "minecraft:observer", quantidade: 1, nome: "Controle Remoto RC" },
      { id: "minecraft:redstone", quantidade: 8, nome: "Pilhas Recarregáveis" }
    ],
    sinonimos: ["carrinho de controle remoto", "carrinho", "hot wheels", "hotwheels"]
  },
  {
    id: "moderno:helicoptero_rc",
    nome: "Helicóptero de Controle Remoto",
    icone: "🚁",
    itens: [
      { id: "minecraft:elytra", quantidade: 1, nome: "Hélices Helicóptero RC" },
      { id: "minecraft:observer", quantidade: 1, nome: "Rádio Controle RC" },
      { id: "minecraft:firework_rocket", quantidade: 8, nome: "Propulsor RC" }
    ],
    sinonimos: ["helicoptero", "helicoptero rc", "helicoptero de controle remoto"]
  },
  {
    id: "moderno:aviao_rc",
    nome: "Avião de Controle Remoto",
    icone: "✈",
    itens: [
      { id: "minecraft:elytra", quantidade: 1, nome: "Asas Avião RC" },
      { id: "minecraft:firework_rocket", quantidade: 16, nome: "Turbina do Avião" },
      { id: "minecraft:compass", quantidade: 1, nome: "Radar de Voo" }
    ],
    sinonimos: ["aviao", "aviao de brinquedo", "aviao rc", "avioes"]
  },
  {
    id: "moderno:trem_brinquedo",
    nome: "Trem de Brinquedo Natalino",
    icone: "🚂",
    itens: [
      { id: "minecraft:minecart", quantidade: 3, nome: "Vagões do Expresso Polar" },
      { id: "minecraft:rail", quantidade: 24, nome: "Trilhos do Expresso Polar" },
      { id: "minecraft:bell", quantidade: 1, nome: "Sino do Trem" }
    ],
    sinonimos: ["trem", "trenzinho", "expresso polar", "ferrorama"]
  },
  {
    id: "moderno:prancha_surf",
    nome: "Prancha de Surf",
    icone: "🏄",
    itens: [
      { id: "minecraft:oak_boat", quantidade: 1, nome: "Prancha de Surf Natalina" },
      { id: "minecraft:blue_wool", quantidade: 4, nome: "Parafina e Capa" }
    ],
    sinonimos: ["prancha de surf", "prancha", "surf"]
  },
  {
    id: "moderno:snowboard",
    nome: "Prancha de Snowboard",
    icone: "🏂",
    efeitoJogador: "speed",
    itens: [
      { id: "minecraft:oak_boat", quantidade: 1, nome: "Prancha de Snowboard" },
      { id: "minecraft:snow", quantidade: 16, nome: "Neve de Pista" }
    ],
    sinonimos: ["snowboard", "esqui", "ski", "prancha de neve"]
  },

  // Esportes, Música e Brinquedos Clássicos
  {
    id: "moderno:bola_futebol",
    nome: "Bola de Futebol Oficial",
    icone: "⚽",
    efeitoJogador: "speed",
    itens: [
      { id: "minecraft:snowball", quantidade: 16, nome: "Bola de Futebol" },
      { id: "minecraft:leather_boots", quantidade: 1, nome: "Chuteira Craque" }
    ],
    sinonimos: ["bola", "bola de futebol", "futebol", "chuteira"]
  },
  {
    id: "moderno:bola_basquete",
    nome: "Bola de Basquete",
    icone: "🏀",
    efeitoJogador: "jump_boost",
    itens: [
      { id: "minecraft:slime_block", quantidade: 2, nome: "Bola de Basquete Quicante" },
      { id: "minecraft:orange_wool", quantidade: 4, nome: "Cesta de Basquete" }
    ],
    sinonimos: ["bola de basquete", "basquete", "nba"]
  },
  {
    id: "moderno:violao",
    nome: "Violão Acústico",
    icone: "🎸",
    itens: [
      { id: "minecraft:note_block", quantidade: 2, nome: "Violão Acústico" },
      { id: "minecraft:music_disc_cat", quantidade: 1, nome: "Cifras de Natal" }
    ],
    sinonimos: ["violao", "viola", "ukulele", "cavaquinho"]
  },
  {
    id: "moderno:guitarra",
    nome: "Guitarra Elétrica",
    icone: "🎸",
    itens: [
      { id: "minecraft:note_block", quantidade: 2, nome: "Guitarra Elétrica Rock" },
      { id: "minecraft:jukebox", quantidade: 1, nome: "Amplificador de Guitarra" },
      { id: "minecraft:music_disc_pigstep", quantidade: 1, nome: "Solo de Rock" }
    ],
    sinonimos: ["guitarra", "guitarra eletrica", "baixo"]
  },
  {
    id: "moderno:bateria",
    nome: "Bateria Musical",
    icone: "🥁",
    itens: [
      { id: "minecraft:note_block", quantidade: 4, nome: "Tambores da Bateria" },
      { id: "minecraft:bell", quantidade: 2, nome: "Pratos da Bateria" }
    ],
    sinonimos: ["bateria", "bateria musical", "tambor"]
  },
  {
    id: "moderno:piano",
    nome: "Piano / Teclado Musical",
    icone: "🎹",
    itens: [
      { id: "minecraft:note_block", quantidade: 4, nome: "Teclas do Piano" },
      { id: "minecraft:white_concrete", quantidade: 4, nome: "Teclas Brancas" },
      { id: "minecraft:black_concrete", quantidade: 4, nome: "Teclas Pretas" }
    ],
    sinonimos: ["piano", "teclado musical", "teclado", "orgao"]
  },
  {
    id: "moderno:lego",
    nome: "Caixa Gigante de LEGO",
    icone: "🧱",
    itens: [
      { id: "minecraft:red_concrete", quantidade: 16, nome: "Peças LEGO Vermelhas" },
      { id: "minecraft:yellow_concrete", quantidade: 16, nome: "Peças LEGO Amarelas" },
      { id: "minecraft:blue_concrete", quantidade: 16, nome: "Peças LEGO Azuis" },
      { id: "minecraft:green_concrete", quantidade: 16, nome: "Peças LEGO Verdes" }
    ],
    sinonimos: ["lego", "blocos de montar", "pecas de montar"]
  },
  {
    id: "moderno:pelucia",
    nome: "Urso de Pelúcia Gigante",
    icone: "🧸",
    entidadeSpawn: "minecraft:panda",
    itens: [
      { id: "minecraft:brown_wool", quantidade: 6, nome: "Urso de Pelúcia Fofinho" },
      { id: "minecraft:name_tag", quantidade: 1, nome: "Etiqueta do Ursinho" }
    ],
    sinonimos: ["pelucia", "ursinho", "urso de pelucia", "bichinho de pelucia"]
  },
  {
    id: "moderno:boneco",
    nome: "Boneco / Action Figure",
    icone: "🦸",
    itens: [
      { id: "minecraft:armor_stand", quantidade: 2, nome: "Boneco Colecionável" },
      { id: "minecraft:golden_helmet", quantidade: 1, nome: "Capacete de Coleção" }
    ],
    sinonimos: ["boneco", "boneca", "barbie", "action figure", "heroi", "brinquedo", "brinquedos"]
  },
  {
    id: "moderno:quebra_cabeca",
    nome: "Quebra-Cabeça 1000 Peças",
    icone: "🧩",
    itens: [
      { id: "minecraft:painting", quantidade: 4, nome: "Quebra-Cabeça 1000 Peças" },
      { id: "minecraft:book", quantidade: 1, nome: "Manual Ilustrado" }
    ],
    sinonimos: ["quebra cabeca", "puzzle", "jogo de tabuleiro", "xadrez"]
  },
  {
    id: "moderno:telescopio",
    nome: "Telescópio Astronômico",
    icone: "🔭",
    efeitoJogador: "night_vision",
    itens: [
      { id: "minecraft:spyglass", quantidade: 1, nome: "Telescópio Astronômico" },
      { id: "minecraft:amethyst_shard", quantidade: 4, nome: "Lentes Estelares" }
    ],
    sinonimos: ["telescopio", "luneta", "binomio", "binoculo"]
  },
  {
    id: "moderno:microscopio",
    nome: "Kit Cientista + Microscópio",
    icone: "🔬",
    itens: [
      { id: "minecraft:spyglass", quantidade: 1, nome: "Microscópio Científico" },
      { id: "minecraft:glass", quantidade: 8, nome: "Lâminas de Laboratório" },
      { id: "minecraft:amethyst_shard", quantidade: 4, nome: "Amostras de Cristal" }
    ],
    sinonimos: ["microscopio", "kit cientista", "laboratorio"]
  },

  // Casa, Cozinha, Lazer e Criatividade
  {
    id: "moderno:geladeira",
    nome: "Geladeira Frost-Free Cheia",
    icone: "🧊",
    itens: [
      { id: "minecraft:iron_block", quantidade: 2, nome: "Geladeira Inox" },
      { id: "minecraft:packed_ice", quantidade: 4, nome: "Freezer Turbo" },
      { id: "minecraft:cake", quantidade: 1, nome: "Sobremesa Gelada" },
      { id: "minecraft:milk_bucket", quantidade: 1, nome: "Leite Gelado" }
    ],
    sinonimos: ["geladeira", "freezer", "frigobar"]
  },
  {
    id: "moderno:fogao",
    nome: "Fogão Gourmet",
    icone: "🍳",
    itens: [
      { id: "minecraft:smoker", quantidade: 1, nome: "Fogão Gourmet 6 Bocas" },
      { id: "minecraft:campfire", quantidade: 2, nome: "Chapa Quente" },
      { id: "minecraft:cooked_beef", quantidade: 8, nome: "Jantar Pronto" }
    ],
    sinonimos: ["fogao", "cozinha", "churrasqueira"]
  },
  {
    id: "moderno:microondas",
    nome: "Micro-ondas Digital",
    icone: "📡",
    itens: [
      { id: "minecraft:furnace", quantidade: 1, nome: "Micro-ondas Digital" },
      { id: "minecraft:baked_potato", quantidade: 16, nome: "Lanche Quentinho" }
    ],
    sinonimos: ["microondas", "micro ondas", "forninho"]
  },
  {
    id: "moderno:airfryer",
    nome: "Air Fryer Natalina",
    icone: "🍟",
    itens: [
      { id: "minecraft:blast_furnace", quantidade: 1, nome: "Air Fryer Digital" },
      { id: "minecraft:baked_potato", quantidade: 16, nome: "Batata Crocante da Air Fryer" },
      { id: "minecraft:cooked_chicken", quantidade: 8, nome: "Franguinho Crocante" }
    ],
    sinonimos: ["airfryer", "air fryer", "fritadeira"]
  },
  {
    id: "moderno:cafeteira",
    nome: "Cafeteira Expresso",
    icone: "☕",
    efeitoJogador: "haste",
    itens: [
      { id: "minecraft:cocoa_beans", quantidade: 16, nome: "Grãos de Café Premium" },
      { id: "minecraft:honey_bottle", quantidade: 4, nome: "Café Expresso Quente" }
    ],
    sinonimos: ["cafeteira", "cafe", "expresso", "capuccino"]
  },
  {
    id: "moderno:pipoqueira",
    nome: "Máquina de Pipoca",
    icone: "🍿",
    itens: [
      { id: "minecraft:smoker", quantidade: 1, nome: "Pipoqueira de Cinema" },
      { id: "minecraft:cookie", quantidade: 16, nome: "Balde de Pipoca Doce" }
    ],
    sinonimos: ["pipoqueira", "pipoca", "maquina de pipoca"]
  },
  {
    id: "moderno:maquina_sorvete",
    nome: "Máquina de Sorvete",
    icone: "🍨",
    itens: [
      { id: "minecraft:snow", quantidade: 8, nome: "Sorvete de Creme" },
      { id: "minecraft:sweet_berries", quantidade: 16, nome: "Calda de Morango" },
      { id: "minecraft:sugar", quantidade: 16, nome: "Granulado Doce" }
    ],
    sinonimos: ["maquina de sorvete", "sorveteira"]
  },
  {
    id: "moderno:piscina",
    nome: "Piscina Inflável de Verão",
    icone: "🏊",
    itens: [
      { id: "minecraft:light_blue_concrete", quantidade: 16, nome: "Borda da Piscina" },
      { id: "minecraft:sea_lantern", quantidade: 4, nome: "Luzes da Piscina" },
      { id: "minecraft:oak_boat", quantidade: 1, nome: "Boia Inflável" }
    ],
    sinonimos: ["piscina", "piscina inflavel", "boia"]
  },
  {
    id: "moderno:cama_elastica",
    nome: "Cama Elástica (Pula-Pula)",
    icone: "🤸",
    efeitoJogador: "jump_boost",
    itens: [
      { id: "minecraft:slime_block", quantidade: 9, nome: "Lona Cama Elástica" },
      { id: "minecraft:black_wool", quantidade: 8, nome: "Proteção Lateral" }
    ],
    sinonimos: ["cama elastica", "pula pula", "trampolim"]
  },
  {
    id: "moderno:barraca_camping",
    nome: "Barraca de Camping",
    icone: "⛺",
    itens: [
      { id: "minecraft:red_bed", quantidade: 1, nome: "Saco de Dormir" },
      { id: "minecraft:campfire", quantidade: 1, nome: "Fogueira de Acampamento" },
      { id: "minecraft:lantern", quantidade: 2, nome: "Lampião de Camping" },
      { id: "minecraft:green_wool", quantidade: 12, nome: "Lona da Barraca" }
    ],
    sinonimos: ["barraca", "camping", "acampamento", "tenda"]
  },
  {
    id: "moderno:mochila",
    nome: "Mochila de Aventura",
    icone: "🎒",
    itens: [
      { id: "minecraft:ender_chest", quantidade: 1, nome: "Mochila Mágica Espaçosa" },
      { id: "minecraft:compass", quantidade: 1, nome: "Bússola de Bolso" },
      { id: "minecraft:bread", quantidade: 16, nome: "Lanche da Trilha" }
    ],
    sinonimos: ["mochila", "mochila escolar", "bolsa", "mala"]
  },
  {
    id: "moderno:kit_desenho",
    nome: "Kit Desenho e Pintura",
    icone: "🎨",
    itens: [
      { id: "minecraft:brush", quantidade: 1, nome: "Pincel Artístico" },
      { id: "minecraft:writable_book", quantidade: 2, nome: "Caderno de Desenho" },
      { id: "minecraft:painting", quantidade: 4, nome: "Telas para Pintar" },
      { id: "minecraft:feather", quantidade: 4, nome: "Lápis de Cor" }
    ],
    sinonimos: ["kit desenho", "kit pintura", "lapis de cor", "tinta", "caderno"]
  },
  {
    id: "moderno:casa_arvore",
    nome: "Kit Casa na Árvore",
    icone: "🌳",
    itens: [
      { id: "minecraft:oak_planks", quantidade: 32, nome: "Madeira da Casa na Árvore" },
      { id: "minecraft:oak_leaves", quantidade: 32, nome: "Copa da Árvore" },
      { id: "minecraft:lantern", quantidade: 4, nome: "Luzinhas da Casa na Árvore" },
      { id: "minecraft:red_bed", quantidade: 1, nome: "Cama Aconchegante" }
    ],
    sinonimos: ["casa na arvore", "casinha", "cabana"]
  }
];

export const MODERNOS_MODOS = [
  { id: "padrao", nome: "Edição Clássica", extraItens: 0, palavras: ["normal", "padrao", "simples", "classico", "classica"] },
  { id: "pro", nome: "Edição Pro", extraItens: 1, palavras: ["pro", "plus", "ultra", "avancado", "top", "bom"] },
  { id: "gamer_rgb", nome: "Edição Gamer RGB", extraItens: 1, comLuzRgb: true, palavras: ["gamer", "rgb", "neon", "led", "colorido", "turbo"] },
  { id: "ouro_luxo", nome: "Edição Ouro Luxo", extraItens: 2, comOuro: true, palavras: ["ouro", "dourado", "dourada", "luxo", "vip", "premium", "diamante", "maximo"] },
  { id: "kit_completo", nome: "Kit Completo", extraItens: 2, montarSePossivel: true, palavras: ["kit", "completo", "completa", "combo", "sala", "montado", "tudo"] },
  { id: "surpresa_natal", nome: "Edição Especial de Natal", extraItens: 1, comBiscoito: true, palavras: ["natal", "natalino", "natalina", "especial", "magico", "surpresa"] }
];

export const MODERNOS_BONUS = [
  { id: "caixa_presente", nome: "Embrulhado p/ Presente", palavras: ["caixa", "embrulho", "presente", "fita"] },
  { id: "com_fogos", nome: "Com Fogos de Artifício", palavras: ["fogos", "foguete", "festa", "show"] },
  { id: "com_neve", nome: "Com Chuva de Neve", palavras: ["neve", "nevando", "flocos", "gelo"] },
  { id: "com_musica", nome: "Com Música e Sinos", palavras: ["musica", "som", "sino", "sinos", "disco"] },
  { id: "com_efeito_vip", nome: "Com Bônus VIP", palavras: ["vip", "efeito", "poder", "velocidade", "super", "brilho"] }
];

// ============================================================================
// SINÔNIMOS DE CATEGORIAS GERAIS (quando o jogador pede "bichos", "comida", etc.)
// ============================================================================
export const CATEGORIAS_GENERICAS = {
  mobs: ["bicho", "bichos", "bichinho", "bichinhos", "animal", "animais", "animalzinho", "criatura", "criaturas", "mob", "mobs", "pet", "pets", "mascotes", "fazenda", "zoologico", "monstro", "monstros"],
  equipamentos: ["arma", "armas", "equipamento", "equipamentos", "ferramenta", "ferramentas", "armadura", "armaduras", "combate", "guerreiro", "lutador", "espadas"],
  blocos: ["bloco", "blocos", "construcao", "construir", "material", "materiais", "minerio", "minerios", "decoracao"],
  consumiveis: ["comida", "comidas", "rango", "lanche", "alimento", "alimentos", "fome", "comer", "bebida", "pocao", "pocoes", "elixir", "ceia", "doce", "doces"],
  modernos: ["eletronico", "eletronicos", "tecnologia", "tech", "brinquedo", "brinquedos", "moderno", "modernos", "moveis", "eletrodomestico"]
};

// ============================================================================
// RECEITAS DE IMPROVISO NATALINO (itens malucos fora do catálogo oficial)
// ============================================================================
export const IMPROVISOS_NATALINOS = [
  {
    gatilhos: ["pizza", "calabresa", "mussarela"],
    itens: [
      { id: "minecraft:pumpkin_pie", quantidade: 4, nome: "Torta de Abóbora" },
      { id: "minecraft:bread", quantidade: 4, nome: "Pão Quentinho" }
    ],
    comFogosSeMencionar: ["foguete", "fogos", "espacial", "voando", "turbo"],
    explicacao: "Pizza ainda não saiu do forno quadrado do Minecraft, mas preparei Torta de Abóbora quentinha com Pão artesanal no capricho!"
  },
  {
    gatilhos: ["foguete", "nave", "espaconave", "jato"],
    itens: [
      { id: "minecraft:firework_rocket", quantidade: 16, nome: "Fogos de Artifício" },
      { id: "minecraft:elytra", quantidade: 1, nome: "Elitro" }
    ],
    explicacao: "Foguetes espaciais ainda estão em manutenção no Polo Norte, mas tome Fogos de Artifício + um Elitro pra voar nas alturas!"
  },
  {
    gatilhos: ["chocolate", "brigadeiro", "sorvete", "acai", "pudim", "panetone", "chocotone", "nutella"],
    itens: [
      { id: "minecraft:cookie", quantidade: 16, nome: "Biscoitos de Chocolate" },
      { id: "minecraft:cake", quantidade: 1, nome: "Bolo Natalino" },
      { id: "minecraft:cocoa_beans", quantidade: 8, nome: "Sementes de Cacau" }
    ],
    explicacao: "Doce gourmet derrete no trenó, mas mandei Biscoitos de Chocolate fresquinhos, um Bolo inteiro e Cacau do bom!"
  },
  {
    gatilhos: ["hamburguer", "xburger", "sanduiche", "cachorro quente", "hotdog", "coxinha", "pastel"],
    itens: [
      { id: "minecraft:bread", quantidade: 8, nome: "Pão" },
      { id: "minecraft:cooked_beef", quantidade: 8, nome: "Bife Assado" },
      { id: "minecraft:baked_potato", quantidade: 8, nome: "Batata Assada" }
    ],
    explicacao: "A lanchonete dos duendes fechou pra ceia, então mandei o combo artesanal: Pão, Bife Assado e Batata quentinha!"
  },
  {
    gatilhos: ["dinossauro", "trex", "unicornio", "pegasus", "pokemon", "pikachu"],
    mobSubstituto: "minecraft:sniffer",
    itens: [
      { id: "minecraft:saddle", quantidade: 1, nome: "Sela" },
      { id: "minecraft:firework_rocket", quantidade: 8, nome: "Fogos de Artifício" }
    ],
    explicacao: "Essa criatura lendária fugiu do meu saco mágico, mas trouxe um Farejador (o mais perto de um dinossauro fofo do Minecraft) com fogos!"
  },
  {
    gatilhos: ["sabre", "lightsaber", "laser", "metralhadora", "bazuca", "pistola", "arma de fogo"],
    itens: [
      { id: "minecraft:diamond_sword", quantidade: 1, nome: "Espada de Diamante" },
      { id: "minecraft:crossbow", quantidade: 1, nome: "Besta" },
      { id: "minecraft:firework_rocket", quantidade: 16, nome: "Fogos de Artifício" }
    ],
    explicacao: "Armas futuristas dão curto-circuito na neve, então mandei uma Espada de Diamante + Besta carregável com Fogos de Artifício!"
  },
  {
    gatilhos: ["dinheiro", "real", "reais", "dolar", "pix", "milhao", "riqueza", "rico"],
    itens: [
      { id: "minecraft:emerald", quantidade: 32, nome: "Esmeraldas" },
      { id: "minecraft:gold_ingot", quantidade: 16, nome: "Barras de Ouro" },
      { id: "minecraft:diamond", quantidade: 8, nome: "Diamantes" }
    ],
    explicacao: "Aqui no Minecraft o PIX do Polo Norte cai em Esmeraldas, Ouro e Diamantes direto na sua conta!"
  }
];

/**
 * Calcula estatísticas exatas das combinações do catálogo.
 */
export function calcularEstatisticasCatalogo() {
  const mobs = MOBS_BASE.length * MOBS_MODOS.length * MOBS_MODIFICADORES.length;
  const equipamentos = EQUIPAMENTOS_BASE.length * EQUIPAMENTOS_MODOS.length * EQUIPAMENTOS_MODIFICADORES.length;
  const blocos = BLOCOS_BASE.length * BLOCOS_MODOS.length * BLOCOS_ENTREGAS.length;
  const consumiveis = CONSUMIVEIS_BASE.length * CONSUMIVEIS_MODOS.length * CONSUMIVEIS_BONUS.length;
  const modernos = MODERNOS_BASE.length * MODERNOS_MODOS.length * MODERNOS_BONUS.length;
  const total = mobs + equipamentos + blocos + consumiveis + modernos;

  return {
    mobs: {
      bases: MOBS_BASE.length,
      modos: MOBS_MODOS.length,
      modificadores: MOBS_MODIFICADORES.length,
      combinacoes: mobs
    },
    equipamentos: {
      bases: EQUIPAMENTOS_BASE.length,
      modos: EQUIPAMENTOS_MODOS.length,
      modificadores: EQUIPAMENTOS_MODIFICADORES.length,
      combinacoes: equipamentos
    },
    blocos: {
      bases: BLOCOS_BASE.length,
      modos: BLOCOS_MODOS.length,
      entregas: BLOCOS_ENTREGAS.length,
      combinacoes: blocos
    },
    consumiveis: {
      bases: CONSUMIVEIS_BASE.length,
      modos: CONSUMIVEIS_MODOS.length,
      bonus: CONSUMIVEIS_BONUS.length,
      combinacoes: consumiveis
    },
    modernos: {
      bases: MODERNOS_BASE.length,
      modos: MODERNOS_MODOS.length,
      bonus: MODERNOS_BONUS.length,
      combinacoes: modernos
    },
    totalCombinacoes: total
  };
}

/**
 * Constrói uma whitelist com todos os IDs válidos registrados no catálogo (entidades e itens/blocos).
 */
export function obterWhitelists() {
  const entidades = new Set(MOBS_BASE.map((m) => m.id));
  entidades.add("natal:papai_noel");
  entidades.add("natal:treno");
  entidades.add("minecraft:fireworks_rocket");

  const itens = new Set([
    ...EQUIPAMENTOS_BASE.map((e) => e.id),
    ...BLOCOS_BASE.map((b) => b.id),
    ...CONSUMIVEIS_BASE.map((c) => c.id),
    "natal:saco_presentes",
    "minecraft:arrow",
    "minecraft:chest",
    "minecraft:firework_rocket",
    "minecraft:minecart",
    "minecraft:rail",
    "minecraft:golden_rail",
    "minecraft:saddle",
    "minecraft:redstone",
    "minecraft:compass",
    "minecraft:clock",
    "minecraft:jukebox",
    "minecraft:cocoa_beans",
    "minecraft:emerald",
    "minecraft:gold_ingot",
    "minecraft:iron_ingot",
    "minecraft:diamond",
    "minecraft:painting",
    "minecraft:redstone_lamp",
    "minecraft:observer",
    "minecraft:music_disc_pigstep",
    "minecraft:music_disc_cat",
    "minecraft:music_disc_blocks",
    "minecraft:iron_horse_armor",
    "minecraft:bell",
    "minecraft:note_block",
    "minecraft:feather",
    "minecraft:writable_book",
    "minecraft:book",
    "minecraft:spyglass",
    "minecraft:amethyst_shard",
    "minecraft:slime_block",
    "minecraft:snowball",
    "minecraft:leather_boots",
    "minecraft:oak_boat",
    "minecraft:armor_stand",
    "minecraft:name_tag",
    "minecraft:campfire",
    "minecraft:red_bed",
    "minecraft:brush"
  ]);

  for (const mod of MODERNOS_BASE) {
    for (const it of mod.itens || []) {
      itens.add(it.id);
    }
    if (mod.entidadeSpawn) {
      entidades.add(mod.entidadeSpawn);
    }
  }

  for (const imp of IMPROVISOS_NATALINOS) {
    for (const it of imp.itens) {
      itens.add(it.id);
    }
    if (imp.mobSubstituto) {
      entidades.add(imp.mobSubstituto);
    }
  }

  return { entidades, itens };
}

