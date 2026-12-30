// src/catalog.ts
var CATALOG = [
  {
    id: "faisca",
    cls: "ladina",
    race: "elfo",
    variants: [
      { id: "faisca", unitId: "faisca", name: "Faísca", cost: 1, rarity: "comum", atk: 2, hp: 1, keywords: [], icon: "⚡", aoJogar: "faisca" }
    ]
  },
  {
    id: "pedrinha",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "pedrinha", unitId: "pedrinha", name: "Pedrinha Viva", cost: 1, rarity: "comum", atk: 1, hp: 3, keywords: ["provocar"], icon: "\uD83E\uDEA8" }
    ]
  },
  {
    id: "broto",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "broto", unitId: "broto", name: "Broto de Luz", cost: 1, rarity: "comum", atk: 1, hp: 2, keywords: ["reviver"], icon: "\uD83C\uDF31", cura: { inicio: 1 } }
    ]
  },
  {
    id: "asa",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "asa", unitId: "asa", name: "Asa de Brisa", cost: 1, rarity: "comum", atk: 2, hp: 1, keywords: ["rajada"], icon: "\uD83E\uDEB6" }
    ]
  },
  {
    id: "musgo",
    cls: "feiticeira",
    race: "besta",
    variants: [
      { id: "musgo", unitId: "musgo", name: "Musgo Rubro", cost: 1, rarity: "rara", atk: 1, hp: 2, keywords: ["vampiro", "ultimo_suspiro"], icon: "\uD83C\uDF44", invocar: { trigger: "morte", unitId: "ficha_broto", atk: 1, hp: 1 } }
    ]
  },
  {
    id: "gatuno",
    cls: "ladina",
    race: "humano",
    variants: [
      { id: "gatuno", unitId: "gatuno", name: "Gatuno da Vila", cost: 1, rarity: "comum", atk: 2, hp: 1, keywords: ["furtivo"], icon: "\uD83D\uDDE1️", aoJogar: "gatuno" }
    ]
  },
  {
    id: "escudeiro",
    cls: "guardiao",
    race: "humano",
    variants: [
      { id: "escudeiro", unitId: "escudeiro", name: "Escudeiro", cost: 1, rarity: "comum", atk: 1, hp: 2, keywords: ["provocar", "escudo"], icon: "\uD83D\uDEE1️", aoJogar: "escudeiro" }
    ]
  },
  {
    id: "raposinha",
    cls: "ladina",
    race: "besta",
    variants: [
      { id: "raposinha", unitId: "raposinha", name: "Raposinha Astuta", cost: 1, rarity: "comum", atk: 2, hp: 1, keywords: ["furtivo"], icon: "\uD83E\uDD8A" }
    ]
  },
  {
    id: "ladina",
    cls: "ladina",
    race: "elfo",
    variants: [
      { id: "ladina", unitId: "ladina", name: "Lâmina Furtiva", cost: 2, rarity: "rara", atk: 2, hp: 2, keywords: ["rajada", "furtivo"], icon: "\uD83D\uDDE1️" }
    ]
  },
  {
    id: "lobo",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "lobo", unitId: "lobo", name: "Lobo de Névoa", cost: 2, rarity: "comum", atk: 3, hp: 2, keywords: [], icon: "\uD83D\uDC3A" }
    ]
  },
  {
    id: "tartaruga",
    cls: "guardiao",
    race: "besta",
    variants: [
      { id: "tartaruga", unitId: "tartaruga", name: "Tartaruga de Coral", cost: 2, rarity: "comum", atk: 1, hp: 5, keywords: ["provocar"], icon: "\uD83D\uDC22" }
    ]
  },
  {
    id: "cabra",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "cabra", unitId: "cabra", name: "Cabra da Colina", cost: 2, rarity: "comum", atk: 2, hp: 3, keywords: ["vampiro"], icon: "\uD83D\uDC10" }
    ]
  },
  {
    id: "escaravelho",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "escaravelho", unitId: "escaravelho", name: "Escaravelho Rúnico", cost: 2, rarity: "rara", atk: 2, hp: 2, keywords: ["escudo"], icon: "\uD83E\uDEB2" }
    ]
  },
  {
    id: "ursozinho",
    cls: "guardiao",
    race: "besta",
    variants: [
      { id: "ursozinho", unitId: "ursozinho", name: "Urso Jovem", cost: 2, rarity: "rara", atk: 2, hp: 3, keywords: ["ultimo_suspiro"], icon: "\uD83D\uDC3B", art: "ursozinho" }
    ]
  },
  {
    id: "curandeira",
    cls: "feiticeira",
    race: "humano",
    variants: [
      { id: "curandeira", unitId: "curandeira", name: "Apoio da Vila", cost: 2, rarity: "rara", atk: 1, hp: 3, keywords: ["reviver"], icon: "\uD83C\uDF3F", cura: { inicio: 2, ataque: 2 } }
    ]
  },
  {
    id: "mestre",
    cls: "ladina",
    race: "humano",
    variants: [
      { id: "mestre", unitId: "mestre", name: "Mestre Espadachim", cost: 2, rarity: "comum", atk: 3, hp: 2, keywords: [], icon: "⚔️" }
    ]
  },
  {
    id: "urso",
    cls: "guardiao",
    race: "besta",
    variants: [
      { id: "urso", unitId: "urso", name: "Urso de Geada", cost: 3, rarity: "rara", atk: 3, hp: 5, keywords: ["provocar", "ultimo_suspiro"], icon: "\uD83D\uDC3B", art: "urso" }
    ]
  },
  {
    id: "garca",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "garca", unitId: "garca", name: "Garça de Papel", cost: 3, rarity: "rara", atk: 4, hp: 3, keywords: ["rajada"], icon: "\uD83D\uDD4A️" }
    ]
  },
  {
    id: "baleia",
    cls: "feiticeira",
    race: "besta",
    variants: [
      { id: "baleia", unitId: "baleia", name: "Baleia das Nuvens", cost: 3, rarity: "rara", atk: 2, hp: 6, keywords: ["vampiro", "ultimo_suspiro"], icon: "\uD83D\uDC0B", invocar: { trigger: "morte", unitId: "ficha_peixe", atk: 2, hp: 2 } }
    ]
  },
  {
    id: "tigre",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "tigre", unitId: "tigre", name: "Tigre de Âmbar", cost: 3, rarity: "rara", atk: 4, hp: 2, keywords: ["escudo"], icon: "\uD83D\uDC05" }
    ]
  },
  {
    id: "ourico",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "ourico", unitId: "ourico", name: "Ouriço de Ferro", cost: 3, rarity: "rara", atk: 2, hp: 3, keywords: ["provocar", "escudo"], icon: "\uD83E\uDD94" }
    ]
  },
  {
    id: "raposa",
    cls: "ladina",
    race: "elfo",
    variants: [
      { id: "raposa", unitId: "raposa", name: "Raposa Astral", cost: 3, rarity: "rara", atk: 3, hp: 3, keywords: ["rajada", "vampiro"], icon: "\uD83E\uDD8A" }
    ]
  },
  {
    id: "capitao",
    cls: "guardiao",
    race: "humano",
    variants: [
      { id: "capitao", unitId: "capitao", name: "Comando da Guarda", cost: 3, rarity: "epica", atk: 3, hp: 5, keywords: ["provocar", "reviver"], icon: "\uD83D\uDEE1️" }
    ]
  },
  {
    id: "cacador",
    cls: "fera",
    race: "humano",
    variants: [
      { id: "cacador", unitId: "cacador", name: "Caça-Feras", cost: 3, rarity: "rara", atk: 4, hp: 2, keywords: ["rajada"], icon: "\uD83C\uDFF9" }
    ]
  },
  {
    id: "mercenario",
    cls: null,
    race: null,
    variants: [
      { id: "mercenario", unitId: "mercenario", name: "Lâmina de Aluguel", cost: 3, rarity: "epica", atk: 4, hp: 4, keywords: ["escudo"], icon: "\uD83E\uDE96" }
    ]
  },
  {
    id: "lua",
    cls: "ladina",
    race: "elfo",
    variants: [
      { id: "lua", unitId: "lua", name: "Lâmina da Lua", cost: 4, rarity: "epica", atk: 5, hp: 4, keywords: ["rajada"], icon: "\uD83C\uDF19" }
    ]
  },
  {
    id: "muralha",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "muralha", unitId: "muralha", name: "Muralha de Nuvem", cost: 4, rarity: "epica", atk: 3, hp: 8, keywords: ["provocar", "escudo"], icon: "\uD83D\uDEE1️" }
    ]
  },
  {
    id: "cometa",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "cometa", unitId: "cometa", name: "Arauto do Cometa", cost: 4, rarity: "epica", atk: 5, hp: 4, keywords: ["vampiro", "reviver"], icon: "☄️" }
    ]
  },
  {
    id: "onca",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "onca", unitId: "onca", name: "Onça das Nuvens", cost: 4, rarity: "epica", atk: 5, hp: 5, keywords: ["vampiro"], icon: "\uD83D\uDC06" }
    ]
  },
  {
    id: "lobao",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "lobao", unitId: "lobao", name: "Lobo Alfa", cost: 4, rarity: "epica", atk: 5, hp: 5, keywords: ["rajada"], icon: "\uD83D\uDC3A", invocar: { trigger: "jogar", unitId: "ficha_lobo", atk: 2, hp: 1 } }
    ]
  },
  {
    id: "paladino",
    cls: "guardiao",
    race: "humano",
    variants: [
      { id: "paladino", unitId: "paladino", name: "Paladino do Céu", cost: 4, rarity: "epica", atk: 5, hp: 6, keywords: ["provocar", "ultimo_suspiro"], icon: "\uD83D\uDEE1️" }
    ]
  },
  {
    id: "arcanista",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "arcanista", unitId: "arcanista", name: "Arcanista Élfico", cost: 4, rarity: "rara", atk: 5, hp: 4, keywords: ["rajada"], icon: "✨" }
    ]
  },
  {
    id: "assassino",
    cls: "ladina",
    race: "humano",
    variants: [
      { id: "assassino", unitId: "assassino", name: "Lâmina Real", cost: 4, rarity: "epica", atk: 6, hp: 3, keywords: ["rajada", "furtivo"], icon: "\uD83D\uDDE1️" }
    ]
  },
  {
    id: "mascaras",
    cls: "ladina",
    race: "elfo",
    variants: [
      { id: "mascaras", unitId: "mascaras", name: "Coroa das Máscaras", cost: 5, rarity: "lendaria", atk: 6, hp: 5, keywords: ["rajada", "vampiro", "ultimo_suspiro"], icon: "\uD83C\uDFAD" }
    ]
  },
  {
    id: "tita",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "tita", unitId: "tita", name: "Titã de Névoa", cost: 5, rarity: "lendaria", atk: 5, hp: 10, keywords: ["provocar", "escudo"], icon: "\uD83D\uDDFF" }
    ]
  },
  {
    id: "estrela",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "estrela", unitId: "estrela", name: "Estrela Cadente", cost: 5, rarity: "lendaria", atk: 7, hp: 6, keywords: ["rajada", "ultimo_suspiro"], icon: "\uD83C\uDF20" }
    ]
  },
  {
    id: "dragao",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "dragao", unitId: "dragao", name: "Dragão das Nuvens", cost: 5, rarity: "lendaria", atk: 8, hp: 7, keywords: ["vampiro"], icon: "\uD83D\uDC09" }
    ]
  },
  {
    id: "arquimaga",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "arquimaga", unitId: "arquimaga", name: "Arcanista de Éter", cost: 5, rarity: "epica", atk: 6, hp: 6, keywords: ["rajada"], icon: "✨" }
    ]
  },
  {
    id: "general",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "general", unitId: "general", name: "General Anão", cost: 5, rarity: "lendaria", atk: 6, hp: 9, keywords: ["provocar", "ultimo_suspiro"], icon: "\uD83E\uDE93" }
    ]
  },
  {
    id: "mestre_ladrao",
    cls: "ladina",
    race: "humano",
    variants: [
      { id: "mestre_ladrao", unitId: "mestre_ladrao", name: "Mestre dos Ladrões", cost: 5, rarity: "lendaria", atk: 7, hp: 5, keywords: ["vampiro", "reviver"], icon: "\uD83D\uDDE1️" }
    ]
  },
  {
    id: "raposa_nove",
    cls: "fera",
    race: "elfo",
    variants: [
      { id: "raposa_nove", unitId: "raposa_nove", name: "Raposa das Nove Caudas", cost: 5, rarity: "lendaria", atk: 7, hp: 6, keywords: ["rajada", "reviver"], icon: "\uD83E\uDD8A" }
    ]
  },
  {
    id: "esqueleto",
    cls: "guardiao",
    race: "undead",
    variants: [
      { id: "esqueleto", unitId: "esqueleto", name: "Esqueleto Lacaio", cost: 1, rarity: "comum", atk: 1, hp: 2, keywords: ["provocar"], icon: "\uD83E\uDDB4" }
    ]
  },
  {
    id: "zumbi",
    cls: "ladina",
    race: "undead",
    variants: [
      { id: "zumbi", unitId: "zumbi", name: "Zumbi Errante", cost: 2, rarity: "comum", atk: 2, hp: 2, keywords: ["reviver"], icon: "\uD83E\uDDDF" }
    ]
  },
  {
    id: "necrofago",
    cls: "fera",
    race: "undead",
    variants: [
      { id: "necrofago", unitId: "necrofago", name: "Necrófago", cost: 3, rarity: "rara", atk: 3, hp: 3, keywords: ["vampiro"], icon: "\uD83E\uDD87", invocar: { trigger: "morte", unitId: "ficha_esqueleto", atk: 1, hp: 1 } }
    ]
  },
  {
    id: "cavaleiro_morto",
    cls: "guardiao",
    race: "undead",
    variants: [
      { id: "cavaleiro_morto", unitId: "cavaleiro_morto", name: "Cavaleiro Morto", cost: 4, rarity: "epica", atk: 4, hp: 5, keywords: ["provocar", "escudo"], icon: "⚔️" }
    ]
  },
  {
    id: "lich",
    cls: "feiticeira",
    race: "undead",
    variants: [
      { id: "lich", unitId: "lich", name: "Lich Rei", cost: 5, rarity: "lendaria", atk: 6, hp: 6, keywords: ["rajada", "ultimo_suspiro"], icon: "\uD83D\uDD2E", invocar: { trigger: "morte", unitId: "ficha_esqueleto", atk: 2, hp: 2 } }
    ]
  },
  {
    id: "hero_vento",
    cls: null,
    race: null,
    variants: [
      { id: "hero_vento", unitId: "hero_vento", name: "Avatar do Vento", cost: 3, rarity: "epica", atk: 4, hp: 4, keywords: [], icon: "\uD83C\uDF2A️", hero: { role: "ativa", ability: "vento", cost: 1, text: "Rajada de Vento (ativa, custo 1❤): no início do combate, causa 2⚔ a um inimigo aleatório e ganha +1⚔." } }
    ]
  },
  {
    id: "hero_forja",
    cls: null,
    race: null,
    variants: [
      { id: "hero_forja", unitId: "hero_forja", name: "Avatar da Forja", cost: 3, rarity: "epica", atk: 2, hp: 5, keywords: [], icon: "\uD83D\uDD28", hero: { role: "ativa", ability: "forja", cost: 1, text: "Forja (ativa, custo 1❤): no início do combate, concede Escudo a 1 aliado." } }
    ]
  },
  {
    id: "hero_sombra",
    cls: null,
    race: null,
    variants: [
      { id: "hero_sombra", unitId: "hero_sombra", name: "Avatar das Sombras", cost: 4, rarity: "lendaria", atk: 3, hp: 6, keywords: [], icon: "\uD83C\uDF11", hero: { role: "passiva", ability: "sombra", text: "Sombra (passiva): no início do combate, concede Reviver a 1 aliado aleatório." } }
    ]
  }
];
var UNITS = CATALOG.flatMap((u) => u.variants.map((v) => {
  const def = {
    id: v.id,
    name: v.name,
    cost: v.cost,
    rarity: v.rarity,
    cls: u.cls,
    race: u.race,
    atk: v.atk,
    hp: v.hp,
    keywords: v.keywords,
    icon: v.icon
  };
  if (v.art)
    def.art = v.art;
  if (v.hero)
    def.hero = v.hero;
  if (v.cura)
    def.cura = v.cura;
  if (v.invocar)
    def.invocar = v.invocar;
  if (v.aoJogar)
    def.aoJogar = v.aoJogar;
  return def;
}));
var TOKEN_UNITS = [
  { id: "ficha_broto", name: "Broto", cost: 1, rarity: "comum", cls: "feiticeira", race: "besta", atk: 1, hp: 1, keywords: [], icon: "\uD83C\uDF31" },
  { id: "ficha_peixe", name: "Peixe de Nuvem", cost: 1, rarity: "comum", cls: "feiticeira", race: "besta", atk: 2, hp: 2, keywords: [], icon: "\uD83D\uDC1F" },
  { id: "ficha_lobo", name: "Lobo Jovem", cost: 1, rarity: "comum", cls: "fera", race: "besta", atk: 2, hp: 1, keywords: [], icon: "\uD83D\uDC3A" },
  { id: "ficha_esqueleto", name: "Esqueleto", cost: 1, rarity: "comum", cls: "guardiao", race: "undead", atk: 1, hp: 1, keywords: [], icon: "\uD83E\uDDB4" }
];
var TOKEN_IDS = new Set(TOKEN_UNITS.map((u) => u.id));
var UNIT_BY_ID = Object.fromEntries([...UNITS, ...TOKEN_UNITS].map((u) => [u.id, u]));
var HEROES = UNITS.filter((u) => !!u.hero);

// src/core.ts
var RARITY_NAME = {
  comum: "Comum",
  rara: "Rara",
  epica: "Épica",
  lendaria: "Lendária"
};
var RARITY_ORDER = ["comum", "rara", "epica", "lendaria"];
var KEYWORD_TEXT = {
  provocar: "Provocar — tem de ser atacado antes dos outros.",
  rajada: "Rajada — ataca duas vezes.",
  vampiro: "Vampiro — cura-se com o dano que causa.",
  escudo: "Escudo — ignora o primeiro dano.",
  reviver: "Reviver — ao cair, volta com 1❤ uma vez.",
  ultimo_suspiro: "Último suspiro — ao cair, causa dano igual ao seu ⚔ a um inimigo aleatório.",
  furtivo: "Furtivo — não pode ser alvo de ataques enquanto houver outro aliado visível vivo; perde o Furtivo ao atacar. Se todos os aliados estiverem furtivos, podem ser alvos."
};
var ABILITY_TEXT = {
  cura: "Cura — no início do combate e/ou ao atacar, cura o aliado vivo com maior HP faltando (maxHp - hp), sem passar do HP máximo. Desempate pela ordem do tabuleiro. Se ninguém estiver ferido, não cura.",
  invocar: "Invocar — coloca uma ficha no campo quando a carta morre ou quando é jogada. A ficha herda classe e raça, e os atributos multiplicam pelas estrelas. Campo cheio não invoca.",
  ao_jogar: "Ao Jogar — efeito que dispara uma vez por rodada, quando a carta entra no campo pela primeira vez. Reposicionar a carta não dispara de novo."
};
var KEYWORD_NAME = {
  provocar: "Provocar",
  rajada: "Rajada",
  vampiro: "Vampiro",
  escudo: "Escudo",
  reviver: "Reviver",
  ultimo_suspiro: "Último suspiro",
  furtivo: "Furtivo"
};
function statsFor(def, stars) {
  const mult = 2 ** (stars - 1);
  return { atk: def.atk * mult, hp: def.hp * mult };
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function shuffle(arr, rand) {
  for (let i = arr.length - 1;i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}
function mergeTeam(team) {
  let result = [...team];
  let changed = true;
  while (changed) {
    changed = false;
    const groups = new Map;
    for (const u of result) {
      const key = `${u.unitId}:${u.stars}`;
      const list = groups.get(key) ?? [];
      list.push(u);
      groups.set(key, list);
    }
    for (const list of groups.values()) {
      if (list.length >= 3 && list[0].stars < 3) {
        const keep = list[0];
        const remove = new Set(list.slice(1, 3));
        const stars = keep.stars + 1;
        result = result.filter((u) => !remove.has(u));
        result[result.indexOf(keep)] = { ...keep, stars };
        changed = true;
        break;
      }
    }
  }
  return result;
}
var CLASSES = [
  {
    id: "ladina",
    name: "Sombra",
    icon: "\uD83D\uDDE1️",
    tiers: [
      { need: 2, text: "Sombras ganham +2⚔", atk: 2 },
      { need: 4, text: "Sombras ganham +4⚔", atk: 4 }
    ]
  },
  {
    id: "guardiao",
    name: "Guarda",
    icon: "\uD83D\uDEE1️",
    tiers: [
      { need: 2, text: "Guardas ganham +4❤; o aliado de menor vida ganha Escudo no início do combate", hp: 4, shieldLowest: true },
      { need: 4, text: "Guardas ganham +8❤ e Provocar", hp: 8, grant: ["provocar"] }
    ]
  },
  {
    id: "feiticeira",
    name: "Magia",
    icon: "✨",
    tiers: [
      { need: 2, text: "Magias ganham +2⚔", atk: 2 },
      { need: 4, text: "Magias ganham +4⚔ e +2❤", atk: 4, hp: 2 }
    ]
  },
  {
    id: "fera",
    name: "Fera",
    icon: "\uD83D\uDC3E",
    tiers: [
      { need: 2, text: "Feras ganham +1⚔ e +1❤", atk: 1, hp: 1 },
      { need: 4, text: "Feras ganham +3⚔ e +3❤", atk: 3, hp: 3 }
    ]
  }
];
var RACES = [
  {
    id: "elfo",
    name: "Elfo",
    icon: "\uD83E\uDDDD",
    tiers: [
      { need: 2, text: "Elfos ganham +1⚔ e +2❤", atk: 1, hp: 2 },
      { need: 4, text: "Elfos ganham +2⚔ e +4❤", atk: 2, hp: 4 }
    ]
  },
  {
    id: "humano",
    name: "Humano",
    icon: "\uD83E\uDDD1",
    tiers: [
      { need: 2, text: "Humanos ganham +2⚔", atk: 2 },
      { need: 4, text: "Humanos ganham +2⚔ e +2❤", atk: 2, hp: 2 }
    ]
  },
  {
    id: "anao",
    name: "Anão",
    icon: "\uD83E\uDDD4",
    tiers: [
      { need: 2, text: "Anões ganham +2❤ e Escudo", hp: 2, grant: ["escudo"] },
      { need: 4, text: "Anões ganham +6❤ e Escudo", hp: 6, grant: ["escudo"] }
    ]
  },
  {
    id: "besta",
    name: "Besta",
    icon: "\uD83D\uDC3E",
    tiers: [
      { need: 2, text: "Bestas ganham +1⚔ e +2❤", atk: 1, hp: 2 },
      { need: 4, text: "Bestas ganham +2⚔ e +4❤", atk: 2, hp: 4 }
    ]
  },
  {
    id: "undead",
    name: "Morto-vivo",
    icon: "\uD83D\uDC80",
    draft: true,
    tiers: [
      { need: 2, text: "Mortos-vivos ganham +1⚔ e +1❤", atk: 1, hp: 1 },
      { need: 4, text: "Mortos-vivos ganham +2⚔ e +2❤", atk: 2, hp: 2 }
    ]
  }
];
var DRAFT_RACES = RACES.filter((r) => r.draft !== false);
var CLASS_BY_ID = Object.fromEntries(CLASSES.map((c) => [c.id, c]));
var RACE_BY_ID = Object.fromEntries(DRAFT_RACES.map((r) => [r.id, r]));
function tierOf(count, def) {
  return count >= def.tiers[1].need ? 1 : count >= def.tiers[0].need ? 0 : -1;
}
var SYNERGY_MAX_COUNT = 4;
function synergiesFor(team) {
  const classCounts = { ladina: 0, guardiao: 0, feiticeira: 0, fera: 0 };
  const raceCounts = {};
  for (const u of team) {
    const def = UNIT_BY_ID[u.unitId];
    if (!def)
      continue;
    if (def.cls)
      classCounts[def.cls]++;
    if (def.race && RACE_BY_ID[def.race])
      raceCounts[def.race] = (raceCounts[def.race] ?? 0) + 1;
  }
  const classInfo = CLASSES.map((c) => {
    const count = classCounts[c.id];
    return { kind: "classe", id: c.id, name: c.name, icon: c.icon, tiers: c.tiers, count, tier: tierOf(count, c) };
  });
  const raceInfo = DRAFT_RACES.map((r) => {
    const count = raceCounts[r.id] ?? 0;
    return { kind: "raca", id: r.id, name: r.name, icon: r.icon, tiers: r.tiers, count, tier: tierOf(count, r) };
  });
  return [...classInfo, ...raceInfo];
}
function synergyPanelFor(team, rules) {
  return synergiesFor(team).filter((s) => (s.kind === "classe" ? rules.classes.includes(s.id) : DRAFT_RACES.some((r) => r.id === s.id) && rules.races.includes(s.id)) && s.count > 0).map((s) => ({ ...s, count: Math.min(s.count, SYNERGY_MAX_COUNT) }));
}
function makeRules(seed) {
  const rand = rng((seed ^ 2654435769) >>> 0);
  const classes = CLASSES.map((c) => c.id);
  const races = DRAFT_RACES.map((r) => r.id);
  shuffle(classes, rand);
  shuffle(races, rand);
  const neutrals = UNITS.filter((u) => !u.hero && u.cls === null && u.race === null);
  const neutralId = neutrals[Math.floor(rand() * neutrals.length)]?.id ?? "mercenario";
  return { classes: classes.slice(0, 3), races: races.slice(0, 3), neutralId };
}
function isAvailable(def, rules) {
  if (def.hero)
    return false;
  if (def.cls === null || def.race === null)
    return def.id === rules.neutralId;
  return rules.classes.includes(def.cls) && rules.races.includes(def.race);
}
function unitsForRules(rules) {
  return UNITS.filter((u) => isAvailable(u, rules));
}
var ITEMS = [
  {
    id: "mascara",
    name: "Máscara",
    icon: "\uD83C\uDFAD",
    desc: "Só em Sombra: +2⚔, +2❤ e Vampiro.",
    onlyClass: "ladina",
    atk: 2,
    hp: 2,
    keyword: "vampiro"
  },
  { id: "forca", name: "Bônus de Força", icon: "\uD83D\uDCAA", desc: "+3⚔.", atk: 3 },
  { id: "vigor", name: "Bônus de Vigor", icon: "❤️", desc: "+4❤.", hp: 4 },
  { id: "escudo", name: "Bônus de Escudo", icon: "\uD83D\uDEE1️", desc: "Dá Escudo.", keyword: "escudo" },
  { id: "rajada", name: "Bônus de Rajada", icon: "\uD83D\uDCA8", desc: "Dá Rajada.", keyword: "rajada" },
  { id: "vampiro", name: "Bônus de Vampiro", icon: "\uD83E\uDE78", desc: "Dá Vampiro.", keyword: "vampiro" },
  { id: "reviver", name: "Bônus de Reviver", icon: "♻️", desc: "Dá Reviver.", keyword: "reviver" },
  { id: "suspiro", name: "Bônus de Último Suspiro", icon: "\uD83D\uDCA5", desc: "Dá Último suspiro.", keyword: "ultimo_suspiro" }
];
var ITEM_BY_ID = Object.fromEntries(ITEMS.map((it) => [it.id, it]));
var BONUS_ITEMS = ["forca", "vigor", "escudo", "rajada", "vampiro", "reviver", "suspiro"];
function itemRewardFor(unitId, rand) {
  const def = UNIT_BY_ID[unitId];
  if (def && def.cls === "ladina")
    return "mascara";
  return BONUS_ITEMS[Math.floor(rand() * BONUS_ITEMS.length)];
}
function canEquip(itemId, unitId) {
  const it = ITEM_BY_ID[itemId];
  const def = UNIT_BY_ID[unitId];
  if (!it || !def)
    return false;
  if (!it.onlyClass)
    return true;
  return it.onlyClass === def.cls;
}
function makeFighter(inst) {
  const def = UNIT_BY_ID[inst.unitId];
  const s = statsFor(def, inst.stars);
  const keywords = [...def.keywords];
  let bonusAtk = 0;
  let bonusHp = 0;
  const items = [...inst.items ?? []];
  for (const id of items) {
    const it = ITEM_BY_ID[id];
    if (!it)
      continue;
    bonusAtk += it.atk ?? 0;
    bonusHp += it.hp ?? 0;
    if (it.keyword && !keywords.includes(it.keyword))
      keywords.push(it.keyword);
  }
  if (keywords.includes("furtivo") && keywords.includes("provocar")) {
    const fi = keywords.indexOf("furtivo");
    if (fi >= 0)
      keywords.splice(fi, 1);
  }
  return {
    uid: inst.uid,
    unitId: def.id,
    name: def.name,
    icon: def.icon,
    art: def.art,
    cls: def.cls,
    race: def.race,
    stars: inst.stars,
    atk: s.atk + bonusAtk + (inst.atkBuff ?? 0),
    hp: s.hp + bonusHp,
    maxHp: s.hp + bonusHp,
    keywords,
    hero: def.hero?.ability,
    cura: def.cura,
    invocar: def.invocar,
    aoJogar: def.aoJogar,
    startDamage: inst.startDamage ?? 0,
    escudo: keywords.includes("escudo"),
    revived: false,
    died: false,
    items
  };
}
function synergyBonusFor(team, inst) {
  const def = UNIT_BY_ID[inst.unitId];
  const out = { atk: 0, hp: 0, keywords: [] };
  if (!def)
    return out;
  for (const s of synergiesFor(team)) {
    if (s.tier < 0)
      continue;
    const match = s.kind === "classe" && def.cls === s.id || s.kind === "raca" && def.race === s.id;
    if (!match)
      continue;
    const t = s.tiers[s.tier];
    out.atk += t.atk ?? 0;
    out.hp += t.hp ?? 0;
    for (const k of t.grant ?? [])
      if (!out.keywords.includes(k))
        out.keywords.push(k);
  }
  return out;
}
function synergyBonusText(t) {
  const parts = [];
  if (t.atk)
    parts.push(`+${t.atk}⚔`);
  if (t.hp)
    parts.push(`+${t.hp}❤`);
  for (const k of t.grant ?? [])
    parts.push(KEYWORD_NAME[k]);
  if (t.shieldLowest)
    parts.push("Escudo na unidade de menor vida");
  return parts.join(" e ");
}
function applySynergies(fighters, team) {
  const syn = synergiesFor(team);
  const classActive = new Map;
  const raceActive = new Map;
  let hasShieldLowest = false;
  for (const s of syn) {
    if (s.tier < 0)
      continue;
    (s.kind === "classe" ? classActive : raceActive).set(s.id, s.tiers[s.tier]);
    if (s.tiers[s.tier].shieldLowest)
      hasShieldLowest = true;
  }
  for (const f of fighters) {
    const tiers = [
      f.cls ? classActive.get(f.cls) : undefined,
      f.race ? raceActive.get(f.race) : undefined
    ];
    for (const t of tiers) {
      if (!t)
        continue;
      if (t.atk)
        f.atk += t.atk;
      if (t.hp) {
        f.hp += t.hp;
        f.maxHp += t.hp;
      }
      for (const k of t.grant ?? []) {
        if (!f.keywords.includes(k))
          f.keywords.push(k);
      }
    }
    if (f.keywords.includes("furtivo") && f.keywords.includes("provocar")) {
      const fi = f.keywords.indexOf("furtivo");
      if (fi >= 0)
        f.keywords.splice(fi, 1);
    }
    f.escudo = f.keywords.includes("escudo");
  }
  if (hasShieldLowest) {
    let target = null;
    for (const f of fighters) {
      if (f.hp <= 0)
        continue;
      if (!target || f.hp < target.hp)
        target = f;
    }
    if (target) {
      if (!target.keywords.includes("escudo"))
        target.keywords.push("escudo");
      target.escudo = true;
    }
  }
}
function cloneAll(list) {
  return list.map((f) => ({ ...f }));
}
var MAX_FIELD_SIZE = 6;
function pickHealTarget(own) {
  let best = null;
  let bestMissing = 0;
  for (const f of own) {
    if (f.hp <= 0 || f.hp >= f.maxHp)
      continue;
    const missing = f.maxHp - f.hp;
    if (!best || missing > bestMissing) {
      best = f;
      bestMissing = missing;
    }
  }
  return best;
}
function simulate(teamA, teamB, seed, round, ctx) {
  const rand = rng(seed);
  const A = teamA.map(makeFighter);
  const B = teamB.map(makeFighter);
  A.forEach((f, i) => {
    f.uid = i + 1;
  });
  B.forEach((f, i) => {
    f.uid = A.length + i + 1;
  });
  applySynergies(A, teamA);
  applySynergies(B, teamB);
  const steps = [];
  const synergySteps = (side, team) => {
    const own = side === "a" ? A : B;
    for (const s of synergiesFor(team)) {
      if (s.tier < 0)
        continue;
      const t = s.tiers[s.tier];
      const bonus = synergyBonusText(t);
      if (!bonus)
        continue;
      const unit = own.find((f) => s.kind === "classe" ? f.cls === s.id : f.race === s.id);
      if (!unit)
        continue;
      steps.push({
        text: `Sinergia ${s.name} ${t.need} ativa: ${bonus}`,
        a: cloneAll(A),
        b: cloneAll(B),
        hit: { side, attacker: 0, target: 0, damage: 0, healed: 0, blocked: false, killed: false }
      });
    }
  };
  synergySteps("a", teamA);
  synergySteps("b", teamB);
  const veilPassives = (side, veilId) => {
    if (veilId !== "necromante")
      return;
    const own = side === "a" ? A : B;
    const eligible = own.filter((f) => f.hp > 0 && !TOKEN_IDS.has(f.unitId) && !f.keywords.includes("reviver") && !f.veilRevive);
    if (eligible.length === 0)
      return;
    const targets = eligible.length === 1 ? [eligible[0]] : [eligible[0], eligible[eligible.length - 1]];
    for (const t of targets) {
      t.keywords.push("reviver");
      t.veilRevive = true;
    }
    steps.push({
      text: `Necromante (Veil) concede Reviver de combate a ${targets.map((t) => t.name).join(" e ")}`,
      a: cloneAll(A),
      b: cloneAll(B),
      hit: { side, attacker: 0, target: targets[0].uid, damage: 0, healed: 0, blocked: false, killed: false }
    });
  };
  veilPassives("a", ctx?.veilA);
  veilPassives("b", ctx?.veilB);
  const alive = (arr) => arr.filter((f) => f.hp > 0);
  let turn;
  if (alive(A).length > alive(B).length)
    turn = "a";
  else if (alive(B).length > alive(A).length)
    turn = "b";
  else
    turn = rand() < 0.5 ? "a" : "b";
  const cursor = { a: 0, b: 0 };
  let attacks = 0;
  const MAX_ATTACKS = 60;
  const stateKey = () => `${A.map((f) => `${f.hp}:${f.escudo ? 1 : 0}:${f.revived ? 1 : 0}:${f.keywords.includes("furtivo") ? 1 : 0}`).join(",")}|${B.map((f) => `${f.hp}:${f.escudo ? 1 : 0}:${f.revived ? 1 : 0}:${f.keywords.includes("furtivo") ? 1 : 0}`).join(",")}`;
  const seen = new Map;
  let stalemate = false;
  const processDeaths = (texts) => {
    for (let guard = 0;guard < 60; guard++) {
      const all = [...A, ...B];
      const victim = all.find((f) => f.hp <= 0 && !f.died);
      if (!victim)
        break;
      if (victim.keywords.includes("reviver") && !victim.revived) {
        victim.revived = true;
        victim.hp = 1;
        texts.push(`${victim.name} revive com 1❤`);
        continue;
      }
      victim.died = true;
      victim.hp = 0;
      if (victim.keywords.includes("ultimo_suspiro")) {
        const foes = (A.includes(victim) ? B : A).filter((f) => f.hp > 0);
        if (foes.length > 0) {
          const t = foes[Math.floor(rand() * foes.length)];
          if (t.escudo) {
            t.escudo = false;
            texts.push(`${victim.name} (último suspiro) ataca ${t.name}, mas o Escudo bloqueia`);
          } else {
            t.hp -= victim.atk;
            texts.push(`${victim.name} (último suspiro) causa ${victim.atk}⚔ a ${t.name}${t.hp <= 0 ? "" : ` (${t.hp}❤)`}`);
          }
        }
      }
      if (victim.invocar && victim.invocar.trigger === "morte") {
        const own = A.includes(victim) ? A : B;
        const def = UNIT_BY_ID[victim.invocar.unitId];
        if (def && own.length < MAX_FIELD_SIZE) {
          const mult = 2 ** (victim.stars - 1);
          let maxUid = 0;
          for (const x of [...A, ...B])
            maxUid = Math.max(maxUid, x.uid);
          const nf = {
            uid: maxUid + 1,
            unitId: def.id,
            name: def.name,
            icon: def.icon,
            art: def.art,
            cls: victim.cls,
            race: victim.race,
            stars: victim.stars,
            atk: victim.invocar.atk * mult,
            hp: victim.invocar.hp * mult,
            maxHp: victim.invocar.hp * mult,
            keywords: [...def.keywords],
            hero: def.hero?.ability,
            cura: def.cura,
            invocar: def.invocar,
            aoJogar: def.aoJogar,
            startDamage: 0,
            escudo: def.keywords.includes("escudo"),
            revived: false,
            died: false,
            items: []
          };
          if (nf.keywords.includes("furtivo") && nf.keywords.includes("provocar")) {
            nf.keywords = nf.keywords.filter((k) => k !== "furtivo");
          }
          own.push(nf);
          texts.push(`${victim.name} invoca ${nf.name} ${nf.atk}⚔/${nf.maxHp}❤`);
        } else if (def) {
          texts.push(`${victim.name} não invoca ${def.name}: campo cheio`);
        }
      }
    }
  };
  const heroOpenings = (side) => {
    const own = side === "a" ? A : B;
    const foe = side === "a" ? B : A;
    for (const f of own) {
      if (f.hp <= 0 || !f.hero)
        continue;
      if (f.hero === "vento") {
        const cost = 1;
        if (f.hp <= cost)
          continue;
        f.hp -= cost;
        f.atk += 1;
        const targets = alive(foe);
        const extra = [];
        if (targets.length === 0) {
          steps.push({
            text: `${f.name} paga ${cost}❤ (Rajada de Vento) e ganha +1⚔`,
            a: cloneAll(A),
            b: cloneAll(B),
            hit: { side, attacker: f.uid, target: f.uid, damage: 0, healed: 0, blocked: false, killed: false }
          });
          continue;
        }
        const t = targets[Math.floor(rand() * targets.length)];
        let blocked = false;
        let damage = 2;
        if (t.escudo) {
          t.escudo = false;
          blocked = true;
          damage = 0;
        } else {
          t.hp -= 2;
        }
        const killed = t.hp <= 0;
        if (killed)
          processDeaths(extra);
        const parts = [`${f.name} paga ${cost}❤ (Rajada de Vento) e ganha +1⚔`];
        if (blocked)
          parts.push(`ataca ${t.name}, mas o Escudo bloqueia`);
        else {
          parts.push(`causa 2⚔ a ${t.name}`);
          if (killed)
            parts.push(`${t.name} caiu`);
          else
            parts.push(`agora ${t.hp}❤`);
        }
        parts.push(...extra);
        steps.push({
          text: parts.join(" · "),
          a: cloneAll(A),
          b: cloneAll(B),
          hit: { side, attacker: f.uid, target: t.uid, damage, healed: 0, blocked, killed }
        });
      } else if (f.hero === "forja") {
        const cost = 1;
        if (f.hp <= cost)
          continue;
        const canShield = alive(own).filter((x) => !x.escudo);
        if (canShield.length === 0)
          continue;
        f.hp -= cost;
        shuffle(canShield, rand);
        const targets = canShield.slice(0, 1);
        for (const t of targets)
          t.escudo = true;
        const names = targets.map((t) => t.name).join(" e ");
        steps.push({
          text: `${f.name} paga ${cost}❤ (Forja): concede Escudo a ${names}`,
          a: cloneAll(A),
          b: cloneAll(B),
          hit: { side, attacker: f.uid, target: targets[0].uid, damage: 0, healed: 0, blocked: false, killed: false }
        });
      } else if (f.hero === "sombra") {
        const canRevive = alive(own).filter((x) => !x.keywords.includes("reviver"));
        if (canRevive.length === 0)
          continue;
        const t = canRevive[Math.floor(rand() * canRevive.length)];
        t.keywords.push("reviver");
        steps.push({
          text: `${f.name} (Sombra) concede Reviver a ${t.name}`,
          a: cloneAll(A),
          b: cloneAll(B),
          hit: { side, attacker: f.uid, target: t.uid, damage: 0, healed: 0, blocked: false, killed: false }
        });
      }
    }
  };
  const mostWounded = (own) => pickHealTarget(own);
  const healAlly = (own, amount) => {
    const t = mostWounded(own);
    if (!t || amount <= 0)
      return { target: null, healed: 0 };
    const before = t.hp;
    t.hp = Math.min(t.maxHp, t.hp + amount);
    const healed = t.hp - before;
    return healed > 0 ? { target: t, healed } : { target: null, healed: 0 };
  };
  const curaOpenings = (side) => {
    const own = side === "a" ? A : B;
    for (const f of own) {
      if (f.hp <= 0 || !f.cura || !f.cura.inicio)
        continue;
      const { target, healed } = healAlly(own, f.cura.inicio);
      if (!target || healed <= 0) {
        steps.push({
          text: `${f.name} (Cura): nenhum aliado ferido, não cura`,
          a: cloneAll(A),
          b: cloneAll(B),
          hit: { side, attacker: f.uid, target: f.uid, damage: 0, healed: 0, blocked: false, killed: false }
        });
        continue;
      }
      const text = `${f.name} (Cura) cura ${healed}❤ em ${target.name} (${target.hp}❤)`;
      steps.push({
        text,
        a: cloneAll(A),
        b: cloneAll(B),
        hit: { side, attacker: f.uid, target: target.uid, damage: 0, healed, blocked: false, killed: false }
      });
    }
  };
  const faiscaOpenings = (side) => {
    const own = side === "a" ? A : B;
    const foe = side === "a" ? B : A;
    for (const f of own) {
      if (f.hp <= 0 || f.startDamage <= 0)
        continue;
      const foes = alive(foe);
      const dmg = f.startDamage;
      f.startDamage = 0;
      if (foes.length === 0)
        continue;
      const t = foes[Math.floor(rand() * foes.length)];
      let blocked = false;
      let dealt = dmg;
      if (t.escudo) {
        t.escudo = false;
        blocked = true;
        dealt = 0;
      } else {
        t.hp -= dmg;
      }
      const extra = [];
      const killed = t.hp <= 0;
      if (killed)
        processDeaths(extra);
      const parts = [`${f.name} (Ao jogar) causa ${dmg}⚔ a ${t.name}`];
      if (blocked)
        parts.push("mas o Escudo bloqueia");
      else if (killed)
        parts.push(`${t.name} caiu`);
      else
        parts.push(`agora ${t.hp}❤`);
      parts.push(...extra);
      steps.push({
        text: parts.join(" · "),
        a: cloneAll(A),
        b: cloneAll(B),
        hit: { side, attacker: f.uid, target: t.uid, damage: dealt, healed: 0, blocked, killed }
      });
    }
  };
  heroOpenings("a");
  heroOpenings("b");
  curaOpenings("a");
  curaOpenings("b");
  faiscaOpenings("a");
  faiscaOpenings("b");
  processDeaths([]);
  const startA = cloneAll(A);
  const startB = cloneAll(B);
  while (alive(A).length > 0 && alive(B).length > 0 && attacks < MAX_ATTACKS && !stalemate) {
    const own = turn === "a" ? A : B;
    const foe = turn === "a" ? B : A;
    let attacker = null;
    for (let k = 0;k < own.length; k++) {
      const idx = (cursor[turn] + k) % own.length;
      if (own[idx].hp > 0) {
        attacker = own[idx];
        cursor[turn] = (idx + 1) % own.length;
        break;
      }
    }
    if (!attacker)
      break;
    const hits = attacker.keywords.includes("rajada") ? 2 : 1;
    let lostFurtivo = false;
    if (attacker.keywords.includes("furtivo")) {
      attacker.keywords = attacker.keywords.filter((k) => k !== "furtivo");
      lostFurtivo = true;
    }
    for (let h = 0;h < hits && attacker.hp > 0 && alive(foe).length > 0; h++) {
      attacks++;
      const furtivoNote = lostFurtivo ? " · perde Furtivo" : "";
      lostFurtivo = false;
      const foeAlive = alive(foe);
      const visible = foeAlive.filter((f) => !f.keywords.includes("furtivo"));
      const targetable = visible.length > 0 ? visible : foeAlive;
      const taunts = targetable.filter((f) => f.keywords.includes("provocar"));
      const pool = taunts.length > 0 ? taunts : targetable;
      const poolNoSelf = pool.filter((f) => f.uid !== attacker.uid);
      const targetPool = poolNoSelf.length > 0 ? poolNoSelf : pool;
      const target = targetPool[Math.floor(rand() * targetPool.length)];
      let text;
      let hit;
      if (target.escudo) {
        target.escudo = false;
        const parts = [`${attacker.name} (${attacker.atk}⚔) ataca ${target.name}, mas o Escudo bloqueia o dano`];
        if (furtivoNote)
          parts.push("perde Furtivo");
        let healed = 0;
        if (attacker.cura?.ataque && attacker.hp > 0) {
          const ownSide = turn === "a" ? A : B;
          const { target: ct, healed: ch } = healAlly(ownSide, attacker.cura.ataque);
          if (ct && ch > 0) {
            healed = ch;
            parts.push(`${attacker.name} cura ${ch}❤ em ${ct.name} (${ct.hp}❤)`);
          } else {
            parts.push(`${attacker.name} (Cura): nenhum aliado ferido, não cura`);
          }
        }
        text = parts.join(" · ");
        hit = { side: turn, attacker: attacker.uid, target: target.uid, damage: 0, healed, blocked: true, killed: false };
      } else {
        const beforeHp = Math.max(0, target.hp);
        target.hp -= attacker.atk;
        const parts = [`${attacker.name} (${attacker.atk}⚔) ataca ${target.name} (${beforeHp}❤)`];
        if (furtivoNote)
          parts.push("perde Furtivo");
        let healed = 0;
        if (attacker.keywords.includes("vampiro")) {
          const before = attacker.hp;
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + attacker.atk);
          healed = attacker.hp - before;
          if (healed > 0)
            parts.push(`${attacker.name} cura ${healed}❤`);
        }
        if (attacker.cura?.ataque && attacker.hp > 0) {
          const ownSide = turn === "a" ? A : B;
          const { target: ct, healed: ch } = healAlly(ownSide, attacker.cura.ataque);
          if (ct && ch > 0) {
            healed += ch;
            parts.push(`${attacker.name} cura ${ch}❤ em ${ct.name} (${ct.hp}❤)`);
          } else {
            parts.push(`${attacker.name} (Cura): nenhum aliado ferido, não cura`);
          }
        }
        const extra = [];
        if (target.hp <= 0)
          processDeaths(extra);
        const dead = target.hp <= 0;
        parts.push(...extra);
        if (dead)
          parts.push(`${target.name} caiu`);
        else
          parts.push(`agora ${target.hp}❤`);
        text = parts.join(" · ");
        hit = { side: turn, attacker: attacker.uid, target: target.uid, damage: attacker.atk, healed, blocked: false, killed: dead };
      }
      steps.push({ text, a: cloneAll(A), b: cloneAll(B), hit });
      if (alive(A).length === 0 || alive(B).length === 0)
        break;
      if (!hit.killed) {
        const key = stateKey();
        const count = (seen.get(key) ?? 0) + 1;
        seen.set(key, count);
        if (count >= 3) {
          stalemate = true;
          break;
        }
      }
    }
    turn = turn === "a" ? "b" : "a";
  }
  const aAlive = alive(A);
  const bAlive = alive(B);
  let winner;
  if (aAlive.length === 0 && bAlive.length === 0)
    winner = "draw";
  else if (aAlive.length === 0)
    winner = "b";
  else if (bAlive.length === 0)
    winner = "a";
  else {
    const ha = aAlive.reduce((s, f) => s + f.hp, 0);
    const hb = bAlive.reduce((s, f) => s + f.hp, 0);
    winner = ha === hb ? "draw" : ha > hb ? "a" : "b";
  }
  const survivors = winner === "a" ? aAlive : winner === "b" ? bAlive : [];
  const starSum = survivors.reduce((s, f) => s + f.stars, 0);
  const damage = winner === "draw" ? 0 : starSum + Math.floor(round / 2);
  return {
    winner,
    damage,
    steps,
    startA,
    startB,
    endA: cloneAll(A),
    endB: cloneAll(B)
  };
}

// src/art.ts
var UNIT_ART = {
  escudeiro: "escudeiro.jpg",
  musgo: "musgo.jpg",
  curandeira: "curandeira.jpg",
  urso: "urso.jpg",
  ursozinho: "ursozinho.jpg"
};
var NAV_ICONS = {
  home: { file: "home.png", emoji: "\uD83C\uDFE0" },
  luta: { file: "luta.png", emoji: "⚔" },
  loja: { file: "loja.png", emoji: "\uD83D\uDECD️" },
  ouro: { file: "ouro.png", emoji: "\uD83E\uDE99" },
  booster: { file: "booster.png", emoji: "\uD83C\uDF81" },
  colecao: { file: "colecao.png", emoji: "\uD83C\uDCCF" },
  trofeu: { file: "trofeu.png", emoji: "\uD83C\uDFC6" },
  congelar: { file: "congelar.png", emoji: "\uD83E\uDDCA" },
  reroll: { file: "reroll.png", emoji: "\uD83D\uDD04" },
  portal: { file: "portal.png", emoji: "\uD83C\uDF00" },
  escudo: { file: "escudo.png", emoji: "\uD83D\uDEE1️" },
  vida: { file: "vida.png", emoji: "❤️" }
};
var AVATAR_ART_IDS = [
  "bruxa",
  "cyberpunk",
  "escudeiro",
  "gargula",
  "ladina",
  "lobo",
  "necromante",
  "oraculo",
  "pirata",
  "raposa",
  "steampunk",
  "urso-geada"
];
var AVATAR_ART_PREFIX = "art:";
function avatarArtFile(avatar) {
  if (!avatar || !avatar.startsWith(AVATAR_ART_PREFIX))
    return null;
  const id = avatar.slice(AVATAR_ART_PREFIX.length);
  return AVATAR_ART_IDS.includes(id) ? `${id}.png` : null;
}
function avatarArtValue(id) {
  return `${AVATAR_ART_PREFIX}${id}`;
}

// src/game.ts
function fightNeedsItemReminder(m) {
  return m.items.length > 0;
}
function playNeedsConfirm(hasSavedRun) {
  return hasSavedRun;
}
var START_HEARTS = 25;
var FIELD_SIZE = 6;
var HAND_SIZE = 7;
var SHOP_SIZE = 5;
var SELL_GOLD = 1;
var REFRESH_COST = 1;
var SHOP_CARD_COST = 3;
var UPGRADE_BASE_COST = { 2: 4, 3: 6, 4: 8, 5: 10 };
var PORTAL_ID = "portal";
var PORTAL_DISCARD_GOLD = 1;
var BOT_GOLD_CAP = 9;
var BOT_GOLD_CAP_FROM_ROUND = 10;
var UNIT_ITEMS_CAP = 4;
var ITEM_TRAY_CAP = 20;
function sellGoldFor(stars) {
  return stars >= 3 ? 9 : stars === 2 ? 3 : SELL_GOLD;
}
function goldForRound(round) {
  if (round <= 1)
    return 3;
  return Math.min(10, 2 + round);
}
function refreshCostFor(_round) {
  return REFRESH_COST;
}
function maxRefreshesFor(_round) {
  return Infinity;
}
function upgradeCostFor(level, discount) {
  if (level >= 5)
    return Infinity;
  const base = UPGRADE_BASE_COST[level + 1] ?? 0;
  return Math.max(0, base - Math.max(0, discount));
}
function legacyShopLevel(round) {
  if (round <= 1)
    return 1;
  if (round <= 3)
    return 2;
  if (round <= 5)
    return 3;
  if (round <= 7)
    return 4;
  return 5;
}
var SHOP_WEIGHTS = {
  1: [1],
  2: [0.75, 0.25],
  3: [0.55, 0.3, 0.15],
  4: [0.4, 0.31, 0.18, 0.11],
  5: [0.28, 0.32, 0.21, 0.12, 0.07]
};

class Match {
  round = 0;
  gold = 0;
  shop = [];
  hand = [];
  items = [];
  players;
  human;
  nextUid = 1;
  seed;
  rand;
  finished = false;
  placement = 0;
  rules;
  deck;
  refreshesThisRound = 0;
  shopLvl = 1;
  upgradeDiscount = 0;
  upgradedThisRound = false;
  frozen = Array.from({ length: SHOP_SIZE }, () => false);
  playedThisRound = new Set;
  levelDraft = null;
  pendingPortals = [];
  portalOffer = null;
  portalChoices = new Map;
  lastMergeBlockedReason = "";
  get portalPending() {
    return this.pendingPortals.length;
  }
  constructor(seed = (Date.now() ^ Math.floor(Math.random() * 4294967295)) >>> 0, deck = null, rules = null) {
    this.seed = seed >>> 0;
    this.rand = rng(this.seed);
    this.rules = rules ?? makeRules(this.seed);
    this.deck = deck ? [...deck] : null;
    this.human = {
      id: "voce",
      name: "Você",
      human: true,
      hearts: START_HEARTS,
      alive: true,
      placement: 0,
      field: []
    };
    this.players = [this.human];
    const names = ["Nina", "Téo", "Kaio", "Lia", "Rui", "Bia", "Davi"];
    for (let i = 0;i < names.length; i++) {
      this.players.push({
        id: "bot" + i,
        name: `${names[i]} (robô)`,
        human: false,
        hearts: START_HEARTS,
        alive: true,
        placement: 0,
        field: [],
        favClass: CLASSES[Math.floor(this.rand() * CLASSES.length)].id,
        botLevel: 1,
        botDiscount: 0
      });
    }
  }
  goldForRound(round) {
    return goldForRound(round);
  }
  refreshCost() {
    return refreshCostFor(this.round);
  }
  canRefresh() {
    return this.gold >= this.refreshCost();
  }
  maxRefreshes() {
    return maxRefreshesFor(this.round);
  }
  upgradeCost() {
    return upgradeCostFor(this.shopLvl, this.upgradeDiscount);
  }
  canUpgrade() {
    return this.shopLvl < 5 && this.gold >= this.upgradeCost();
  }
  upgradeShop() {
    if (this.shopLvl >= 5 || this.gold < this.upgradeCost())
      return false;
    const cost = this.upgradeCost();
    this.gold -= cost;
    this.shopLvl++;
    this.upgradeDiscount = 0;
    this.upgradedThisRound = true;
    if (!this.levelDraft) {
      const pool = ITEMS.filter((it) => it.id !== "mascara" || this.rules.classes.includes("ladina")).map((it) => it.id);
      shuffle(pool, this.rand);
      this.levelDraft = pool.slice(0, 3);
    }
    return true;
  }
  toggleFreeze(index) {
    if (index < 0 || index >= SHOP_SIZE)
      return false;
    this.frozen[index] = !this.frozen[index];
    return this.frozen[index];
  }
  chooseLevelItem(itemId) {
    if (!this.levelDraft)
      return false;
    const idx = this.levelDraft.indexOf(itemId);
    if (idx < 0)
      return false;
    this.items.push(itemId);
    this.levelDraft = null;
    return true;
  }
  shopLevel() {
    return this.shopLvl;
  }
  allowedCosts(_round) {
    const max = this.shopLvl;
    return Array.from({ length: max }, (_, i) => i + 1);
  }
  shopPool() {
    const avail = unitsForRules(this.rules);
    let base = avail;
    if (this.deck) {
      const inDeck = new Set(this.deck);
      const fromDeck = avail.filter((u) => inDeck.has(u.id));
      if (fromDeck.length > 0)
        base = fromDeck;
    }
    const lvl = this.shopLvl;
    const heroes = UNITS.filter((u) => !!u.hero && u.cost <= lvl);
    const ids = new Set(base.map((u) => u.id));
    return [...base, ...heroes.filter((h) => !ids.has(h.id))];
  }
  rollShop() {
    const weights = SHOP_WEIGHTS[this.shopLvl] ?? [1];
    const pool = this.shopPool();
    const out = [];
    for (let n = 0;n < SHOP_SIZE; n++) {
      let roll = this.rand();
      let cost = weights.length;
      for (let k = 0;k < weights.length; k++) {
        if (roll < weights[k]) {
          cost = k + 1;
          break;
        }
        roll -= weights[k];
      }
      let candidates = pool.filter((u) => u.cost === cost);
      for (let c = cost - 1;c >= 1 && candidates.length === 0; c--) {
        candidates = pool.filter((u) => u.cost === c);
      }
      if (candidates.length === 0)
        candidates = pool;
      out.push(candidates[Math.floor(this.rand() * candidates.length)].id);
    }
    return out;
  }
  startRound() {
    if (this.round > 0 && !this.upgradedThisRound)
      this.upgradeDiscount = Math.min(99, this.upgradeDiscount + 1);
    this.upgradedThisRound = false;
    const oldShop = this.shop;
    const oldFrozen = this.frozen;
    this.round++;
    this.gold = this.goldForRound(this.round);
    this.refreshesThisRound = 0;
    this.playedThisRound.clear();
    const rolled = this.rollShop();
    this.shop = rolled.map((id, i) => oldFrozen[i] ? oldShop[i] ?? null : id);
    this.frozen = Array.from({ length: SHOP_SIZE }, () => false);
    this.portalOffer = null;
    this.flushPortals();
    for (const p of this.players) {
      if (!p.human && p.alive) {
        const econ = { level: p.botLevel ?? 1, discount: p.botDiscount ?? 0 };
        p.field = this.botTeam(p.favClass, p.field, econ);
        p.botLevel = econ.level;
        p.botDiscount = econ.discount;
      }
    }
  }
  refresh() {
    if (!this.canRefresh())
      return false;
    const cost = this.refreshCost();
    this.gold -= cost;
    this.refreshesThisRound++;
    this.shop = this.rollShop();
    this.frozen = Array.from({ length: SHOP_SIZE }, () => false);
    return true;
  }
  copiesOf(unitId, stars) {
    return [...this.human.field, ...this.hand].filter((u) => u.unitId === unitId && u.stars === stars).length;
  }
  wouldFuseOnBuy(unitId) {
    const copies1 = this.copiesOf(unitId, 1) + 1;
    if (copies1 >= 3)
      return true;
    return this.copiesOf(unitId, 2) + Math.floor(copies1 / 3) >= 3;
  }
  canFitMergeItemsOnBuy(unitId) {
    const copies = [...this.human.field, ...this.hand].filter((u) => u.unitId === unitId && u.stars < 3);
    const carried = copies.reduce((n, u) => n + (u.items?.length ?? 0), 0);
    const c1 = copies.filter((u) => u.stars === 1).length + 1;
    const c2 = copies.filter((u) => u.stars === 2).length + Math.floor(c1 / 3);
    return this.items.length + carried + Math.floor(c2 / 3) <= ITEM_TRAY_CAP;
  }
  buyBlockerReason(index) {
    const id = this.shop[index];
    if (!id)
      return "Slot vazio.";
    if (this.gold < SHOP_CARD_COST)
      return `Ouro insuficiente: cada carta custa ${SHOP_CARD_COST} de ouro`;
    if (this.hand.length < HAND_SIZE)
      return null;
    if (!this.wouldFuseOnBuy(id))
      return "Mão cheia - venda ou posicione uma carta";
    if (!this.canFitMergeItemsOnBuy(id)) {
      return `Bandeja de itens cheia (${this.items.length}/${ITEM_TRAY_CAP}): equipe itens da bandeja para liberar espaço antes da fusão.`;
    }
    return null;
  }
  canBuy(index) {
    return this.buyBlockerReason(index) === null;
  }
  buy(index) {
    if (!this.canBuy(index))
      return false;
    const id = this.shop[index];
    this.gold -= SHOP_CARD_COST;
    this.shop[index] = null;
    this.hand.push({ uid: this.nextUid++, unitId: id, stars: 1 });
    this.mergeHuman();
    return true;
  }
  flushPortals() {
    while (this.pendingPortals.length > 0 && this.hand.length < HAND_SIZE) {
      const p = this.pendingPortals.shift();
      if (!Number.isFinite(p.uid) || p.uid <= 0)
        p.uid = this.nextUid++;
      this.hand.push({ uid: p.uid, unitId: PORTAL_ID, stars: 1 });
      if (p.choices.length > 0)
        this.portalChoices.set(p.uid, [...p.choices]);
    }
  }
  grantPortal() {
    const uid = this.nextUid++;
    const choices = this.rollPortalChoices();
    if (this.hand.length < HAND_SIZE) {
      this.hand.push({ uid, unitId: PORTAL_ID, stars: 1 });
      if (choices.length > 0)
        this.portalChoices.set(uid, choices);
    } else {
      this.pendingPortals.push({ uid, choices });
    }
  }
  mergeHuman() {
    this.lastMergeBlockedReason = "";
    let changed = true;
    while (changed) {
      changed = false;
      const entries = [
        ...this.human.field.map((inst, idx) => ({ inst, where: "field", idx })),
        ...this.hand.map((inst, idx) => ({ inst, where: "hand", idx }))
      ];
      const groups = new Map;
      for (const e of entries) {
        if (e.inst.stars >= 3)
          continue;
        if (e.inst.unitId === PORTAL_ID)
          continue;
        if (TOKEN_IDS.has(e.inst.unitId))
          continue;
        const key = `${e.inst.unitId}:${e.inst.stars}`;
        const list = groups.get(key) ?? [];
        list.push(e);
        groups.set(key, list);
      }
      for (const list of groups.values()) {
        if (list.length < 3)
          continue;
        const sorted = [...list].sort((a, b) => a.where === b.where ? a.idx - b.idx : a.where === "field" ? -1 : 1);
        const keep = sorted[0];
        const remove = sorted.slice(1, 3);
        const newStars = keep.inst.stars + 1;
        const returned = [];
        for (const r of remove) {
          if (r.inst.items && r.inst.items.length > 0)
            returned.push(...r.inst.items);
        }
        const rewardCount = newStars === 3 ? 1 : 0;
        if (this.items.length + returned.length + rewardCount > ITEM_TRAY_CAP) {
          const need = returned.length + rewardCount;
          this.lastMergeBlockedReason = `Bandeja de itens cheia (${this.items.length}/${ITEM_TRAY_CAP}): a fusão precisa de ${need} ${need === 1 ? "espaço" : "espaços"} para devolver itens. Equipe itens da bandeja para liberar espaço.`;
          continue;
        }
        const rmField = new Set(remove.filter((r) => r.where === "field").map((r) => r.idx));
        const rmHand = new Set(remove.filter((r) => r.where === "hand").map((r) => r.idx));
        this.human.field = this.human.field.filter((_, i) => !rmField.has(i));
        this.hand = this.hand.filter((_, i) => !rmHand.has(i));
        for (const r of remove) {
          if (r.inst.items && r.inst.items.length > 0) {
            this.items.push(...r.inst.items);
            r.inst.items = [];
          }
        }
        keep.inst.stars = newStars;
        if (newStars === 2)
          this.grantPortal();
        else
          this.items.push(itemRewardFor(keep.inst.unitId, this.rand));
        changed = true;
        break;
      }
    }
    this.flushPortals();
  }
  discardPortal(handIndex) {
    const inst = this.hand[handIndex];
    if (!inst || inst.unitId !== PORTAL_ID)
      return false;
    if (this.portalOffer)
      return false;
    this.hand.splice(handIndex, 1);
    this.portalChoices.delete(inst.uid);
    this.gold += PORTAL_DISCARD_GOLD;
    this.flushPortals();
    return true;
  }
  sellBlockerReason(where, index) {
    const arr = where === "hand" ? this.hand : this.human.field;
    const inst = arr[index];
    if (!inst)
      return "Unidade não encontrada.";
    if (inst.unitId === PORTAL_ID)
      return "Portal não pode ser vendido.";
    if (TOKEN_IDS.has(inst.unitId))
      return "Fichas invocadas não podem ser vendidas.";
    const carried = inst.items?.length ?? 0;
    if (carried > 0 && this.items.length + carried > ITEM_TRAY_CAP) {
      const free = Math.max(0, ITEM_TRAY_CAP - this.items.length);
      return `A bandeja de itens está quase cheia (${this.items.length}/${ITEM_TRAY_CAP}): esta unidade carrega ${carried} ${carried === 1 ? "item" : "itens"} e só cabem ${free}. Equipe itens da bandeja antes de vender.`;
    }
    return null;
  }
  sell(where, index) {
    if (this.sellBlockerReason(where, index) !== null)
      return false;
    const arr = where === "hand" ? this.hand : this.human.field;
    const inst = arr[index];
    const carried = inst.items ? [...inst.items] : [];
    arr.splice(index, 1);
    this.gold += sellGoldFor(inst.stars);
    if (carried.length > 0) {
      inst.items = [];
      this.items.push(...carried);
    }
    this.flushPortals();
    return true;
  }
  openPortal(handIndex) {
    if (this.portalOffer)
      return false;
    const inst = this.hand[handIndex];
    if (!inst || inst.unitId !== PORTAL_ID)
      return false;
    for (const uid of [...this.portalChoices.keys()]) {
      if (!this.hand.some((u) => u.uid === uid && u.unitId === PORTAL_ID))
        this.portalChoices.delete(uid);
    }
    let choices = this.portalChoices.get(inst.uid);
    if (!choices || choices.length === 0) {
      choices = this.rollPortalChoices();
      if (choices.length === 0)
        return false;
      this.portalChoices.set(inst.uid, [...choices]);
    } else {
      const reordered = [...choices];
      shuffle(reordered, this.rand);
      if (reordered.join(",") === choices.join(","))
        reordered.push(reordered.shift());
      choices = reordered;
    }
    this.portalOffer = { uid: inst.uid, choices: [...choices] };
    return true;
  }
  rollPortalChoices() {
    const level = this.shopLvl;
    const weights = SHOP_WEIGHTS[level] ?? [1];
    const pool = this.shopPool().filter((u) => u.cost <= level);
    const choices = [];
    for (let n = 0;n < 3; n++) {
      let avail = pool.filter((u) => !choices.includes(u.id));
      if (avail.length === 0)
        avail = pool;
      if (avail.length === 0)
        break;
      let roll = this.rand();
      let cost = weights.length;
      for (let k = 0;k < weights.length; k++) {
        if (roll < weights[k]) {
          cost = k + 1;
          break;
        }
        roll -= weights[k];
      }
      let cands = avail.filter((u) => u.cost === cost);
      for (let c = cost - 1;c >= 1 && cands.length === 0; c--) {
        cands = avail.filter((u) => u.cost === c);
      }
      if (cands.length === 0)
        cands = avail;
      choices.push(cands[Math.floor(this.rand() * cands.length)].id);
    }
    return choices;
  }
  choosePortal(cardId) {
    if (!this.portalOffer || !this.portalOffer.choices.includes(cardId) || !UNIT_BY_ID[cardId])
      return false;
    const uid = this.portalOffer.uid;
    const idx = this.hand.findIndex((u) => u.uid === uid && u.unitId === PORTAL_ID);
    if (idx < 0) {
      this.portalOffer = null;
      return false;
    }
    this.portalOffer = null;
    this.portalChoices.delete(uid);
    this.hand.splice(idx, 1);
    this.hand.push({ uid: this.nextUid++, unitId: cardId, stars: 1 });
    this.mergeHuman();
    return true;
  }
  cancelPortal() {
    this.portalOffer = null;
  }
  moveHandToField(handIdx, slot) {
    const inst = this.hand[handIdx];
    if (!inst || inst.unitId === PORTAL_ID)
      return false;
    if (this.human.field.length >= FIELD_SIZE) {
      const other = this.human.field[slot];
      if (!other)
        return false;
      this.human.field[slot] = inst;
      this.hand[handIdx] = other;
      this.triggerOnPlay(inst);
      return true;
    }
    this.hand.splice(handIdx, 1);
    const at = Math.max(0, Math.min(slot, this.human.field.length));
    this.human.field.splice(at, 0, inst);
    this.flushPortals();
    this.triggerOnPlay(inst);
    return true;
  }
  lowestHpAlly() {
    let best = null;
    let bestHp = Infinity;
    for (const u of this.human.field) {
      const f = makeFighter(u);
      if (f.hp < bestHp) {
        bestHp = f.hp;
        best = u;
      }
    }
    return best;
  }
  triggerOnPlay(inst) {
    if (this.playedThisRound.has(inst.uid))
      return;
    const def = UNIT_BY_ID[inst.unitId];
    if (!def)
      return;
    const invocaJogando = !!def.invocar && def.invocar.trigger === "jogar";
    if (!def.aoJogar && !invocaJogando)
      return;
    this.playedThisRound.add(inst.uid);
    if (def.aoJogar === "gatuno") {
      inst.atkBuff = (inst.atkBuff ?? 0) + 1;
    } else if (def.aoJogar === "escudeiro") {
      const ally = this.lowestHpAlly();
      if (ally) {
        const items = ally.items ?? [];
        if (!items.includes("escudo"))
          ally.items = [...items, "escudo"];
      }
    } else if (def.aoJogar === "faisca") {
      inst.startDamage = 1;
    }
    if (invocaJogando && def.invocar) {
      if (this.human.field.length < FIELD_SIZE) {
        this.human.field.push({ uid: this.nextUid++, unitId: def.invocar.unitId, stars: inst.stars });
      }
    }
  }
  moveFieldToSlot(from, slot) {
    const inst = this.human.field[from];
    if (!inst)
      return false;
    this.human.field.splice(from, 1);
    const at = Math.max(0, Math.min(slot, this.human.field.length));
    this.human.field.splice(at, 0, inst);
    return true;
  }
  moveFieldToHand(from) {
    if (this.hand.length >= HAND_SIZE)
      return false;
    const inst = this.human.field[from];
    if (!inst || TOKEN_IDS.has(inst.unitId))
      return false;
    this.human.field.splice(from, 1);
    this.hand.push(inst);
    return true;
  }
  equipBlockerReason(itemIdx, fieldIdx) {
    const itemId = this.items[itemIdx];
    const inst = this.human.field[fieldIdx];
    if (!itemId)
      return "Esse item não está mais na bandeja.";
    if (!inst)
      return "Escolha uma unidade do campo para equipar.";
    const it = ITEM_BY_ID[itemId];
    const def = UNIT_BY_ID[inst.unitId];
    if (!it || !def)
      return "Item ou unidade inválidos.";
    if (!canEquip(itemId, inst.unitId)) {
      return `${it.name} só funciona em unidades ${CLASS_BY_ID[it.onlyClass].name}.`;
    }
    if ((inst.items ?? []).includes(itemId)) {
      return `${def.name} já usa ${it.name}. Cada unidade aceita um item de cada tipo.`;
    }
    if ((inst.items ?? []).length >= UNIT_ITEMS_CAP) {
      return `${def.name} já tem ${UNIT_ITEMS_CAP} itens. Desequipe um item para equipar outro.`;
    }
    return null;
  }
  equipItem(itemIdx, fieldIdx) {
    if (this.equipBlockerReason(itemIdx, fieldIdx) !== null)
      return false;
    const itemId = this.items[itemIdx];
    const inst = this.human.field[fieldIdx];
    inst.items = [...inst.items ?? [], itemId];
    this.items.splice(itemIdx, 1);
    return true;
  }
  unequipBlockerReason(fieldIdx, itemIdx) {
    const inst = this.human.field[fieldIdx];
    if (!inst)
      return "Unidade não encontrada no campo.";
    const itemId = (inst.items ?? [])[itemIdx];
    if (!itemId || !ITEM_BY_ID[itemId])
      return "Item não encontrado na unidade.";
    if (this.items.length >= ITEM_TRAY_CAP) {
      return `A bandeja de itens está cheia (${this.items.length}/${ITEM_TRAY_CAP}). Equipe um item da bandeja antes de desequipar.`;
    }
    return null;
  }
  unequipItem(fieldIdx, itemIdx) {
    if (this.unequipBlockerReason(fieldIdx, itemIdx) !== null)
      return false;
    const inst = this.human.field[fieldIdx];
    const itemId = inst.items[itemIdx];
    const rest = inst.items.filter((_, k) => k !== itemIdx);
    if (rest.length > 0)
      inst.items = rest;
    else
      delete inst.items;
    this.items.push(itemId);
    return true;
  }
  autoEquipPlan() {
    const plan = [];
    const tray = [...this.items];
    const field = this.human.field.map((u) => ({ ...u, items: [...u.items ?? []] }));
    let guard = 0;
    while (tray.length > 0 && guard++ < 40) {
      let done = false;
      for (let ii = 0;ii < tray.length && !done; ii++) {
        const itemId = tray[ii];
        for (let fi = 0;fi < field.length; fi++) {
          const inst = field[fi];
          const def = UNIT_BY_ID[inst.unitId];
          if (!def || !canEquip(itemId, inst.unitId))
            continue;
          const items = inst.items ?? [];
          if (items.includes(itemId) || items.length >= UNIT_ITEMS_CAP)
            continue;
          inst.items = [...items, itemId];
          tray.splice(ii, 1);
          plan.push({ itemId, fieldIdx: fi });
          done = true;
          break;
        }
      }
      if (!done)
        break;
    }
    return plan;
  }
  autoEquipItems() {
    let equipped = 0;
    for (const step of this.autoEquipPlan()) {
      const ii = this.items.indexOf(step.itemId);
      if (ii >= 0 && this.equipItem(ii, step.fieldIdx))
        equipped++;
    }
    return equipped;
  }
  botTeam(fav, base = [], econ = { level: 1, discount: 0 }) {
    return botTeamFor(this.round, fav, base, this.rand, () => this.nextUid++, this.rules, null, econ);
  }
  applyDamage(p, dmg) {
    if (dmg <= 0)
      return;
    p.hearts = Math.max(0, p.hearts - dmg);
    if (p.hearts <= 0)
      p.alive = false;
  }
  resolveRound() {
    const alive = this.players.filter((p) => p.alive);
    const order = [...alive];
    shuffle(order, this.rand);
    const pairs = [];
    let i = 0;
    for (;i + 1 < order.length; i += 2) {
      pairs.push({ a: order[i], b: order[i + 1], ghost: false });
    }
    if (i < order.length) {
      const solo = order[i];
      const others = alive.filter((p) => p !== solo);
      const ghostOf = others.length > 0 ? others[Math.floor(this.rand() * others.length)] : solo;
      pairs.push({ a: solo, b: ghostOf, ghost: true });
    }
    for (const pr of pairs) {
      if (pr.b === this.human && !pr.ghost) {
        const t = pr.a;
        pr.a = pr.b;
        pr.b = t;
      }
    }
    const notes = [];
    let humanOut = null;
    const beforeAlive = new Set(alive);
    for (const pr of pairs) {
      const battleSeed = Math.floor(this.rand() * 4294967295) >>> 0;
      const res = simulate(pr.a.field, pr.b.field, battleSeed, this.round);
      if (pr.a === this.human) {
        for (const u of this.human.field)
          if (u.startDamage)
            u.startDamage = 0;
      }
      if (pr.a === this.human) {
        const label = pr.ghost ? `${pr.b.name} (cópia)` : pr.b.name;
        humanOut = {
          opponent: label,
          result: res,
          damageTaken: res.winner === "b" ? res.damage : 0
        };
      }
      if (pr.ghost) {
        if (res.winner === "b")
          this.applyDamage(pr.a, res.damage);
        if (pr.a !== this.human && res.winner === "b") {
          notes.push(`R${this.round} · ${pr.a.name} perdeu para a cópia de ${pr.b.name} (-${res.damage} ❤)`);
        } else if (pr.a !== this.human && res.winner === "a") {
          notes.push(`R${this.round} · ${pr.a.name} venceu a cópia de ${pr.b.name}`);
        }
      } else {
        const loser = res.winner === "a" ? pr.b : res.winner === "b" ? pr.a : null;
        if (loser)
          this.applyDamage(loser, res.damage);
        if (pr.a !== this.human && pr.b !== this.human) {
          if (loser) {
            const winnerName = res.winner === "a" ? pr.a.name : pr.b.name;
            notes.push(`R${this.round} · ${winnerName} venceu ${loser.name} (-${res.damage} ❤)`);
          } else {
            notes.push(`R${this.round} · ${pr.a.name} e ${pr.b.name} empataram`);
          }
        }
      }
    }
    const aliveAfter = this.players.filter((p) => p.alive);
    const eliminated = [...beforeAlive].filter((p) => !p.alive);
    const place = aliveAfter.length + 1;
    for (const p of eliminated) {
      p.placement = place;
      notes.push(`R${this.round} · ${p.name} ficou sem corações e saiu (#${place})`);
    }
    if (!this.human.alive) {
      this.placement = place;
      this.finished = true;
    } else if (aliveAfter.length === 1) {
      this.placement = 1;
      this.finished = true;
    }
    return {
      human: humanOut,
      notes,
      eliminated: eliminated.map((p) => p.name),
      finished: this.finished,
      placement: this.placement
    };
  }
}
function unitPower(inst) {
  const def = UNIT_BY_ID[inst.unitId];
  const s = statsFor(def, inst.stars);
  const kw = def.keywords.reduce((n, k) => n + (k === "provocar" ? 1 : 2), 0);
  return s.atk + s.hp + kw + inst.stars;
}
function botDeckFor(rules, fav, rand) {
  const avail = unitsForRules(rules);
  const deck = [];
  const want = [[1, 3], [2, 3], [3, 2], [4, 1], [5, 1]];
  for (const [cost, n] of want) {
    const pool = avail.filter((u) => u.cost === cost);
    if (pool.length === 0)
      continue;
    const favPool = fav ? pool.filter((u) => u.cls === fav) : [];
    for (let i = 0;i < n; i++) {
      const src = favPool.length > 0 && rand() < 0.5 ? favPool : pool;
      deck.push(src[Math.floor(rand() * src.length)].id);
    }
  }
  return deck;
}
function botTeamFor(round, fav, base, rand, nextUid, rules, deck, econ) {
  let level = Math.max(1, Math.min(5, econ?.level ?? 1));
  let discount = Math.max(0, econ?.discount ?? 0);
  let budget = round >= BOT_GOLD_CAP_FROM_ROUND ? BOT_GOLD_CAP : goldForRound(round);
  let upgraded = false;
  if (level < 5) {
    const cost = upgradeCostFor(level, discount);
    const left = budget - cost;
    const want = left >= SHOP_CARD_COST && (cost <= 2 || left >= SHOP_CARD_COST * 2 || rand() < 0.5);
    if (want) {
      budget -= cost;
      level++;
      discount = 0;
      upgraded = true;
    } else {
      discount = Math.min(99, discount + 1);
    }
  } else {
    discount = 0;
  }
  const allowed = rules ? unitsForRules(rules) : UNITS;
  const deckSet = deck && deck.length > 0 ? new Set(deck) : null;
  const fromDeck = deckSet ? allowed.filter((u) => deckSet.has(u.id)) : allowed;
  const poolAll = (fromDeck.length > 0 ? fromDeck : allowed).filter((u) => u.cost <= level);
  let team = [...base].sort((a, b) => unitPower(b) - unitPower(a)).slice(0, 4);
  let guard = 0;
  let buys = 0;
  while (budget >= SHOP_CARD_COST && guard++ < 40 && buys < 8 && poolAll.length > 0) {
    const dupPool = poolAll.filter((u) => team.some((t) => t.unitId === u.id && t.stars < 3));
    const favPool = fav ? poolAll.filter((u) => u.cls === fav) : [];
    const roll = rand();
    let pool = poolAll;
    if (dupPool.length > 0 && roll < 0.35)
      pool = dupPool;
    else if (favPool.length > 0 && roll < 0.75)
      pool = favPool;
    const topCost = Math.max(...pool.map((u) => u.cost));
    const preferStrong = rand() < 0.65;
    const tier = preferStrong ? pool.filter((u) => u.cost === topCost) : pool;
    const pick = tier[Math.floor(rand() * tier.length)];
    team.push({ uid: nextUid(), unitId: pick.id, stars: 1 });
    team = mergeTeam(team);
    budget -= SHOP_CARD_COST;
    buys++;
  }
  while (team.length > FIELD_SIZE) {
    let wi = 0;
    for (let k = 1;k < team.length; k++) {
      if (unitPower(team[k]) < unitPower(team[wi]))
        wi = k;
    }
    team.splice(wi, 1);
  }
  if (econ) {
    econ.level = level;
    econ.discount = discount;
  }
  return team;
}

// src/account.ts
var DEFAULT_MMR = 1000;
var MIN_MMR = 100;
function normalizeMmr(v) {
  if (v === null || v === undefined || v === "")
    return DEFAULT_MMR;
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n))
    return DEFAULT_MMR;
  return Math.max(MIN_MMR, n);
}
var AVATARS = [
  "\uD83E\uDD8A",
  "\uD83D\uDC3A",
  "\uD83E\uDD89",
  "\uD83D\uDC3B",
  "\uD83D\uDC2F",
  "\uD83E\uDD81",
  "\uD83D\uDC38",
  "\uD83D\uDC19",
  "\uD83E\uDD84",
  "\uD83D\uDC32",
  "\uD83E\uDD16",
  "\uD83E\uDDD9",
  "\uD83E\uDD77",
  "\uD83E\uDDDD",
  "\uD83D\uDC51",
  "\uD83C\uDFAD"
];
var MAX_LEVEL = 99;
function levelForXp(xp) {
  return Math.min(MAX_LEVEL, 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 100)));
}
function xpForLevel(level) {
  const n = Math.max(0, level - 1);
  return n * n * 100;
}
function levelProgress(xp) {
  const level = levelForXp(xp);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, cur: Math.max(0, xp - base), need: Math.max(1, next - base) };
}
function xpReward(placement) {
  const p = Math.max(1, Math.min(16, Math.floor(Number(placement)) || 16));
  if (p === 1)
    return 200;
  if (p === 2)
    return 170;
  if (p === 3)
    return 150;
  if (p === 4)
    return 130;
  if (p === 5)
    return 110;
  if (p === 6)
    return 95;
  if (p === 7)
    return 85;
  if (p === 8)
    return 75;
  if (p <= 12)
    return 50;
  return 30;
}
function coinReward(placement) {
  const p = Math.max(1, Math.min(16, Math.floor(Number(placement)) || 16));
  if (p === 1)
    return 300;
  if (p === 2)
    return 260;
  if (p === 3)
    return 230;
  if (p === 4)
    return 200;
  if (p === 5)
    return 170;
  if (p === 6)
    return 150;
  if (p === 7)
    return 130;
  if (p === 8)
    return 115;
  if (p <= 12)
    return 80;
  return 50;
}
var BOOSTER_COST = 150;
function validateUsername(u) {
  if (!/^[A-Za-z0-9_]{3,16}$/.test(u))
    return "Use de 3 a 16 letras, números ou _ no usuário.";
  return null;
}
function validateNickname(n) {
  const t = n.trim();
  if (t.length < 2 || t.length > 16)
    return "O apelido precisa de 2 a 16 caracteres.";
  return null;
}
function validatePin(p) {
  if (!/^\d{4}$/.test(p))
    return "O PIN precisa ter 4 números.";
  return null;
}

// src/collection.ts
function isProvisionalCard(race) {
  return race !== null && !RACE_BY_ID[race];
}
var BOOSTER_SIZE = 6;
var DECK_SIZE = 10;
var MAX_DECK_COPIES = 3;
var FRAGMENTS_PER_RARITY = {
  comum: 5,
  rara: 10,
  epica: 20,
  lendaria: 40
};
var FRAGMENTS_TEXT = "Comum 5 · Rara 10 · Épica 20 · Lendária 40";
var FRAGMENT_CARD_COST = {
  comum: 10,
  rara: 20,
  epica: 40,
  lendaria: 80
};
var FRAGMENT_COST_TEXT = "Comum 10 · Rara 20 · Épica 40 · Lendária 80";
var BOOSTER_ODDS_TEXT = "3 comuns, 2 raras e 1 especial (60% rara · 30% épica · 10% lendária)";
var CARDS_BY_RARITY = {
  comum: UNITS.filter((u) => !u.hero && !isProvisionalCard(u.race) && u.rarity === "comum").map((u) => u.id),
  rara: UNITS.filter((u) => !u.hero && !isProvisionalCard(u.race) && u.rarity === "rara").map((u) => u.id),
  epica: UNITS.filter((u) => !u.hero && !isProvisionalCard(u.race) && u.rarity === "epica").map((u) => u.id),
  lendaria: UNITS.filter((u) => !u.hero && !isProvisionalCard(u.race) && u.rarity === "lendaria").map((u) => u.id)
};
function starterDeck() {
  return ["faisca", "gatuno", "pedrinha", "asa", "broto", "escudeiro", "curandeira", "lobo", "urso", "garca"];
}
function validateDeck(deck, collection) {
  if (!Array.isArray(deck))
    return "Deck inválido.";
  if (deck.length !== DECK_SIZE) {
    return `O deck precisa ter ${DECK_SIZE} cartas (agora tem ${deck.length}).`;
  }
  const used = {};
  for (const raw of deck) {
    if (typeof raw !== "string" || !UNIT_BY_ID[raw])
      return "Carta desconhecida no deck.";
    used[raw] = (used[raw] ?? 0) + 1;
    if (used[raw] > MAX_DECK_COPIES) {
      return `Máximo de ${MAX_DECK_COPIES} cópias de ${UNIT_BY_ID[raw].name}.`;
    }
    if ((collection[raw] ?? 0) < used[raw]) {
      return `Você não tem cópias suficientes de ${UNIT_BY_ID[raw].name}.`;
    }
  }
  return null;
}

// src/ghosts.ts
var MAX_GHOST_UNITS = 6;
var TEAM_TTL_DAYS = 7;
var TEAM_TTL_MS = TEAM_TTL_DAYS * 24 * 60 * 60 * 1000;
function cumulativeGoldForRound(round) {
  let total = 0;
  for (let r = 1;r <= round; r++)
    total += goldForRound(r);
  return total;
}
function maxGhostUnitsForRound(round) {
  const buys = Math.floor(cumulativeGoldForRound(Math.max(1, round)) / SHOP_CARD_COST);
  return Math.max(1, Math.min(MAX_GHOST_UNITS, buys));
}
function maxGhostStarsForRound(round) {
  const gold = cumulativeGoldForRound(Math.max(1, round));
  if (gold >= SHOP_CARD_COST * 9)
    return 3;
  if (gold >= SHOP_CARD_COST * 3)
    return 2;
  return 1;
}
var GHOST_STAR_COPIES = { 1: 1, 2: 3, 3: 9 };
function ghostCopies(team) {
  let total = 0;
  for (const u of team) {
    if (u.unitId === "portal")
      continue;
    total += GHOST_STAR_COPIES[u.stars] ?? 1;
  }
  return total;
}
function maxGhostCopiesForRound(round) {
  return Math.floor(cumulativeGoldForRound(Math.max(1, round)) / SHOP_CARD_COST);
}
function ghostPortalFreeCopies(team) {
  let free = 0;
  for (const u of team) {
    if (u.unitId === "portal")
      continue;
    if (u.stars >= 2)
      free++;
  }
  return free;
}
function maxGhostCopiesForTeam(team, round) {
  return maxGhostCopiesForRound(round) + ghostPortalFreeCopies(team);
}
function capGhostTeam(team, round) {
  const units = team.filter((u) => !TOKEN_IDS.has(u.unitId));
  const maxUnits = maxGhostUnitsForRound(round);
  const baseStars = maxGhostStarsForRound(round);
  const maxStars = ghostCopies(units) <= maxGhostCopiesForTeam(units, round) ? 3 : baseStars;
  const keepItems = baseStars >= 3;
  return [...units].sort((a, b) => unitPower(b) - unitPower(a)).slice(0, maxUnits).map((u, i) => {
    const stars = Math.min(u.stars, maxStars);
    const out = { uid: i + 1, unitId: u.unitId, stars };
    if (keepItems && u.items && u.items.length > 0)
      out.items = [...u.items];
    return out;
  });
}

// src/veils.ts
var VEILS = [
  {
    id: "necromante",
    name: "Necromante",
    avatar: "art:necromante",
    groups: ["feiticeira"],
    draftSlot: 1,
    isPlaceholderArt: true
  },
  {
    id: "escudeiro",
    name: "Escudeiro",
    avatar: "art:escudeiro",
    groups: ["guardiao", "humano"],
    draftSlot: 2,
    isPlaceholderArt: true
  },
  {
    id: "lobo",
    name: "Lobo",
    avatar: "art:lobo",
    groups: ["fera", "besta"],
    draftSlot: 3,
    isPlaceholderArt: true
  }
];
var VEIL_BY_ID = Object.fromEntries(VEILS.map((v) => [v.id, v]));
function isVeilId(id) {
  return typeof id === "string" && Object.prototype.hasOwnProperty.call(VEIL_BY_ID, id);
}
function veilById(id) {
  return isVeilId(id) ? VEIL_BY_ID[id] : null;
}
function veilDraftForSeed(seed) {
  const ids = VEILS.map((v) => v.id);
  shuffle(ids, rng((seed >>> 0 ^ 1986357612) >>> 0));
  return ids;
}

// src/tournament.ts
var GROUP_SIZE = 8;
var GROUP_ROUNDS = 7;
var QUALIFY_PER_GROUP = 4;
var LIVES = 3;
var POINTS_WIN = 3;
var POINTS_DRAW = 1;
var MAX_LIVES_ROUNDS = 40;
var BOT_NAMES = [
  "Nina",
  "Téo",
  "Kaio",
  "Lia",
  "Rui",
  "Bia",
  "Davi",
  "Cora",
  "Ivo",
  "Luna",
  "Vito",
  "Sara",
  "Nino",
  "Gabi",
  "Pipo"
];
var BOT_AVATARS = ["\uD83E\uDD89", "\uD83D\uDC3A", "\uD83D\uDC3B", "\uD83D\uDC2F", "\uD83E\uDD81", "\uD83D\uDC38", "\uD83D\uDC19", "\uD83E\uDD84", "\uD83D\uDC32", "\uD83E\uDD16", "\uD83E\uDDD9", "\uD83E\uDD77", "\uD83E\uDDDD", "\uD83D\uDC51", "\uD83C\uDFAD"];
function roundRobin(n) {
  const ids = Array.from({ length: n }, (_, i) => i);
  const rounds = [];
  for (let r = 0;r < n - 1; r++) {
    const pairs = [];
    for (let i = 0;i < n / 2; i++)
      pairs.push([ids[i], ids[n - 1 - i]]);
    rounds.push(pairs);
    const rest = ids.slice(1);
    rest.unshift(rest.pop());
    ids.splice(1, n - 1, ...rest);
  }
  return rounds;
}
function teamPower(team) {
  return team.reduce((s, u) => s + unitPower(u), 0);
}

class Tournament {
  seed;
  rand;
  match;
  entrants;
  human;
  groups;
  schedule;
  phase = "grupos";
  groupRound = 0;
  livesRound = 0;
  pairings = [];
  finished = false;
  placement = 0;
  champion = null;
  humanGroupWins = 0;
  humanGroupDraws = 0;
  humanLivesWins = 0;
  humanQualified = false;
  humanChampion = false;
  humanGroupPos = 0;
  nextUid = 1;
  resolved = null;
  lastResult = null;
  lastOpponentId = null;
  veilDraft = [];
  constructor(seed, profile, deck = null, rules = null) {
    this.seed = seed >>> 0;
    this.rand = rng(this.seed);
    this.veilDraft = veilDraftForSeed(this.seed);
    this.match = new Match((this.seed ^ 1374496523) >>> 0, deck, rules);
    const activeClasses = CLASSES.filter((c) => this.match.rules.classes.includes(c.id));
    const human = {
      id: "voce",
      name: profile.nickname || "Você",
      avatar: profile.avatar || "\uD83E\uDD8A",
      level: Math.max(1, profile.level || 1),
      human: true,
      team: [],
      group: "A",
      points: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      lives: 0,
      alive: true,
      placement: 0
    };
    const bots = BOT_NAMES.map((name, i) => {
      const favClass = activeClasses[Math.floor(this.rand() * activeClasses.length)].id;
      return {
        id: "bot" + i,
        name,
        avatar: BOT_AVATARS[i],
        level: 1 + Math.floor(this.rand() * 20),
        human: false,
        favClass,
        botDeck: botDeckFor(this.match.rules, favClass, this.rand),
        team: [],
        group: "A",
        points: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        lives: 0,
        alive: true,
        placement: 0
      };
    });
    shuffle(bots, this.rand);
    bots.forEach((b, i) => {
      b.group = i < GROUP_SIZE - 1 ? "A" : "B";
    });
    this.human = human;
    this.entrants = [human, ...bots];
    this.groups = {
      A: this.entrants.filter((e) => e.group === "A"),
      B: this.entrants.filter((e) => e.group === "B")
    };
    this.schedule = { A: roundRobin(GROUP_SIZE), B: roundRobin(GROUP_SIZE) };
  }
  power(e) {
    return teamPower(e.human ? this.match.human.field : e.team);
  }
  standing(g) {
    return [...this.groups[g]].sort((a, b) => b.points - a.points || b.wins - a.wins || b.draws - a.draws || this.power(b) - this.power(a) || a.id.localeCompare(b.id));
  }
  livesStanding() {
    const alive = this.entrants.filter((e) => e.alive);
    return alive.sort((a, b) => b.lives - a.lives || this.power(b) - this.power(a) || a.id.localeCompare(b.id));
  }
  qualifiesInGroup(g) {
    return this.standing(g).slice(0, QUALIFY_PER_GROUP);
  }
  veilDraftPending() {
    return !this.human.veilId && this.veilDraft.length > 0;
  }
  chooseVeil(id) {
    if (!this.veilDraftPending())
      return false;
    if (!this.veilDraft.includes(id) || !isVeilId(id))
      return false;
    this.human.veilId = id;
    return true;
  }
  humanOpponent() {
    const pr = this.pairings.find(([a, b]) => a.human || b.human);
    if (!pr)
      return null;
    return pr[0].human ? pr[1] : pr[0];
  }
  fightTeam(e) {
    return e.ghost && e.ghost.round === this.match.round ? e.ghost.team : e.team;
  }
  fightVeil(e) {
    const g = e.ghost && e.ghost.round === this.match.round ? e.ghost : null;
    if (g)
      return isVeilId(g.veilId) ? g.veilId : undefined;
    return isVeilId(e.veilId) ? e.veilId : undefined;
  }
  applyGhost(ghost) {
    if (!ghost || !Array.isArray(ghost.team) || ghost.team.length === 0)
      return false;
    const opp = this.humanOpponent();
    if (!opp)
      return false;
    const savedRound = Math.floor(Number(ghost.round) || 0);
    if (savedRound < 1 || savedRound > this.match.round)
      return false;
    const team = capGhostTeam(ghost.team, savedRound);
    if (team.length === 0)
      return false;
    opp.ghost = {
      owner: typeof ghost.owner === "string" && ghost.owner ? ghost.owner.slice(0, 64) : undefined,
      nickname: String(ghost.nickname ?? "Jogador").slice(0, 16) || "Jogador",
      avatar: typeof ghost.avatar === "string" && ghost.avatar ? ghost.avatar : "\uD83E\uDD8A",
      level: Math.max(1, Math.min(99, Math.floor(Number(ghost.level) || 1))),
      round: this.match.round,
      rulesVersion: typeof ghost.rulesVersion === "string" ? ghost.rulesVersion : undefined,
      mmr: typeof ghost.mmr === "number" ? ghost.mmr : undefined,
      veilId: isVeilId(ghost.veilId) ? ghost.veilId : undefined,
      team
    };
    this.lastOpponentId = opp.ghost.owner ?? null;
    return true;
  }
  humanGhost() {
    const opp = this.humanOpponent();
    if (!opp || !opp.ghost || opp.ghost.round !== this.match.round)
      return null;
    return opp.ghost;
  }
  startNextRound() {
    if (this.finished)
      return;
    this.resolved = null;
    this.lastResult = null;
    this.match.startRound();
    const r = this.match.round;
    for (const e of this.entrants) {
      if (e.human)
        continue;
      if (this.phase === "vidas" && !e.alive)
        continue;
      const econ = { level: e.botLevel ?? 1, discount: e.botDiscount ?? 0 };
      e.team = botTeamFor(r, e.favClass, e.team, this.rand, () => this.nextUid++, this.match.rules, e.botDeck, econ);
      e.botLevel = econ.level;
      e.botDiscount = econ.discount;
    }
    if (this.phase === "grupos") {
      this.groupRound++;
      const gi = this.groupRound - 1;
      const pairs = [];
      for (const g of ["A", "B"]) {
        const list = this.groups[g];
        for (const [i, j] of this.schedule[g][gi] ?? [])
          pairs.push([list[i], list[j]]);
      }
      this.pairings = pairs;
    } else if (this.phase === "vidas") {
      this.livesRound++;
      const others = this.entrants.filter((e) => e.alive && !e.human);
      shuffle(others, this.rand);
      const order = this.human.alive ? [this.human, ...others] : others;
      if (order.length % 2 === 1)
        order.pop();
      const pairs = [];
      for (let i = 0;i + 1 < order.length; i += 2)
        pairs.push([order[i], order[i + 1]]);
      this.pairings = pairs;
    }
    this.pairings = this.pairings.map(([a, b]) => b.human ? [b, a] : [a, b]);
  }
  resolveHumanFight() {
    if (this.resolved)
      return this.outcomeFromResolved();
    const phase = this.phase === "vidas" ? "vidas" : "grupos";
    const notes = [];
    let opponent = null;
    let humanResult = null;
    let pointsGained = 0;
    let lifeLost = false;
    for (const [a, b] of this.pairings) {
      const teamA = a.human ? this.match.human.field : this.fightTeam(a);
      const teamB = b.human ? this.match.human.field : this.fightTeam(b);
      const seed = Math.floor(this.rand() * 4294967295) >>> 0;
      const ctx = a.human || b.human ? {
        veilA: a.human ? a.veilId : this.fightVeil(a),
        veilB: b.human ? b.veilId : this.fightVeil(b)
      } : undefined;
      const res = simulate(teamA, teamB, seed, this.match.round, ctx);
      if (a.human || b.human) {
        for (const u of this.match.human.field)
          if (u.startDamage)
            u.startDamage = 0;
      }
      if (a.human) {
        opponent = b;
        humanResult = res;
        if (phase === "grupos") {
          pointsGained = res.winner === "a" ? POINTS_WIN : res.winner === "draw" ? POINTS_DRAW : 0;
        } else if (res.winner === "b") {
          lifeLost = true;
        }
      }
      if (phase === "grupos") {
        if (res.winner === "a") {
          a.points += POINTS_WIN;
          a.wins++;
          b.losses++;
        } else if (res.winner === "b") {
          b.points += POINTS_WIN;
          b.wins++;
          a.losses++;
        } else {
          a.points += POINTS_DRAW;
          b.points += POINTS_DRAW;
          a.draws++;
          b.draws++;
        }
        if (!a.human && !b.human) {
          if (res.winner === "a")
            notes.push(`Grupo ${a.group} · ${a.name} venceu ${b.name} (+${POINTS_WIN})`);
          else if (res.winner === "b")
            notes.push(`Grupo ${a.group} · ${b.name} venceu ${a.name} (+${POINTS_WIN})`);
          else
            notes.push(`Grupo ${a.group} · ${a.name} e ${b.name} empataram (+${POINTS_DRAW})`);
        }
      } else {
        if (res.winner === "a")
          b.lives = Math.max(0, b.lives - 1);
        else if (res.winner === "b")
          a.lives = Math.max(0, a.lives - 1);
        if (res.winner !== "draw" && !a.human && !b.human) {
          const w = res.winner === "a" ? a : b;
          const l = res.winner === "a" ? b : a;
          notes.push(`Vidas · ${w.name} venceu ${l.name} (${l.lives}❤)`);
        }
      }
    }
    if (phase === "grupos") {
      if (humanResult) {
        if (humanResult.winner === "a")
          this.humanGroupWins++;
        else if (humanResult.winner === "draw")
          this.humanGroupDraws++;
      }
      if (this.groupRound >= GROUP_ROUNDS)
        this.finishGroups(notes);
    } else {
      if (humanResult && humanResult.winner === "a")
        this.humanLivesWins++;
      const aliveAfter = this.entrants.filter((e) => e.alive && e.lives > 0);
      const eliminatedNow = this.entrants.filter((e) => e.alive && e.lives <= 0).sort((a, b) => this.power(b) - this.power(a) || a.id.localeCompare(b.id));
      eliminatedNow.forEach((e, i) => {
        e.alive = false;
        e.placement = aliveAfter.length + 1 + i;
        notes.push(`${e.name} ficou sem vidas e saiu (#${e.placement})`);
      });
      if (!this.human.alive) {
        this.finishTournament();
      } else if (aliveAfter.length === 1) {
        const champ = aliveAfter[0];
        champ.placement = 1;
        this.champion = champ;
        this.finishTournament();
      } else if (this.livesRound >= MAX_LIVES_ROUNDS) {
        const alive = aliveAfter.sort((a, b) => b.lives - a.lives || this.power(b) - this.power(a));
        alive.forEach((e, i) => {
          e.placement = i + 1;
          e.alive = false;
        });
        this.champion = alive[0] ?? null;
        this.finishTournament();
      }
    }
    const groupPos = this.human.group === "A" || this.human.group === "B" ? this.standing(this.human.group).indexOf(this.human) + 1 : 0;
    if (humanResult && opponent) {
      const ghost = opponent.ghost && opponent.ghost.round === this.match.round ? opponent.ghost : null;
      this.resolved = {
        round: this.match.round,
        phase,
        opponentId: opponent.id,
        opponentName: ghost ? ghost.nickname : opponent.name,
        opponentAvatar: ghost ? ghost.avatar : opponent.avatar,
        winner: humanResult.winner,
        pointsGained,
        lifeLost,
        finished: this.finished,
        placement: this.placement,
        humanPoints: this.human.points,
        humanLives: this.human.lives,
        qualified: this.humanQualified,
        groupPosition: groupPos,
        notes: [...notes]
      };
      this.lastResult = humanResult;
    }
    return {
      phase,
      opponent,
      result: humanResult,
      notes,
      pointsGained,
      lifeLost,
      finished: this.finished,
      placement: this.placement,
      humanPoints: this.human.points,
      humanLives: this.human.lives,
      qualified: this.humanQualified,
      groupPosition: groupPos
    };
  }
  outcomeFromResolved() {
    const r = this.resolved;
    const opponent = r.opponentId ? this.entrants.find((e) => e.id === r.opponentId) ?? null : null;
    return {
      phase: r.phase,
      opponent,
      result: this.lastResult,
      notes: [...r.notes],
      pointsGained: r.pointsGained,
      lifeLost: r.lifeLost,
      finished: r.finished,
      placement: r.placement,
      humanPoints: r.humanPoints,
      humanLives: r.humanLives,
      qualified: r.qualified,
      groupPosition: r.groupPosition
    };
  }
  finishGroups(notes) {
    const qualified = [];
    for (const g of ["A", "B"]) {
      const rank = this.standing(g);
      rank.forEach((e, i) => {
        if (i < QUALIFY_PER_GROUP) {
          e.lives = LIVES;
          e.alive = true;
          qualified.push(e);
        } else {
          e.alive = false;
        }
      });
    }
    const out = this.entrants.filter((e) => !qualified.includes(e));
    out.sort((a, b) => b.points - a.points || b.wins - a.wins || b.draws - a.draws || this.power(b) - this.power(a) || a.id.localeCompare(b.id));
    out.forEach((e, i) => {
      e.placement = QUALIFY_PER_GROUP * 2 + 1 + i;
    });
    this.phase = "vidas";
    this.livesRound = 0;
    this.humanQualified = qualified.includes(this.human);
    const champNote = this.standing(this.human.group).indexOf(this.human) + 1;
    this.humanGroupPos = champNote;
    if (this.humanQualified) {
      notes.push(`Fim da fase de grupos: você ficou em #${champNote} do Grupo ${this.human.group} e passou! Fase de vidas: ${LIVES} ❤.`);
    } else {
      notes.push(`Fim da fase de grupos: você ficou em #${champNote} do Grupo ${this.human.group} e não passou.`);
      this.finishTournament();
    }
  }
  finishTournament() {
    this.finished = true;
    this.phase = "fim";
    this.placement = this.human.placement || this.entrants.length;
    this.humanChampion = this.champion === this.human;
  }
  humanSummary() {
    return {
      groupWins: this.humanGroupWins,
      groupDraws: this.humanGroupDraws,
      qualified: this.humanQualified,
      livesWins: this.humanLivesWins,
      champion: this.humanChampion
    };
  }
  humanXp() {
    return xpReward(this.placement);
  }
  humanCoins() {
    return coinReward(this.placement);
  }
}
function copyUnits(list) {
  return list.map((u) => u.items && u.items.length ? { ...u, items: [...u.items] } : { ...u });
}
function saveTournamentState(t) {
  const ghost = t.humanGhost();
  return {
    seed: t.seed,
    phase: t.phase,
    groupRound: t.groupRound,
    livesRound: t.livesRound,
    match: {
      round: t.match.round,
      gold: t.match.gold,
      shop: [...t.match.shop],
      hand: copyUnits(t.match.hand),
      items: [...t.match.items],
      field: copyUnits(t.match.human.field),
      nextUid: t.match.nextUid,
      deck: t.match.deck ? [...t.match.deck] : null,
      rules: {
        classes: [...t.match.rules.classes],
        races: [...t.match.rules.races],
        neutralId: t.match.rules.neutralId
      },
      refreshes: t.match.refreshesThisRound,
      shopLvl: t.match.shopLvl,
      upgradeDiscount: t.match.upgradeDiscount,
      upgradedThisRound: t.match.upgradedThisRound,
      frozen: [...t.match.frozen],
      levelDraft: t.match.levelDraft ? [...t.match.levelDraft] : null,
      portalPending: t.match.portalPending,
      pendingPortals: t.match.pendingPortals.map((p) => ({ uid: p.uid, choices: [...p.choices] })),
      portalOffer: t.match.portalOffer ? { uid: t.match.portalOffer.uid, choices: [...t.match.portalOffer.choices] } : null,
      portalChoices: t.match.hand.filter((u) => u.unitId === PORTAL_ID).map((u) => ({ uid: u.uid, choices: [...t.match.portalChoices.get(u.uid) ?? []] })).filter((e) => e.choices.length > 0)
    },
    entrants: t.entrants.map((e) => ({
      id: e.id,
      name: e.name,
      avatar: e.avatar,
      level: e.level,
      human: e.human,
      favClass: e.favClass,
      botDeck: e.botDeck ? [...e.botDeck] : undefined,
      botLevel: e.botLevel,
      botDiscount: e.botDiscount,
      veilId: e.veilId,
      team: copyUnits(e.team),
      group: e.group,
      points: e.points,
      wins: e.wins,
      draws: e.draws,
      losses: e.losses,
      lives: e.lives,
      alive: e.alive,
      placement: e.placement
    })),
    pairings: t.pairings.map(([a, b]) => [a.id, b.id]),
    finished: t.finished,
    placement: t.placement,
    championId: t.champion?.id ?? null,
    humanGroupWins: t.humanGroupWins,
    humanGroupDraws: t.humanGroupDraws,
    humanLivesWins: t.humanLivesWins,
    humanQualified: t.humanQualified,
    humanChampion: t.humanChampion,
    humanGroupPos: t.humanGroupPos,
    nextUid: t.nextUid,
    resolved: t.resolved ? { ...t.resolved, notes: [...t.resolved.notes] } : null,
    lastOpponent: t.lastOpponentId,
    ghost: ghost ? { ...ghost, team: copyUnits(ghost.team) } : null,
    veilDraft: t.veilDraft.length ? [...t.veilDraft] : undefined
  };
}
function isObj(v) {
  return !!v && typeof v === "object" && !Array.isArray(v);
}
function intIn(v, min, max) {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n) || n < min || n > max)
    return null;
  return n;
}
function parseRules(raw) {
  if (!isObj(raw))
    return null;
  const rawClasses = raw.classes;
  const rawRaces = raw.races;
  if (!Array.isArray(rawClasses) || rawClasses.length !== 3)
    return null;
  if (!Array.isArray(rawRaces) || rawRaces.length !== 3)
    return null;
  const classes = [];
  for (const x of rawClasses) {
    if (typeof x !== "string" || !CLASSES.some((c) => c.id === x) || classes.includes(x))
      return null;
    classes.push(x);
  }
  const races = [];
  for (const x of rawRaces) {
    if (typeof x !== "string" || !DRAFT_RACES.some((r) => r.id === x) || races.includes(x))
      return null;
    races.push(x);
  }
  const neutralId = typeof raw.neutralId === "string" ? raw.neutralId : "";
  const def = UNIT_BY_ID[neutralId];
  if (!def || TOKEN_IDS.has(neutralId) || def.hero || def.cls !== null || def.race !== null)
    return null;
  return { classes, races, neutralId };
}
function parseUnits(raw, max, allowPortal = false, label = "unidades") {
  if (!Array.isArray(raw)) {
    console.error(`[torneio] save inválido: ${label} não é lista`);
    return null;
  }
  let list = raw;
  if (list.length > max) {
    console.warn(`[torneio] save migrado: ${label} com ${list.length} itens, cortando para ${max}`);
    list = list.slice(0, max);
  }
  const out = [];
  for (const r of list) {
    if (!isObj(r)) {
      console.warn(`[torneio] save migrado: entrada inválida em ${label} ignorada`);
      continue;
    }
    const uid = intIn(r.uid, 1, 1e9);
    if (typeof r.unitId === "string" && TOKEN_IDS.has(r.unitId)) {
      console.warn(`[torneio] save migrado: ficha invocada fora de invocacao ignorada em ${label}`);
      continue;
    }
    const isPortal = r.unitId === PORTAL_ID;
    const unitId = typeof r.unitId === "string" && (UNIT_BY_ID[r.unitId] || allowPortal && isPortal) ? r.unitId : null;
    if (uid === null || !unitId) {
      console.warn(`[torneio] save migrado: unidade inválida em ${label} ignorada`);
      continue;
    }
    let stars = intIn(r.stars, 1, 3);
    if (isPortal) {
      if (!allowPortal) {
        console.warn(`[torneio] save migrado: Portal fora da mão ignorado em ${label}`);
        continue;
      }
      if (stars !== 1)
        console.warn(`[torneio] save migrado: Portal ★${stars ?? "?"} normalizado para ★1`);
      stars = 1;
    }
    if (stars === null) {
      console.warn(`[torneio] save migrado: estrelas inválidas em ${label} ignoradas`);
      continue;
    }
    const inst = { uid, unitId, stars };
    const atkBuff = intIn(r.atkBuff, 0, 99);
    if (atkBuff !== null && atkBuff > 0)
      inst.atkBuff = atkBuff;
    const startDamage = intIn(r.startDamage, 0, 9);
    if (startDamage !== null && startDamage > 0)
      inst.startDamage = startDamage;
    if (Array.isArray(r.items) && r.items.length > 0) {
      const items = r.items.filter((x) => typeof x === "string" && !!ITEM_BY_ID[x]).slice(0, UNIT_ITEMS_CAP);
      if (items.length > 0)
        inst.items = items;
    }
    out.push(inst);
  }
  return out;
}
function restoreTournamentState(raw) {
  const salvageLog = (reason) => {
    console.error(`[torneio] save com dados inválidos: ${reason}; restaurando o possível`);
  };
  if (!isObj(raw)) {
    console.error("[torneio] save rejeitado: estado não é objeto");
    return null;
  }
  const seedRaw = intIn(raw.seed, 0, 4294967295);
  if (seedRaw === null)
    salvageLog("seed inválido: " + String(raw.seed));
  const seed = seedRaw ?? 0;
  let phase;
  if (raw.phase === "grupos" || raw.phase === "vidas")
    phase = raw.phase;
  else {
    salvageLog("fase inválida: " + String(raw.phase));
    phase = raw.phase === "fim" ? "vidas" : "grupos";
  }
  const mRaw = raw.match;
  const m = isObj(mRaw) ? mRaw : {};
  if (!isObj(mRaw))
    salvageLog("match ausente");
  const roundRaw = intIn(m.round, 1, MAX_LIVES_ROUNDS);
  if (roundRaw === null)
    salvageLog("rodada inválida: " + String(m.round));
  const round = roundRaw ?? 1;
  const goldRaw = intIn(m.gold, 0, 999);
  if (goldRaw === null)
    salvageLog("ouro inválido: " + String(m.gold));
  const gold = goldRaw ?? 0;
  if (!Array.isArray(m.shop))
    salvageLog("loja ausente");
  const shop = [];
  for (let i = 0;i < 5; i++) {
    const id = Array.isArray(m.shop) ? m.shop[i] : null;
    shop.push(typeof id === "string" && UNIT_BY_ID[id] ? id : null);
  }
  let hand = parseUnits(m.hand, HAND_SIZE, true, "mão");
  if (!hand) {
    salvageLog("mão inválida");
    hand = [];
  }
  let field = parseUnits(m.field, 6, false, "campo");
  if (!field) {
    salvageLog("campo inválido");
    field = [];
  }
  const items = Array.isArray(m.items) ? m.items.filter((x) => typeof x === "string" && !!ITEM_BY_ID[x]).slice(0, ITEM_TRAY_CAP) : [];
  let deck = null;
  if (Array.isArray(m.deck)) {
    deck = m.deck.filter((x) => typeof x === "string" && !!UNIT_BY_ID[x]).slice(0, 10);
  }
  const matchNextUid = intIn(m.nextUid, 1, 1e9) ?? 1;
  let entrantsOk = true;
  const entrants = [];
  if (!Array.isArray(raw.entrants)) {
    salvageLog("participantes ausentes");
    entrantsOk = false;
  } else {
    if (raw.entrants.length !== 16) {
      salvageLog(`participantes inválidos: ${raw.entrants.length} em vez de 16`);
      entrantsOk = false;
    }
    for (const e of raw.entrants) {
      if (!isObj(e)) {
        salvageLog("participante não é objeto");
        entrantsOk = false;
        continue;
      }
      const id = typeof e.id === "string" && e.id ? e.id.slice(0, 16) : null;
      const team = parseUnits(e.team, 10, false, "time de participante");
      if (!id) {
        salvageLog("participante sem id");
        entrantsOk = false;
        continue;
      }
      if (!team) {
        salvageLog(`time inválido do participante ${id}`);
        entrantsOk = false;
        continue;
      }
      const group = e.group === "B" ? "B" : "A";
      const entrant = {
        id,
        name: typeof e.name === "string" ? e.name.slice(0, 24) : "Jogador",
        avatar: typeof e.avatar === "string" ? e.avatar.slice(0, 8) : "\uD83E\uDD8A",
        level: intIn(e.level, 1, 99) ?? 1,
        human: e.human === true,
        team,
        group,
        points: intIn(e.points, 0, 999) ?? 0,
        wins: intIn(e.wins, 0, 999) ?? 0,
        draws: intIn(e.draws, 0, 999) ?? 0,
        losses: intIn(e.losses, 0, 999) ?? 0,
        lives: intIn(e.lives, 0, LIVES) ?? 0,
        alive: e.alive === true,
        placement: intIn(e.placement, 0, 16) ?? 0
      };
      if (typeof e.favClass === "string" && CLASSES.some((c) => c.id === e.favClass))
        entrant.favClass = e.favClass;
      if (isVeilId(e.veilId))
        entrant.veilId = e.veilId;
      if (Array.isArray(e.botDeck)) {
        entrant.botDeck = e.botDeck.filter((x) => typeof x === "string" && !!UNIT_BY_ID[x]).slice(0, 12);
      }
      entrant.botLevel = intIn(e.botLevel, 1, 5) ?? legacyShopLevel(round);
      entrant.botDiscount = intIn(e.botDiscount, 0, 99) ?? 0;
      entrants.push(entrant);
    }
  }
  const humans = entrants.filter((e) => e.human);
  const human = humans.length > 0 ? humans[0] : null;
  if (!human || humans.length !== 1 || entrants.length !== 16) {
    salvageLog("jogador humano ausente ou duplicado");
    entrantsOk = false;
  }
  const savedRules = parseRules(m.rules);
  if (m.rules !== undefined && m.rules !== null && !savedRules) {
    salvageLog("regras invalidas; usando as regras derivadas do seed");
  }
  const t = new Tournament(seed, human ? { nickname: human.name, avatar: human.avatar, level: human.level } : { nickname: "Você", avatar: "\uD83E\uDD8A", level: 1 }, deck, savedRules);
  t.veilDraft = [];
  if (Array.isArray(raw.veilDraft)) {
    const expected = veilDraftForSeed(seed);
    const saved = raw.veilDraft.filter((x) => isVeilId(x));
    const sameOrder = saved.length === expected.length && saved.every((id, k) => id === expected[k]);
    if (!sameOrder)
      salvageLog("draft de Veils inválido; usando a oferta do seed");
    t.veilDraft = expected;
  }
  let keepEntrants = entrantsOk && !!human;
  if (keepEntrants) {
    const ga = entrants.filter((e) => e.group === "A");
    const gb = entrants.filter((e) => e.group === "B");
    if (ga.length !== GROUP_SIZE || gb.length !== GROUP_SIZE) {
      salvageLog("grupos com tamanho inválido");
      keepEntrants = false;
    }
  }
  if (keepEntrants && human) {
    t.entrants = entrants;
    t.human = human;
    t.groups = {
      A: entrants.filter((e) => e.group === "A"),
      B: entrants.filter((e) => e.group === "B")
    };
  } else {
    t.startNextRound();
  }
  const byId = new Map(t.entrants.map((e) => [e.id, e]));
  const pairings = [];
  if (keepEntrants && Array.isArray(raw.pairings)) {
    for (const p of raw.pairings.slice(0, 8)) {
      if (!Array.isArray(p) || p.length < 2)
        continue;
      const a = byId.get(String(p[0]));
      const b = byId.get(String(p[1]));
      if (a && b && a !== b)
        pairings.push([a, b]);
    }
  }
  const parsedPairings = pairings.map(([a, b]) => b.human ? [b, a] : [a, b]);
  if (keepEntrants) {
    if (parsedPairings.length > 0)
      t.pairings = parsedPairings;
    else {
      salvageLog("confrontos da rodada ausentes");
      const foe = t.entrants.find((e) => !e.human) ?? null;
      t.pairings = foe ? [[t.human, foe]] : [];
    }
  }
  t.phase = phase;
  t.groupRound = intIn(raw.groupRound, 0, GROUP_ROUNDS) ?? 0;
  t.livesRound = intIn(raw.livesRound, 0, MAX_LIVES_ROUNDS) ?? 0;
  t.finished = false;
  t.placement = intIn(raw.placement, 0, 16) ?? 0;
  t.champion = typeof raw.championId === "string" ? byId.get(raw.championId) ?? null : null;
  t.humanGroupWins = intIn(raw.humanGroupWins, 0, GROUP_ROUNDS) ?? 0;
  t.humanGroupDraws = intIn(raw.humanGroupDraws, 0, GROUP_ROUNDS) ?? 0;
  t.humanLivesWins = intIn(raw.humanLivesWins, 0, MAX_LIVES_ROUNDS) ?? 0;
  t.humanQualified = raw.humanQualified === true;
  t.humanChampion = raw.humanChampion === true;
  t.humanGroupPos = intIn(raw.humanGroupPos, 0, GROUP_SIZE) ?? 0;
  t.nextUid = intIn(raw.nextUid, 1, 1e9) ?? 1;
  t.lastOpponentId = typeof raw.lastOpponent === "string" && raw.lastOpponent ? raw.lastOpponent.slice(0, 64) : null;
  if (raw.resolved !== undefined && raw.resolved !== null) {
    const rv = raw.resolved;
    if (!isObj(rv)) {
      salvageLog("resultado gravado inválido");
    } else {
      const rRound = intIn(rv.round, 1, MAX_LIVES_ROUNDS);
      const rPhase = rv.phase === "grupos" || rv.phase === "vidas" ? rv.phase : null;
      const rWinner = rv.winner === "a" || rv.winner === "b" || rv.winner === "draw" ? rv.winner : null;
      if (rRound === null || rPhase === null || rWinner === null) {
        salvageLog("resultado gravado inválido");
      } else if (rRound !== round) {
        salvageLog(`resultado gravado não bate com a rodada (save ${rRound}, rodada ${round})`);
      } else {
        if (rPhase !== phase)
          console.warn(`[torneio] save migrado: resultado da fase ${rPhase} com fase atual ${phase}`);
        t.resolved = {
          round: rRound,
          phase: rPhase,
          opponentId: typeof rv.opponentId === "string" ? rv.opponentId : null,
          opponentName: typeof rv.opponentName === "string" ? rv.opponentName.slice(0, 32) : "Adversário",
          opponentAvatar: typeof rv.opponentAvatar === "string" ? rv.opponentAvatar.slice(0, 8) : "\uD83E\uDD8A",
          winner: rWinner,
          pointsGained: intIn(rv.pointsGained, 0, 3) ?? 0,
          lifeLost: rv.lifeLost === true,
          finished: rv.finished === true,
          placement: intIn(rv.placement, 0, 16) ?? 0,
          humanPoints: intIn(rv.humanPoints, 0, 999) ?? 0,
          humanLives: intIn(rv.humanLives, 0, LIVES) ?? 0,
          qualified: rv.qualified === true,
          groupPosition: intIn(rv.groupPosition, 0, GROUP_SIZE) ?? 0,
          notes: Array.isArray(rv.notes) ? rv.notes.filter((x) => typeof x === "string").slice(0, 40) : []
        };
        t.lastResult = null;
      }
    }
  }
  t.match.round = round;
  t.match.gold = gold;
  t.match.shop = shop;
  t.match.hand = hand;
  t.match.items = items;
  t.match.human.field = field;
  t.match.nextUid = matchNextUid;
  t.match.deck = deck;
  t.match.refreshesThisRound = intIn(m.refreshes, 0, 99) ?? 0;
  t.match.shopLvl = intIn(m.shopLvl, 1, 5) ?? legacyShopLevel(round);
  t.match.upgradeDiscount = intIn(m.upgradeDiscount, 0, 99) ?? 0;
  t.match.upgradedThisRound = m.upgradedThisRound === true;
  t.match.frozen = Array.from({ length: SHOP_SIZE }, (_, i) => Array.isArray(m.frozen) && m.frozen[i] === true);
  t.match.pendingPortals = [];
  t.match.portalOffer = null;
  t.match.portalChoices = new Map;
  const portalInHand = (uid) => uid !== null && t.match.hand.some((u) => u.uid === uid && u.unitId === PORTAL_ID);
  const readChoices = (rawChoices) => {
    const choices = [];
    if (!Array.isArray(rawChoices))
      return choices;
    for (const x of rawChoices.slice(0, 3)) {
      if (typeof x === "string" && UNIT_BY_ID[x])
        choices.push(x);
    }
    return choices;
  };
  if (Array.isArray(m.portalChoices)) {
    for (const entry of m.portalChoices.slice(0, 20)) {
      if (!isObj(entry))
        continue;
      const uid = intIn(entry.uid, 1, 1e9);
      const choices = readChoices(entry.choices);
      if (portalInHand(uid) && uid !== null && choices.length > 0)
        t.match.portalChoices.set(uid, choices);
    }
  }
  if (isObj(m.portalOffer)) {
    const uid = intIn(m.portalOffer.uid, 1, 1e9);
    const choices = readChoices(m.portalOffer.choices);
    if (portalInHand(uid) && uid !== null && choices.length > 0) {
      t.match.portalOffer = { uid, choices };
      if (!t.match.portalChoices.has(uid))
        t.match.portalChoices.set(uid, [...choices]);
    } else {
      console.warn("[torneio] save migrado: oferta de Portal aberta era inválida e foi fechada");
    }
  }
  if (Array.isArray(m.pendingPortals)) {
    const seenPending = new Set;
    for (const entry of m.pendingPortals.slice(0, 20)) {
      if (!isObj(entry))
        continue;
      const uid = intIn(entry.uid, 1, 1e9);
      if (uid === null || seenPending.has(uid) || portalInHand(uid))
        continue;
      seenPending.add(uid);
      t.match.pendingPortals.push({ uid, choices: readChoices(entry.choices) });
    }
  } else {
    const legacyPending = intIn(m.portalPending, 0, 20) ?? 0;
    for (let i = 0;i < legacyPending; i++)
      t.match.pendingPortals.push({ uid: 0, choices: [] });
  }
  t.match.levelDraft = null;
  if (Array.isArray(m.levelDraft)) {
    const draft = [];
    for (const x of m.levelDraft.slice(0, 3)) {
      if (typeof x === "string" && ITEM_BY_ID[x] && !draft.includes(x) && (x !== "mascara" || t.match.rules.classes.includes("ladina"))) {
        draft.push(x);
      }
    }
    if (draft.length > 0)
      t.match.levelDraft = draft;
  }
  let maxUid = 0;
  for (const u of [...t.match.hand, ...t.match.human.field])
    maxUid = Math.max(maxUid, u.uid);
  for (const e of t.entrants)
    for (const u of e.team)
      maxUid = Math.max(maxUid, u.uid);
  for (const p of t.match.pendingPortals)
    maxUid = Math.max(maxUid, p.uid);
  t.match.nextUid = Math.max(t.match.nextUid, maxUid + 1);
  t.nextUid = Math.max(t.nextUid, maxUid + 1);
  for (const p of t.match.pendingPortals)
    if (p.uid <= 0)
      p.uid = t.match.nextUid++;
  t.match.flushPortals();
  for (const u of t.match.hand)
    maxUid = Math.max(maxUid, u.uid);
  for (const p of t.match.pendingPortals)
    maxUid = Math.max(maxUid, p.uid);
  t.match.nextUid = Math.max(t.match.nextUid, maxUid + 1);
  t.nextUid = Math.max(t.nextUid, maxUid + 1);
  if (raw.ghost !== undefined && raw.ghost !== null) {
    if (!isObj(raw.ghost)) {
      salvageLog("ghost da rodada inválido");
    } else {
      const gv = raw.ghost;
      const gTeam = parseUnits(gv.team, 6, false, "time do ghost da rodada");
      const gRound = intIn(gv.round, 1, MAX_LIVES_ROUNDS) ?? round;
      if (!gTeam)
        salvageLog("time do ghost da rodada inválido");
      else if (gTeam.length > 0 && gRound === round) {
        const savedGhost = {
          owner: typeof gv.owner === "string" && gv.owner ? gv.owner.slice(0, 64) : undefined,
          nickname: typeof gv.nickname === "string" ? gv.nickname.slice(0, 16) : "Jogador",
          avatar: typeof gv.avatar === "string" ? gv.avatar.slice(0, 8) : "\uD83E\uDD8A",
          level: intIn(gv.level, 1, 99) ?? 1,
          round: gRound,
          rulesVersion: typeof gv.rulesVersion === "string" ? gv.rulesVersion : undefined,
          mmr: typeof gv.mmr === "number" ? gv.mmr : undefined,
          veilId: isVeilId(gv.veilId) ? gv.veilId : undefined,
          team: gTeam
        };
        const prevLastOpponent = t.lastOpponentId;
        t.applyGhost(savedGhost);
        t.lastOpponentId = prevLastOpponent;
      }
    }
  }
  t.rand = rng((seed ^ Math.imul(round * 2654435761 + t.groupRound + t.livesRound, 1)) >>> 0);
  t.match.rand = rng((seed ^ Math.imul(round, 40503)) >>> 0);
  return t;
}

// src/version.ts
var APP_VERSION = "1.3.18";

// src/main.ts
var root = document.getElementById("app");
var SESSION_KEY = "ilhas_conta";
var account = null;
var sessionPin = "";
var screen = "loading";
var authMode = "criar";
var authMsg = "";
var busy = false;
var form = { username: "", nickname: "", pin: "", avatar: AVATARS[0] };
var profileMsg = "";
var profileDraft = null;
var tour = null;
var match;
var view = "recruit";
var battle = null;
var diary = [];
var sel = null;
var drag = null;
var xpGained = 0;
var coinsGained = 0;
var levelUp = null;
var saveState = "idle";
var homeMsg = "";
var gameMsg = "";
var collTab = "loja";
var collMsg = "";
var boosterReveal = null;
var deckDraft = null;
var loadStage = "loading";
var loadTimer = null;
var ghostLoading = false;
var savedRun = null;
var runLoadDone = false;
var runSynced = false;
var runToken = 0;
var runSave = "idle";
var fighting = false;
var saveChain = Promise.resolve();
var savePending = false;
var confirmPlay = false;
var remindItems = false;
var itemOpenIdx = null;
var itemMsg = "";
var RUN_CACHE_KEY = "ilhas_run_cache_v1";
function runCacheKey(username) {
  return `${RUN_CACHE_KEY}:${username}`;
}
function cacheSavedRun(username, run) {
  if (!username)
    return;
  try {
    if (run && run.state)
      localStorage.setItem(runCacheKey(username), JSON.stringify(run));
    else
      localStorage.removeItem(runCacheKey(username));
  } catch {}
}
function readCachedRun(username) {
  if (!username)
    return null;
  try {
    const raw = localStorage.getItem(runCacheKey(username));
    if (!raw)
      return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.state || typeof parsed.state !== "object")
      return null;
    return { v: typeof parsed.v === "string" ? parsed.v : "?", at: Number(parsed.at) || 0, state: parsed.state };
  } catch {
    return null;
  }
}
function esc(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}
async function api(path, body) {
  try {
    const r = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: path === "/api/tournament/save"
    });
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: 'Servidor fora do ar. Rode "bun run server.ts".' } };
  }
}
function hue(id) {
  let h = 0;
  for (let i = 0;i < id.length; i++)
    h = (h * 31 + id.charCodeAt(i)) % 360;
  return h;
}
function artHtml(unitId, icon, _art) {
  const file = UNIT_ART[unitId];
  const img = file ? `<img src="assets/units/${file}" alt="" loading="lazy" draggable="false" onerror="this.remove()">` : "";
  return `<div class="art${file ? " has-art" : " no-art"}" style="--h:${hue(unitId)}">
    <span class="emoji">${icon}</span>${img}
  </div>`;
}
function iconHtml(name) {
  const ico = NAV_ICONS[name];
  return `<img class="ico ico-${name}" src="assets/icones/${ico.file}" alt="" draggable="false" onerror="this.replaceWith('${ico.emoji}')">`;
}
function avatarHtml(av) {
  const file = avatarArtFile(av);
  if (file)
    return `<img class="av-img" src="assets/avatares/${file}" alt="" draggable="false" onerror="this.replaceWith('${AVATARS[0]}')">`;
  return `<span class="av-emoji">${av}</span>`;
}
function avatarChoices() {
  return [...AVATARS, ...AVATAR_ART_IDS.map(avatarArtValue)];
}
function keywordsHtml(kws) {
  if (kws.length === 0)
    return "";
  return `<div class="kws">${kws.map((k) => `<span class="kw kw-${k}" title="${KEYWORD_TEXT[k]}">${KEYWORD_NAME[k]}</span>`).join("")}</div>`;
}
function classChip(id) {
  if (!id)
    return `<span class="cls cls-neutro" title="Neutro: não conta para sinergia de classe nem de raça">⚪ Neutro</span>`;
  const c = CLASS_BY_ID[id];
  return `<span class="cls cls-${c.id}" title="Classe ${c.name}">${c.icon} ${c.name}</span>`;
}
function raceChip(id) {
  if (!id)
    return "";
  const r = RACE_BY_ID[id];
  if (!r)
    return "";
  return `<span class="cls cls-${r.id}" title="Raça ${r.name}">${r.icon} ${r.name}</span>`;
}
function rarityChip(def) {
  return `<span class="rar rar-${def.rarity}" title="Raridade ${RARITY_NAME[def.rarity]}">${RARITY_NAME[def.rarity]}</span>`;
}
function abilityHtml(def) {
  if (!def.hero)
    return "";
  const label = def.hero.text.split(":")[0];
  return `<div class="hero-ability" title="${esc(def.hero.text)}">✦ ${esc(label)}</div>`;
}
function abilityTexts(def) {
  const out = [];
  for (const k of def.keywords) {
    const desc = KEYWORD_TEXT[k].split("—")[1]?.trim() ?? KEYWORD_TEXT[k];
    out.push(`${KEYWORD_NAME[k]}: ${desc}`);
  }
  if (def.cura) {
    const parts = [];
    if (def.cura.inicio)
      parts.push(`${def.cura.inicio}❤ no início do combate`);
    if (def.cura.ataque)
      parts.push(`${def.cura.ataque}❤ ao atacar`);
    if (parts.length)
      out.push(`Cura: ${parts.join(" e ")} no aliado mais ferido (não passa do HP máximo)`);
  }
  if (def.invocar) {
    const token = UNIT_BY_ID[def.invocar.unitId];
    const when = def.invocar.trigger === "morte" ? "ao morrer" : "ao jogar";
    out.push(`Invocar: ${when}, invoca ${token?.name ?? def.invocar.unitId} ${def.invocar.atk}⚔/${def.invocar.hp}❤`);
  }
  if (def.aoJogar === "gatuno")
    out.push("Ao jogar: +1⚔ permanente na partida");
  else if (def.aoJogar === "escudeiro")
    out.push("Ao jogar: concede Escudo ao aliado com menor HP");
  else if (def.aoJogar === "faisca")
    out.push("Ao jogar: causa 1 de dano a um inimigo aleatório no início do próximo combate");
  if (def.hero)
    out.push(def.hero.text);
  return out;
}
function abilityDescHtml(def) {
  const lines = abilityTexts(def);
  if (lines.length === 0)
    return "";
  return `<div class="ability-desc">${lines.map((l) => `<div>${esc(l)}</div>`).join("")}</div>`;
}
function itemChips(ids) {
  return ids.map((id) => {
    const it = ITEM_BY_ID[id];
    return `<span class="item-chip" title="${it.name}: ${it.desc}">${it.icon}</span>`;
  }).join("");
}
function authHtml() {
  const isCreate = authMode === "criar";
  const avatars = avatarChoices().map((a) => `<button type="button" class="avatar-opt ${form.avatar === a ? "on" : ""}" data-act="pick-avatar" data-v="${a}">${avatarHtml(a)}</button>`).join("");
  return `<div class="auth-wrap">
    <div class="brand big">
      <span class="codename">codinome</span>
      <b>ILHAS DO CÉU</b>
      <span class="tag">protótipo · v${APP_VERSION}</span>
    </div>
    <div class="auth-cols">
      <div class="panel auth-card">
        <div class="tabs">
          <button type="button" class="tab ${authMode === "criar" ? "on" : ""}" data-act="auth-mode" data-v="criar">Criar conta</button>
          <button type="button" class="tab ${authMode === "entrar" ? "on" : ""}" data-act="auth-mode" data-v="entrar">Entrar</button>
        </div>
        <div class="field"><label for="f-username">Nome de usuário</label>
          <input id="f-username" maxlength="16" autocomplete="username" placeholder="ex: coruja_azul" value="${esc(form.username)}">
        </div>
        ${isCreate ? `<div class="field"><label for="f-nickname">Apelido (nickname)</label>
          <input id="f-nickname" maxlength="16" placeholder="ex: Mestre das Nuvens" value="${esc(form.nickname)}">
        </div>
        <div class="field"><label>Avatar</label><div class="avatar-grid">${avatars}</div></div>` : ""}
        <div class="field"><label for="f-pin">PIN (4 números)</label>
          <input id="f-pin" maxlength="4" inputmode="numeric" type="password" placeholder="••••" value="${esc(form.pin)}">
        </div>
        ${authMsg ? `<div class="msg err">${esc(authMsg)}</div>` : ""}
        <div class="actions">
          <button class="btn primary bigbtn" data-act="auth-submit" ${busy ? "disabled" : ""}>${busy ? "Aguarde…" : isCreate ? "Criar conta" : "Entrar"}</button>
        </div>
        <p class="muted">${isCreate ? "O PIN de 4 números protege a conta neste computador." : "Digite seu usuário e PIN para voltar."}</p>
      </div>
      <div class="panel auth-card">
        ${rulesHtml()}
      </div>
    </div>
  </div>`;
}
function rulesHtml() {
  return `<h2>Como é o torneio</h2>
    <ol>
      <li><b>16 jogadores</b>: Grupo A e Grupo B, com 8 em cada grupo.</li>
      <li>Fase de grupos: todos lutam contra todos do mesmo grupo (7 rodadas). <b>Vitória = 3 pontos</b>, <b>empate = 1 ponto</b>, <b>derrota = 0</b>.</li>
      <li>Os <b>4 melhores de cada grupo</b> passam para a <b>fase de vidas</b>.</li>
      <li>Na fase de vidas cada um começa com <b>3 vidas</b>. Quem perde uma luta perde 1 vida.</li>
      <li>O último com vidas é o <b>campeão</b>. Você ganha XP e <b>moedas</b> e sobe o nível da conta.</li>
      <li>Antes da partida, o jogo sorteia <b>3 classes</b>, <b>3 raças</b> e <b>1 carta neutra</b>. A loja da partida vende só cartas do seu <b>deck</b> que obedecem a essas regras.</li>
      <li>Use as <b>moedas</b> na loja para abrir <b>boosters de ${BOOSTER_SIZE} cartas</b> e monte seu <b>deck</b> com ${DECK_SIZE} cartas.</li>
      <li>Cartas repetidas (além das ${MAX_DECK_COPIES} cópias do deck) viram <b>fragmentos</b>: ${FRAGMENTS_TEXT}. Na loja da coleção você troca fragmentos por cartas: ${FRAGMENT_COST_TEXT}.</li>
      <li><b>Partidas assíncronas</b>: ao lutar, seu time fica salvo. Outros jogadores podem enfrentar esse time depois, e você pode enfrentar o time salvo deles. Se não houver time salvo para a rodada, você luta contra um robô.</li>
    </ol>`;
}
function totalFragments(a) {
  return RARITY_ORDER.reduce((s, r) => s + (a.fragments?.[r] ?? 0), 0);
}
function fragmentsHtml(a) {
  return RARITY_ORDER.map((r) => {
    return `<div class="frag-chip rar-${r}" title="Cada cópia repetida desta raridade vira ${FRAGMENTS_PER_RARITY[r]} fragmentos">
      <span class="rar rar-${r}">${RARITY_NAME[r]}</span>
      <b>\uD83D\uDC8E ${a.fragments?.[r] ?? 0}</b>
      <small>+${FRAGMENTS_PER_RARITY[r]} por repetida</small>
    </div>`;
  }).join("");
}
function historyHtml(history) {
  if (!history || history.length === 0) {
    return `<p class="muted">Você ainda não jogou nenhum torneio. Aperte “Jogar” para começar.</p>`;
  }
  const rows = history.map((h) => {
    const d = new Date(h.at);
    const date = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    const place = h.champion ? `${iconHtml("trofeu")} #1` : `#${h.placement}`;
    const phase = h.qualified ? `Fase de vidas${h.livesWins ? ` · ${h.livesWins}V` : ""}` : "Saiu nos grupos";
    return `<tr class="${h.champion ? "me" : ""}">
        <td>${esc(date)}</td><td><b>${esc(place)}</b></td><td>${h.groupWins}V ${h.groupDraws}E</td>
        <td>${esc(phase)}</td><td>+${h.xp} XP</td><td>+${h.coins} ${iconHtml("ouro")}</td></tr>`;
  }).join("");
  return `<div class="hist-wrap"><table class="tb"><thead><tr><th>Data</th><th>Colocação</th><th>Grupos</th><th>Fase</th><th>XP</th><th>Moedas</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function brandHtml() {
  return `<div class="brand">
    <span class="codename">codinome</span>
    <b>ILHAS DO CÉU</b>
    <span class="tag">protótipo · v${APP_VERSION}</span>
  </div>`;
}
function homeHtml() {
  const a = account;
  const prog = levelProgress(a.xp);
  const hasSaved = !!(savedRun && savedRun.state);
  const confirmOverwrite = confirmPlay ? `<div class="overlay"><div class="overlay-card item-modal confirm-modal">
        <h2>Começar um torneio novo?</h2>
        <p>${hasSaved ? "Você tem um torneio salvo. Jogar agora apaga o torneio salvo e começa outro." : "Ainda estou verificando se existe um torneio salvo no servidor. Jogar agora pode apagar esse torneio."}</p>
        <div class="actions">
          <button class="btn primary" data-act="confirm-play">Sobrescrever e jogar</button>
          <button class="btn" data-act="cancel-play">Cancelar</button>
        </div>
      </div></div>` : "";
  const draft = profileDraft ?? { nickname: a.nickname, avatar: a.avatar };
  const avatars = avatarChoices().map((av) => `<button type="button" class="avatar-opt ${draft.avatar === av ? "on" : ""}" data-act="pick-profile-avatar" data-v="${av}">${avatarHtml(av)}</button>`).join("");
  const deckErr = validateDeck(a.deck, a.collection);
  const canContinue = !!savedRun && !!savedRun.state;
  return `<header>
    ${brandHtml()}
    <div class="hstats">
      <span class="pill pill-user">${avatarHtml(a.avatar)} <b>${esc(a.nickname)}</b> · Nv ${a.level}</span>
      <span class="pill" title="MMR: sobe ou cai pela colocação no torneio">⚔ MMR <b>${normalizeMmr(a.mmr)}</b></span>
      <span class="pill pill-coin">${iconHtml("ouro")} <b>${a.coins}</b> moedas</span>
      <span class="pill pill-frag">\uD83D\uDC8E <b>${totalFragments(a)}</b> fragmentos</span>
    </div>
  </header>
  <div class="home-wrap">
    <section class="panel profile-card">
      <div class="big-avatar">${avatarHtml(a.avatar)}</div>
      <div class="profile-info">
        <h1>${esc(a.nickname)}</h1>
        <div class="uname">@${esc(a.username)}</div>
        <div class="lvl-row"><span class="lvl-badge">Nível ${prog.level}</span><span class="muted">${a.xp} XP</span></div>
        <div class="xpbar"><i style="width:${Math.min(100, prog.cur / prog.need * 100)}%"></i></div>
        <div class="muted">${prog.cur} / ${prog.need} XP para o nível ${prog.level + 1}</div>
        <div class="stats-row">
          <div class="stat"><b>${a.wins}</b><span>vitórias (top 4)</span></div>
          <div class="stat"><b>${a.tournaments}</b><span>torneios</span></div>
          <div class="stat"><b>${a.coins}</b><span>moedas</span></div>
        </div>
      </div>
    </section>
    <section class="panel play-panel">
      <button class="btn primary bigbtn" data-act="play" ${deckErr ? "disabled" : ""}>▶ Jogar</button>
      ${canContinue ? `<div class="actions">
        <button class="btn primary bigbtn" data-act="continue-run">▶ Continuar torneio</button>
        <button class="btn" data-act="abandon-run">Abandonar torneio</button>
      </div>
      <p class="muted">${esc(runLabel(savedRun.state))}</p>` : ""}
      <p class="muted">Torneio com 16 jogadores: Grupos A e B (8 cada) → fase de vidas (3 ${iconHtml("vida")}).</p>
      <div class="home-menu">
        <button class="btn" data-act="open-coll" data-v="loja">${iconHtml("loja")} Loja de boosters</button>
        <button class="btn" data-act="open-coll" data-v="deck">${iconHtml("colecao")} Editar deck (${a.deck.length}/${DECK_SIZE})</button>
      </div>
      ${deckErr ? `<div class="msg err">Deck inválido: ${esc(deckErr)}</div>` : ""}
      ${homeMsg ? `<div class="msg ${homeMsg.startsWith("ok:") ? "ok" : "err"}">${esc(homeMsg.replace(/^(ok|err):/, ""))}</div>` : ""}
    </section>
    <section class="panel">
      <h2>Editar perfil</h2>
      <div class="field"><label for="p-nickname">Apelido</label>
        <input id="p-nickname" maxlength="16" value="${esc(draft.nickname)}">
      </div>
      <div class="field"><label>Avatar</label><div class="avatar-grid">${avatars}</div></div>
      ${profileMsg ? `<div class="msg ${profileMsg.startsWith("ok:") ? "ok" : "err"}">${esc(profileMsg.replace(/^(ok|err):/, ""))}</div>` : ""}
      <div class="actions">
        <button class="btn" data-act="save-profile" ${busy ? "disabled" : ""}>Salvar perfil</button>
        <button class="btn" data-act="logout">Sair</button>
      </div>
    </section>
    <section class="panel">
      <h2>Fragmentos <small>cópias repetidas viram fragmentos</small></h2>
      <p class="muted">Você guarda até ${MAX_DECK_COPIES} cópias de cada carta para o deck. A cópia repetida vira fragmentos da raridade dela. Na loja da coleção você troca fragmentos por cartas.</p>
      <div class="frag-row">${fragmentsHtml(a)}</div>
    </section>
    <section class="panel">
      <h2>Histórico de partidas <small>últimas ${a.history.length} partidas</small></h2>
      ${historyHtml(a.history)}
    </section>
    <section class="panel">
      ${rulesHtml()}
    </section>
  </div>${confirmOverwrite}`;
}
function enterAccount(acc, pin) {
  account = acc;
  sessionPin = pin;
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ username: acc.username, pin }));
  } catch {}
  form = { username: "", nickname: "", pin: "", avatar: AVATARS[0] };
  authMsg = "";
  profileMsg = "";
  profileDraft = null;
  homeMsg = "";
  collMsg = "";
  boosterReveal = null;
  deckDraft = null;
  confirmPlay = false;
  savedRun = readCachedRun(acc.username);
  runLoadDone = false;
  runSynced = false;
  screen = "home";
  render();
  loadSavedRun();
}
async function submitAuth() {
  if (busy)
    return;
  const username = form.username.trim();
  const pin = form.pin.trim();
  if (authMode === "criar") {
    const nickname = form.nickname.trim();
    const err = validateUsername(username) ?? validateNickname(nickname) ?? validatePin(pin);
    if (err) {
      authMsg = err;
      render();
      return;
    }
    busy = true;
    authMsg = "";
    render();
    const res = await api("/api/account", { username, nickname, avatar: form.avatar, pin });
    busy = false;
    if (!res.ok) {
      authMsg = String(res.data.error ?? "Não deu para criar a conta.");
      render();
      return;
    }
    enterAccount(res.data, pin);
  } else {
    if (!username || !pin) {
      authMsg = "Digite o usuário e o PIN.";
      render();
      return;
    }
    busy = true;
    authMsg = "";
    render();
    const res = await api("/api/login", { username, pin });
    busy = false;
    if (!res.ok) {
      authMsg = String(res.data.error ?? "Usuário ou PIN errado.");
      render();
      return;
    }
    enterAccount(res.data, pin);
  }
}
async function saveProfile() {
  if (!account || busy)
    return;
  const draft = profileDraft ?? { nickname: account.nickname, avatar: account.avatar };
  const err = validateNickname(draft.nickname);
  if (err) {
    profileMsg = "err:" + err;
    render();
    return;
  }
  busy = true;
  render();
  const res = await api("/api/account/profile", {
    username: account.username,
    pin: sessionPin,
    nickname: draft.nickname.trim(),
    avatar: draft.avatar
  });
  busy = false;
  if (!res.ok) {
    profileMsg = "err:" + String(res.data.error ?? "Não deu para salvar.");
    render();
    return;
  }
  account = res.data;
  profileDraft = null;
  profileMsg = "ok:Perfil salvo.";
  render();
}
function logout() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
  account = null;
  sessionPin = "";
  tour = null;
  savedRun = null;
  runLoadDone = false;
  runSynced = false;
  runToken++;
  runSave = "idle";
  savePending = false;
  fighting = false;
  battle = null;
  boosterReveal = null;
  deckDraft = null;
  homeMsg = "";
  collMsg = "";
  screen = "auth";
  authMode = "entrar";
  authMsg = "";
  profileMsg = "";
  render();
}
function play() {
  if (!account)
    return;
  const err = validateDeck(account.deck, account.collection);
  if (err) {
    homeMsg = "err:" + err;
    screen = "home";
    render();
    return;
  }
  if (playNeedsConfirm(!!(savedRun && savedRun.state)) || !runLoadDone) {
    confirmPlay = true;
    screen = "home";
    render();
    return;
  }
  startNewRun();
}
function startNewRun() {
  if (!account)
    return;
  confirmPlay = false;
  stopTimer();
  if (loadTimer !== null) {
    clearTimeout(loadTimer);
    loadTimer = null;
  }
  runToken++;
  savePending = false;
  savedRun = null;
  runLoadDone = true;
  runSynced = false;
  cacheSavedRun(account.username, null);
  const clearUser = account.username;
  const clearPin = sessionPin;
  saveChain = saveChain.then(() => api("/api/tournament/save", { username: clearUser, pin: clearPin, state: null })).then(() => {
    return;
  }).catch(() => {
    return;
  });
  homeMsg = "";
  tour = new Tournament((Date.now() ^ Math.floor(Math.random() * 4294967295)) >>> 0, {
    nickname: account.nickname,
    avatar: account.avatar,
    level: account.level
  }, account.deck);
  match = tour.match;
  diary = [];
  battle = null;
  sel = null;
  gameMsg = "";
  drag = null;
  xpGained = 0;
  coinsGained = 0;
  levelUp = null;
  saveState = "idle";
  runSave = "idle";
  fighting = false;
  ghostLoading = false;
  screen = "game";
  if (tour.veilDraftPending()) {
    tour.startNextRound();
    match = tour.match;
    view = "veil";
    render();
    persistRun();
    return;
  }
  view = "tload";
  loadStage = "loading";
  render();
  loadTimer = window.setTimeout(() => {
    loadTimer = null;
    loadStage = "ready";
    if (screen === "game" && view === "tload")
      render();
  }, 1700);
}
function chooseVeil(id) {
  if (!tour || screen !== "game" || view !== "veil")
    return;
  if (!tour.chooseVeil(id))
    return;
  stopTimer();
  if (loadTimer !== null) {
    clearTimeout(loadTimer);
    loadTimer = null;
  }
  match = tour.match;
  diary = [];
  battle = null;
  sel = null;
  gameMsg = "";
  view = "tload";
  loadStage = "loading";
  render();
  persistRun();
  loadTimer = window.setTimeout(() => {
    loadTimer = null;
    loadStage = "ready";
    if (screen === "game" && view === "tload")
      render();
  }, 1700);
}
function enterTournament() {
  if (!tour || view !== "tload" || loadStage !== "ready")
    return;
  if (tour.groupRound === 0 && tour.livesRound === 0)
    tour.startNextRound();
  view = "recruit";
  render();
  persistRun();
  loadGhost();
}
function runLabel(state) {
  const round = state?.match?.round ?? 1;
  const phase = state?.phase === "vidas" ? "Fase de vidas" : "Fase de grupos";
  return `Torneio salvo: ${phase} · rodada ${round}.`;
}
async function loadSavedRun() {
  if (!account)
    return;
  const acc = account;
  const res = await api("/api/tournament/load", { username: acc.username, pin: sessionPin });
  if (account !== acc)
    return;
  if (!res.ok) {
    console.error(`[torneio] não foi possível carregar o save (status ${res.status}): ${String(res.data.error ?? "sem resposta do servidor")}`);
    return;
  }
  const run = res.data.run;
  if (run && run.state && run.v && run.v !== APP_VERSION) {
    console.warn(`[torneio] save da versão ${run.v} será migrado para ${APP_VERSION}`);
  }
  savedRun = run && run.state ? { v: run.v ?? "?", at: run.at ?? 0, state: run.state } : null;
  cacheSavedRun(acc.username, savedRun);
  runLoadDone = true;
  runSynced = true;
  if (screen === "home")
    render();
}
function clearSavedRun() {
  savedRun = null;
  runSynced = false;
  if (!account)
    return;
  const acc = account;
  const pin = sessionPin;
  cacheSavedRun(acc.username, null);
  api("/api/tournament/save", { username: acc.username, pin, state: null });
}
function savePillText() {
  if (runSave === "saving")
    return "\uD83D\uDCBE salvando…";
  if (runSave === "error")
    return "⚠️ não salvou — tente de novo";
  if (runSave === "saved")
    return "\uD83D\uDCBE salvo";
  return "";
}
function updateSavePill() {
  const pill = document.getElementById("save-pill");
  if (pill)
    pill.textContent = savePillText();
  const btn = document.getElementById("fight-btn");
  if (btn)
    btn.disabled = fighting || ghostLoading || runSave === "saving";
  const cont = document.getElementById("continue-btn");
  if (cont)
    cont.disabled = runSave === "saving";
}
function persistRun() {
  if (!account || !tour || tour.finished)
    return Promise.resolve();
  const token = runToken;
  savePending = true;
  runSave = "saving";
  updateSavePill();
  saveChain = saveChain.then(async () => {
    if (!savePending)
      return;
    savePending = false;
    if (token !== runToken || !account || !tour || tour.finished)
      return;
    const state = saveTournamentState(tour);
    const res = await api("/api/tournament/save", {
      username: account.username,
      pin: sessionPin,
      v: APP_VERSION,
      state
    });
    if (token !== runToken)
      return;
    if (res.ok) {
      savedRun = { v: APP_VERSION, at: Date.now(), state };
      cacheSavedRun(account.username, savedRun);
      runSynced = true;
      runSave = savePending ? "saving" : "saved";
    } else {
      savedRun = null;
      runSave = "error";
    }
    updateSavePill();
  }).catch(() => {
    if (token === runToken) {
      runSave = "error";
      updateSavePill();
    }
  });
  return saveChain;
}
function commit() {
  render();
  persistRun();
}
function tryBuy(i) {
  if (match.buy(i)) {
    gameMsg = match.lastMergeBlockedReason;
    sel = null;
    commit();
    return;
  }
  gameMsg = match.buyBlockerReason(i) ?? "";
  render();
}
async function backToHome() {
  if (!account || busy)
    return;
  const t = tour;
  const token = runToken;
  if (t && !t.finished) {
    busy = true;
    await persistRun();
    busy = false;
    if (runToken !== token)
      return;
  }
  stopTimer();
  battle = null;
  ghostLoading = false;
  tour = null;
  homeMsg = runSave === "error" || !savedRun ? "err:Não deu para salvar o torneio. Tente de novo." : "ok:Torneio salvo. Use Continuar torneio para voltar.";
  screen = "home";
  render();
}
function abandonRun() {
  if (!window.confirm("Abandonar o torneio? O torneio salvo será apagado."))
    return;
  runToken++;
  savePending = false;
  runSave = "idle";
  fighting = false;
  stopTimer();
  battle = null;
  ghostLoading = false;
  tour = null;
  clearSavedRun();
  homeMsg = "ok:Torneio abandonado.";
  screen = "home";
  render();
}
async function continueTournament() {
  if (!account)
    return;
  const acc = account;
  if (savedRun && !runSynced) {
    const res = await api("/api/tournament/load", { username: acc.username, pin: sessionPin });
    if (account !== acc)
      return;
    if (res.ok) {
      const serverRun = res.data.run;
      if (serverRun && serverRun.state) {
        savedRun = { v: serverRun.v ?? "?", at: serverRun.at ?? 0, state: serverRun.state };
        cacheSavedRun(acc.username, savedRun);
        runSynced = true;
      } else {
        runSynced = false;
      }
      runLoadDone = true;
    } else {
      console.error(`[torneio] não foi possível confirmar o save (status ${res.status}); usando cache local sem sobrescrever`);
    }
    if (screen === "home")
      render();
  }
  const run = savedRun && savedRun.state ? savedRun : null;
  const t = run ? restoreTournamentState(run.state) : null;
  if (!t || t.finished) {
    console.error("[torneio] não foi possível continuar o save; motivo acima", run?.v ?? "sem save");
    homeMsg = "err:O torneio salvo não pôde ser continuado. O save foi mantido.";
    render();
    return;
  }
  stopTimer();
  if (loadTimer !== null) {
    clearTimeout(loadTimer);
    loadTimer = null;
  }
  homeMsg = "";
  tour = t;
  match = t.match;
  diary = t.resolved ? [...t.resolved.notes].reverse().slice(0, 16) : [];
  battle = null;
  sel = null;
  gameMsg = "";
  drag = null;
  xpGained = 0;
  coinsGained = 0;
  levelUp = null;
  saveState = "idle";
  runSave = "idle";
  savePending = false;
  fighting = false;
  ghostLoading = false;
  view = t.resolved ? "result" : t.veilDraftPending() ? "veil" : "recruit";
  screen = "game";
  render();
  if (runSynced)
    persistRun();
  if (view === "recruit")
    loadGhost();
}
async function loadGhost() {
  if (!account || !tour)
    return;
  const t = tour;
  if (t.humanGhost()) {
    ghostLoading = false;
    if (screen === "game" && view === "recruit")
      render();
    return;
  }
  ghostLoading = true;
  render();
  const res = await api("/api/teams/opponent", {
    username: account.username,
    pin: sessionPin,
    round: t.match.round,
    classes: t.match.rules.classes,
    races: t.match.rules.races,
    neutralId: t.match.rules.neutralId,
    lastOpponent: t.lastOpponentId
  });
  if (tour !== t)
    return;
  const applied = res.ok && res.data.team ? t.applyGhost(res.data.team) : false;
  ghostLoading = false;
  if (applied)
    persistRun();
  if (screen === "game" && view === "recruit")
    render();
}
async function submitTeam() {
  if (!account || !tour)
    return;
  const team = tour.match.human.field;
  if (!team || team.length === 0)
    return;
  await api("/api/teams/submit", {
    username: account.username,
    pin: sessionPin,
    round: tour.match.round,
    team,
    veilId: tour.human.veilId
  });
}
async function saveResult() {
  if (!account || !tour)
    return false;
  const t = tour;
  const acc = account;
  const gained = t.humanXp();
  const coins = t.humanCoins();
  xpGained = gained;
  coinsGained = coins;
  saveState = "saving";
  if (screen === "game" && view === "end")
    render();
  const before = acc.level;
  const res = await api("/api/account/result", {
    username: acc.username,
    pin: sessionPin,
    tournamentId: `t${t.seed}`,
    summary: t.humanSummary(),
    placement: t.placement
  });
  const saved = res.data.account;
  if (res.ok && saved && saved.username) {
    account = saved;
    levelUp = account.level > before ? account.level : null;
    saveState = "saved";
  } else {
    saveState = "error";
  }
  if (screen === "game" && view === "end")
    render();
  return saveState === "saved";
}
function submitFinalResult() {
  if (saveState === "saving")
    return;
  saveState = "saving";
  if (screen === "game" && view === "end")
    render();
  saveResult().then((ok) => {
    if (ok)
      clearSavedRun();
    if (screen === "game" && view === "end")
      render();
  });
}
function headerHtml() {
  const t = tour;
  const h = t.human;
  const acc = account;
  let phasePill;
  if (t.phase === "grupos") {
    phasePill = `<span class="pill">Grupo ${h.group} · R${t.groupRound}/${GROUP_ROUNDS}</span><span class="pill pill-pts">\uD83C\uDFC5 <b>${h.points}</b> pts</span>`;
  } else if (t.phase === "vidas") {
    phasePill = `<span class="pill">Fase de vidas · R${t.livesRound}</span><span class="pill pill-heart">${iconHtml("vida")} <b>${h.lives}</b> vidas</span>`;
  } else {
    phasePill = `<span class="pill">Torneio encerrado</span>`;
  }
  return `<header>
    ${brandHtml()}
    <div class="hstats">
      ${acc ? `<span class="pill pill-user">${avatarHtml(acc.avatar)} <b>${esc(acc.nickname)}</b> · Nv ${acc.level}</span>` : ""}
      ${acc ? `<span class="pill" title="MMR: sobe ou cai pela colocação no torneio">⚔ MMR <b>${normalizeMmr(acc.mmr)}</b></span>` : ""}
      ${phasePill}
      <span class="pill">Rodada <b>${match.round}</b></span>
      <span class="pill">Loja Nv <b>${match.shopLevel()}</b></span>
      <span class="pill pill-gold">${iconHtml("ouro")} <b>${match.gold}</b></span>
    </div>
  </header>${veilHudHtml()}`;
}
function veilHudHtml() {
  const t = tour;
  const veil = t ? veilById(t.human.veilId) : null;
  if (!t || !veil)
    return "";
  const stat = t.phase === "grupos" ? `\uD83C\uDFC5 <b>${t.human.points}</b> pts` : t.phase === "vidas" ? `${iconHtml("vida")} <b>${t.human.lives}</b> vidas` : "";
  return `<div class="veil-hud">
    <span class="veil-portrait">${avatarHtml(veil.avatar)}</span>
    <div class="veil-info">
      <span class="veil-name">Veil · <b>${esc(veil.name)}</b></span>
      ${stat ? `<span class="veil-stat">${stat}</span>` : ""}
    </div>
  </div>`;
}
function veilDraftHtml() {
  const t = tour;
  if (!t)
    return "";
  const groupNames = new Map([
    ...CLASSES.map((c) => [c.id, c.name]),
    ...DRAFT_RACES.map((r) => [r.id, r.name])
  ]);
  const cards = t.veilDraft.map((id) => {
    const veil = VEIL_BY_ID[id];
    if (!veil)
      return "";
    const groups = veil.groups.map((g) => `<span class="veil-group">${esc(groupNames.get(g) ?? g)}</span>`).join("");
    return `<button type="button" class="veil-card" data-act="pick-veil" data-v="${esc(veil.id)}">
        ${avatarHtml(veil.avatar)}
        <b class="veil-card-name">${esc(veil.name)}</b>
        <span class="veil-card-groups">${groups}</span>
      </button>`;
  }).join("");
  return `<header>${brandHtml()}<div class="hstats"><span class="pill">${iconHtml("luta")} Draft de Veils</span></div></header>
  <div class="overlay"><div class="overlay-card veil-draft">
    <h1>Escolha seu Veil</h1>
    <p class="muted">Você leva 1 Veil para este torneio. A oferta é fixa pelo torneio e não muda ao recarregar a página.</p>
    <div class="veil-draft-row">${cards}</div>
  </div></div>`;
}
function opponentBarHtml() {
  const t = tour;
  const h = t.human;
  const opp = t.humanOpponent();
  const ghost = t.humanGhost();
  const phaseTxt = t.phase === "grupos" ? `Grupo ${h.group} · Rodada ${t.groupRound} de ${GROUP_ROUNDS}` : `Fase de vidas · Rodada ${t.livesRound}`;
  const myTxt = t.phase === "grupos" ? `${h.points} pts · ${h.wins}V ${h.draws}E ${h.losses}D` : `${h.lives} ${iconHtml("vida")} de ${LIVES}`;
  const oppTxt = opp ? t.phase === "grupos" ? `${opp.points} pts` : `${opp.lives} ${iconHtml("vida")}` : "";
  return `<div class="opp-bar">
    <span class="pill">${phaseTxt}</span>
    <span class="pill pill-me">${avatarHtml(account?.avatar ?? "\uD83D\uDE42")} <b>${esc(h.name)}</b> · ${myTxt}</span>
    ${ghostLoading ? `<span class="pill pill-foe">\uD83C\uDF10 Buscando adversário…</span>` : ghost ? `<span class="pill pill-foe">vs ${avatarHtml(ghost.avatar)} <b>${esc(ghost.nickname)}</b> · \uD83C\uDF10 time de jogador</span>` : opp ? `<span class="pill pill-foe">vs ${avatarHtml(opp.avatar)} <b>${esc(opp.name)}</b>${oppTxt ? ` · ${oppTxt}` : ""}</span>` : `<span class="pill">Você descansa nesta rodada</span>`}
  </div>`;
}
function tournamentHtml() {
  const t = tour;
  if (!t)
    return "";
  if (t.phase === "grupos") {
    const table = (g) => {
      const rank = t.standing(g);
      const rows = rank.map((e, i) => `<tr class="${e.human ? "me" : ""} ${i < QUALIFY_PER_GROUP ? "qual" : ""}">
            <td>${i + 1}</td><td class="tn">${avatarHtml(e.avatar)} ${esc(e.name)}</td><td>${e.wins}</td><td>${e.draws}</td><td>${e.losses}</td><td><b>${e.points}</b></td></tr>`).join("");
      return `<div class="grp"><h3 class="syn-sub">Grupo ${g} <small>top ${QUALIFY_PER_GROUP} passam</small></h3>
        <table class="tb"><thead><tr><th>#</th><th>Participante</th><th>V</th><th>E</th><th>D</th><th>Pts</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    };
    return `<section class="panel">
      <h2>Torneio <small>vitória 3 pts · empate 1 pt · derrota 0</small></h2>
      ${table("A")}${table("B")}
    </section>`;
  }
  if (t.phase === "vidas") {
    const alive = t.livesStanding();
    const rows = alive.map((e, i) => `<tr class="${e.human ? "me" : ""}">
          <td>${i + 1}</td><td class="tn">${avatarHtml(e.avatar)} ${esc(e.name)}</td><td>${Array.from({ length: e.lives }, () => iconHtml("vida")).join("")}</td></tr>`).join("");
    const out = t.entrants.filter((e) => !e.alive && e.placement >= 2 && e.placement <= QUALIFY_PER_GROUP * 2).sort((a, b) => b.placement - a.placement);
    const outRows = out.map((e) => `<tr class="out"><td>#${e.placement}</td><td class="tn">${avatarHtml(e.avatar)} ${esc(e.name)}</td></tr>`).join("");
    return `<section class="panel">
      <h2>Fase de vidas <small>${LIVES} vidas cada · quem perde perde 1 vida</small></h2>
      <table class="tb"><thead><tr><th>#</th><th>Participante</th><th>Vidas</th></tr></thead><tbody>${rows}</tbody></table>
      ${outRows ? `<h3 class="syn-sub">Eliminados</h3><table class="tb"><tbody>${outRows}</tbody></table>` : ""}
    </section>`;
  }
  return "";
}
function shopCardHtml(i) {
  const id = match.shop[i];
  const frozen = !!match.frozen[i];
  const freezeBtn = `<button class="btn tiny" data-act="freeze" data-i="${i}">${frozen ? "\uD83D\uDD25 Descongelar" : `${iconHtml("congelar")} Congelar`}</button>`;
  if (!id) {
    return `<div class="card empty${frozen ? " frozen" : ""}">
      <span class="empty-txt">${frozen ? "vendido · congelado" : "vendido"}</span>
      ${freezeBtn}
    </div>`;
  }
  const def = UNIT_BY_ID[id];
  const canAfford = match.gold >= SHOP_CARD_COST;
  return `<div class="card draggable rar-${def.rarity}${frozen ? " frozen" : ""}" draggable="true" data-drag="shop" data-i="${i}">
    ${artHtml(id, def.icon, def.art)}
    <div class="cname">${def.name}${frozen ? ` ${iconHtml("congelar")}` : ""}</div>
    <div class="meta"><span class="lvl">Nv ${def.cost}</span>${rarityChip(def)}${classChip(def.cls)}${raceChip(def.race)}</div>
    <div class="cstats"><span class="atk">⚔ ${def.atk}</span><span class="hp">❤ ${def.hp}</span></div>
    ${keywordsHtml(def.keywords)}
    ${abilityHtml(def)}
    ${abilityDescHtml(def)}
    <button class="btn buy" data-act="buy" data-i="${i}" ${canAfford ? "" : "disabled"}>Comprar ${iconHtml("ouro")}${SHOP_CARD_COST}</button>
    ${freezeBtn}
  </div>`;
}
function fieldHtml() {
  const cards = [];
  const field = match.human.field;
  for (let i = 0;i < FIELD_SIZE; i++) {
    const inst = field[i];
    const selCls = sel?.kind === "field" && sel.index === i ? " selected" : "";
    if (!inst) {
      cards.push(`<div class="card empty slot${selCls}" data-act="slot" data-drop="field" data-i="${i}">
        <span class="pos">${i + 1}</span><span class="empty-txt">vazio</span>
      </div>`);
      continue;
    }
    const def = UNIT_BY_ID[inst.unitId];
    const f = makeFighter(inst);
    const sb = synergyBonusFor(field, inst);
    const ownItems = inst.items ?? [];
    const itemsHtml = ownItems.length ? `<div class="item-chips">${ownItems.map((id, k) => {
      const it = ITEM_BY_ID[id];
      return `<button type="button" class="btn tiny item-chip-btn" draggable="false" data-act="unequip-item" data-i="${i}" data-k="${k}" title="Desequipar ${esc(it.name)} e devolver para a bandeja" ${fighting ? "disabled" : ""}>${it.icon}<span class="item-x">×</span></button>`;
    }).join("")}</div>` : "";
    cards.push(`<div class="card onfield draggable rar-${def.rarity}${selCls}" draggable="true" data-drag="field" data-drop="field" data-i="${i}" data-act="pick-field">
      <span class="pos">${i + 1}</span>
      ${artHtml(inst.unitId, def.icon, def.art)}
      <div class="cname">${def.name}${inst.stars > 1 ? ` <span class="stars">${"★".repeat(inst.stars)}</span>` : ""}</div>
      <div class="meta"><span class="lvl">Nv ${def.cost}</span>${rarityChip(def)}${classChip(f.cls)}${raceChip(f.race)}</div>
      <div class="cstats"><span class="atk">⚔ ${f.atk + sb.atk}${sb.atk ? `<span class="delta"> (+${sb.atk})</span>` : ""}</span><span class="hp">❤ ${f.hp + sb.hp}${sb.hp ? `<span class="delta"> (+${sb.hp})</span>` : ""}</span></div>
      ${keywordsHtml(f.keywords)}
      ${abilityHtml(def)}
      ${abilityDescHtml(def)}
      ${itemsHtml}
      <div class="move-btns">
        <button class="btn tiny" data-act="field-left" data-i="${i}" ${i === 0 ? "disabled" : ""} title="Mover para a esquerda">◀</button>
        <button class="btn tiny" data-act="field-right" data-i="${i}" ${i >= field.length - 1 ? "disabled" : ""} title="Mover para a direita">▶</button>
      </div>
      <button class="btn tiny" data-act="sell-field" data-i="${i}">Vender ${iconHtml("ouro")}${sellGoldFor(inst.stars)}</button>
    </div>`);
  }
  return cards.join("");
}
function handCardHtml(inst, i) {
  if (inst.unitId === PORTAL_ID) {
    return `<div class="card onhand portal-card">
      <div class="art no-art"><span class="emoji">${iconHtml("portal")}</span></div>
      <div class="cname">Portal</div>
      <div class="meta"><span class="lvl">Especial</span></div>
      <div class="item-desc">Use para escolher 1 entre 3 cartas elegíveis da partida.</div>
      <button class="btn tiny" data-act="use-portal" data-i="${i}">Usar Portal</button>
      <button class="btn tiny" data-act="discard-portal" data-i="${i}" ${fighting ? "disabled" : ""} title="Descarta o Portal e soma 1 de ouro nesta rodada">Descartar por 1 de ouro</button>
    </div>`;
  }
  const def = UNIT_BY_ID[inst.unitId];
  const f = makeFighter(inst);
  const selCls = sel?.kind === "hand" && sel.index === i ? " selected" : "";
  const handSyn = synergyBonusFor([...match.human.field, inst], inst);
  return `<div class="card onhand draggable rar-${def.rarity}${selCls}" draggable="true" data-drag="hand" data-i="${i}" data-act="pick-hand">
    ${artHtml(inst.unitId, def.icon, def.art)}
    <div class="cname">${def.name}${inst.stars > 1 ? ` <span class="stars">${"★".repeat(inst.stars)}</span>` : ""}</div>
    <div class="meta"><span class="lvl">Nv ${def.cost}</span>${rarityChip(def)}${classChip(f.cls)}${raceChip(f.race)}</div>
    <div class="cstats"><span class="atk">⚔ ${f.atk}${handSyn.atk ? `<span class="delta"> (+${handSyn.atk})</span>` : ""}</span><span class="hp">❤ ${f.hp}${handSyn.hp ? `<span class="delta"> (+${handSyn.hp})</span>` : ""}</span></div>
    ${keywordsHtml(f.keywords)}
    ${abilityHtml(def)}
    ${abilityDescHtml(def)}
    ${f.items.length ? `<div class="item-chips">${itemChips(f.items)}</div>` : ""}
    <button class="btn tiny" data-act="sell-hand" data-i="${i}">Vender ${iconHtml("ouro")}${sellGoldFor(inst.stars)}</button>
  </div>`;
}
function handHtml() {
  const cards = [];
  for (let i = 0;i < HAND_SIZE; i++) {
    const inst = match.hand[i];
    if (inst)
      cards.push(handCardHtml(inst, i));
    else
      cards.push(`<div class="card empty"><span class="empty-txt">mão vazia</span></div>`);
  }
  return cards.join("");
}
function itemsTrayHtml() {
  if (match.items.length === 0) {
    return `<section class="panel items-tray empty-tray">
      <span class="tray-title">Itens</span>
      <span class="muted">Sem itens. Funda 3 cópias ★★★ e ganhe uma Máscara (Sombra) ou um Bônus.</span>
    </section>`;
  }
  const chips = match.items.map((id, i) => {
    const it = ITEM_BY_ID[id];
    const selCls = sel?.kind === "item" && sel.index === i ? " selected" : "";
    return `<button type="button" class="btn tray-item draggable${selCls}" draggable="true" data-drag="item" data-i="${i}" data-act="pick-item">
        <span class="item-icon">${it.icon}</span>${esc(it.name)}
      </button>`;
  }).join("");
  return `<section class="panel items-tray">
    <span class="tray-title">Itens (${match.items.length}) — toque para ver e equipar</span>
    <div class="tray-items">${chips}</div>
  </section>`;
}
function itemModalHtml() {
  const i = itemOpenIdx;
  if (i === null)
    return "";
  const id = match.items[i];
  const it = id ? ITEM_BY_ID[id] : null;
  if (!it)
    return "";
  const options = match.human.field.map((inst, fi) => {
    const def = UNIT_BY_ID[inst.unitId];
    const blocked = match.equipBlockerReason(i, fi);
    const meta = `${def.name}${(inst.items ?? []).length ? ` · ${itemChips(inst.items ?? [])}` : ""}`;
    return `<div class="modal-equip-option">
        <button type="button" class="btn modal-equip-btn" data-act="equip-modal-item" data-i="${fi}" ${blocked ? "disabled" : ""}>
          Equipar em ${esc(def.name)} <span class="muted">${blocked ? "Indisponível" : meta}</span>
        </button>
        ${blocked ? `<div class="msg err item-block-reason" role="alert">${esc(blocked)}</div>` : ""}
      </div>`;
  }).join("");
  return `<div class="overlay"><div class="overlay-card item-modal">
    <h2><span class="item-icon">${it.icon}</span> ${esc(it.name)}</h2>
    <p class="item-modal-desc">${esc(it.desc)}</p>
    <p class="item-modal-hint">Escolha a unidade do campo. Também dá para arrastar o item direto para a carta.</p>
    ${itemMsg ? `<div class="msg err item-modal-msg">${esc(itemMsg)}</div>` : ""}
    ${match.human.field.length ? `<div class="modal-equip-list">${options}</div>` : `<p class="muted">Coloque uma unidade no campo para equipar este item.</p>`}
    <div class="actions"><button class="btn" data-act="close-item-modal">Fechar</button></div>
  </div></div>`;
}
function fightReminderHtml() {
  const n = match.items.length;
  const names = match.items.map((id) => ITEM_BY_ID[id]?.name ?? id).join(", ");
  const plan = match.autoEquipPlan();
  const planHtml = plan.length ? `<ul class="item-plan">${plan.map((step) => {
    const it = ITEM_BY_ID[step.itemId];
    const inst = match.human.field[step.fieldIdx];
    const def = inst ? UNIT_BY_ID[inst.unitId] : null;
    return `<li>${it?.icon ?? ""} <b>${esc(it?.name ?? step.itemId)}</b> → ${esc(def?.name ?? "unidade")} (espaço ${step.fieldIdx + 1})</li>`;
  }).join("")}</ul>` : `<p class="muted">Nenhum item tem unidade compatível agora; eles continuarão na bandeja.</p>`;
  const left = n - plan.length;
  return `<div class="overlay"><div class="overlay-card item-modal confirm-modal">
    <h2>Você tem ${n} ${n === 1 ? "item" : "itens"} sem equipar</h2>
    <p>Itens na bandeja: <b>${esc(names)}</b>. Itens não equipados não ajudam no combate.</p>
    <p><b>Equipar agora vai equipar:</b></p>
    ${planHtml}
    ${left > 0 ? `<p class="muted">${left} ${left === 1 ? "item ficará" : "itens ficarão"} na bandeja (sem unidade compatível ou sem espaço).</p>` : ""}
    <div class="actions">
      <button class="btn primary" data-act="reminder-equip">Equipar agora${plan.length ? ` (${plan.length})` : ""}</button>
      <button class="btn" data-act="reminder-fight">Lutar mesmo assim</button>
      <button class="btn" data-act="reminder-cancel">Voltar</button>
    </div>
  </div></div>`;
}
function synergyHtml() {
  const syn = synergyPanelFor(match.human.field, match.rules);
  const row = (s) => {
    const tiers = s.tiers.map((t, k) => `<div class="syn-tier ${s.tier >= k ? "on" : ""}"><b>${t.need}</b> — ${t.text}</div>`).join("");
    const goal = s.tier >= 0 ? s.tiers[1].need : s.tiers[0].need;
    return `<div class="syn ${s.tier >= 0 ? "on" : ""}">
      <div class="syn-head"><span class="cls cls-${s.id}" title="${s.kind === "classe" ? "Classe" : "Raça"} ${s.name}">${s.icon} ${s.name}</span><span class="syn-count">${s.count}/${goal}</span></div>
      ${tiers}
    </div>`;
  };
  const classes = syn.filter((s) => s.kind === "classe").map(row).join("");
  const races = syn.filter((s) => s.kind === "raca").map(row).join("");
  return `<section class="panel">
    <h2>Sinergias <small>unidades no campo</small></h2>
    <h3 class="syn-sub">Classes</h3>
    <div class="syn-list">${classes}</div>
    <h3 class="syn-sub">Raças</h3>
    <div class="syn-list">${races}</div>
  </section>`;
}
function helperHtml() {
  const artNames = UNITS.map((u) => u.name).join(", ");
  const kws = [
    ...Object.keys(KEYWORD_TEXT).map((k) => `<li><b>${KEYWORD_NAME[k]}</b> — ${KEYWORD_TEXT[k].split("—")[1].trim()}</li>`),
    ...Object.values(ABILITY_TEXT).map((t) => {
      const [name, ...rest] = t.split("—");
      return `<li><b>${name.trim()}</b> — ${rest.join("—").trim()}</li>`;
    })
  ].join("");
  const r = match.rules;
  const ruleCls = CLASSES.filter((c) => r.classes.includes(c.id)).map((c) => `<span class="cls cls-${c.id}">${c.icon} ${c.name}</span>`).join("");
  const ruleRaces = DRAFT_RACES.filter((x) => r.races.includes(x.id)).map((x) => `<span class="cls cls-${x.id}">${x.icon} ${x.name}</span>`).join("");
  const ndef = UNIT_BY_ID[r.neutralId];
  const rulesPanel = `<section class="panel">
    <h2>Regras da partida <small>3 classes · 3 raças · 1 neutra</small></h2>
    <div class="chips-line">${ruleCls}</div>
    <div class="chips-line">${ruleRaces}</div>
    <div class="chips-line"><span class="cls cls-neutro">${ndef.icon} ${ndef.name}</span></div>
    <p class="muted">A loja vende cartas do seu deck que obedecem a estas regras. A partir do nível da carta, heróis neutros também aparecem na loja.</p>
  </section>`;
  const heroRows = HEROES.map((h) => `<li><b>${h.icon} ${h.name}</b> (Nv ${h.cost} · ${RARITY_NAME[h.rarity]}) — ${esc(h.hero.text)}</li>`).join("");
  const heroesPanel = `<section class="panel">
    <h2>Heróis <small>1 habilidade por herói</small></h2>
    <ul>${heroRows}</ul>
  </section>`;
  return `<aside class="side">
    ${tournamentHtml()}
    ${rulesPanel}
    ${heroesPanel}
    ${synergyHtml()}
    <section class="panel">
      <h2>Como jogar</h2>
      <ol>
        <li>Você começa a rodada 1 com \uD83E\uDE99${goldForRound(1)}. O ouro é da rodada: a rodada 1 dá \uD83E\uDE993, cada rodada seguinte dá +\uD83E\uDE991 até o teto de \uD83E\uDE9910, e a sobra <b>não acumula</b> para a próxima. Vendas e bônus da rodada somam normalmente. Compre cartas na loja (só aparecem cartas do seu deck liberadas pelas regras da partida). A carta vai para a <b>mão</b>.</li>
        <li>Toda carta da loja custa \uD83E\uDE99${SHOP_CARD_COST}, qualquer que seja o nível da carta. A loja <b>não sobe sozinha</b>: use o botão <b>Subir loja</b> (Nv 2 = \uD83E\uDE994, Nv 3 = \uD83E\uDE996, Nv 4 = \uD83E\uDE998, Nv 5 = \uD83E\uDE9910). A cada rodada sem subir, o custo do próximo upgrade cai \uD83E\uDE991, até \uD83E\uDE990; ao subir, o desconto zera para o próximo nível. <b>Loja Nv 1</b> só tem cartas Nv 1; <b>Nv 2</b> mistura Nv 1 e Nv 2; assim até o Nv 5. Ao subir de nível, você escolhe 1 entre 3 itens.</li>
        <li>O botão <b>Atualizar loja</b> troca as 5 cartas por outras, custa \uD83E\uDE99${REFRESH_COST} e não tem limite por rodada. Ele também descongela a loja. Use <b>Congelar</b> em um espaço da loja para guardar a carta (ou o espaço vendido/vazio) para a próxima rodada; slots congelados descongelam sozinhos no início da rodada seguinte.</li>
        <li>Arraste cartas da mão para o <b>campo</b> (6 espaços). Use ◀ ▶ ou arraste para reordenar os espaços. Atacam da esquerda para a direita.</li>
        <li>3 cópias iguais viram uma unidade com +1★. Fusão para ★★ dá um <b>Portal</b>; fusão para ★★★ dá um item: \uD83C\uDFAD <b>Máscara</b> (para Sombra) ou um <b>Bônus</b>.</li>
        <li>Use o <b>Portal</b> para escolher 1 entre 3 cartas elegíveis da partida. A carta entra na mão e funde na hora se completar trio. Fechar a escolha não consome o Portal. As 3 opções ficam travadas ao gerar o Portal: fechar, reabrir ou recarregar a página mostra as mesmas opções. Dá para descartar o Portal por \uD83E\uDE991 de ouro, menos durante o combate. Sem espaço na mão, o Portal fica pendente e entra sozinho quando abrir espaço.</li>
        <li>Arraste o item para uma unidade do campo para equipar.</li>
        <li>Venda cartas por \uD83E\uDE99${sellGoldFor(1)} (★), \uD83E\uDE99${sellGoldFor(2)} (★★) ou \uD83E\uDE99${sellGoldFor(3)} (★★★).</li>
        <li><b>Sinergias</b>: cada carta tem <b>classe</b> e <b>raça</b>. 2 ou 4 unidades da mesma classe ou da mesma raça no campo dão bônus. O painel mostra só as classes e raças das regras da partida. As cartas no campo mostram o valor final com sinergia e o bônus em verde, ex.: ⚔ 9 (+4); o log de combate registra cada sinergia ativada dos dois lados. A <b>Lâmina de Aluguel</b> é neutra: não conta para sinergia.</li>
        <li>Aperte <b>Pronto — Lutar!</b>. Na fase de grupos: vitória = 3 pts, empate = 1 pt, derrota = 0. Os 4 melhores de cada grupo vão para a fase de vidas (3 ❤). Na fase de vidas, quem perde perde 1 vida.</li>
        <li><b>Partidas assíncronas</b>: quando você luta, seu time fica salvo no servidor. Outros jogadores podem enfrentar esse time depois (aparece “\uD83C\uDF10 time de jogador”). Você também enfrenta times salvos de outros jogadores; sem time salvo na rodada, o adversário é um robô.</li>
      </ol>
      <h2>Palavras-chave</h2>
      <ul>${kws}</ul>
    </section>
    <section class="panel">
      <h2>Diário</h2>
      <div class="diary">${diary.length ? diary.map((n) => `<div>${n}</div>`).join("") : '<div class="muted">As lutas dos robôs aparecem aqui.</div>'}</div>
    </section>
    <section class="panel">
      <h2>Suas artes</h2>
      <p class="muted">Suas imagens em <code>public/assets/units/</code> aparecem nas cartas. A carta usa a arte da própria carta, ou a arte de outra carta do mesmo tema (PNG, JPG ou WebP, 3:4). Sem arte, aparece o emoji.</p>
      <p class="ids">${esc(artNames)}</p>
    </section>
  </aside>`;
}
function levelDraftHtml() {
  const draft = match.levelDraft;
  if (!draft)
    return "";
  const cards = draft.map((id) => {
    const it = ITEM_BY_ID[id];
    return `<button type="button" class="item-card" data-act="pick-level-item" data-v="${it.id}">
        <div class="item-top"><span class="item-icon">${it.icon}</span><b>${it.name}</b></div>
        <div class="item-desc">${it.desc}</div>
      </button>`;
  }).join("");
  return `<div class="overlay"><div class="overlay-card level-draft">
    <h1>Loja subiu para o nível ${match.shopLevel()}!</h1>
    <p>Escolha 1 item para guardar.</p>
    <div class="draft-row">${cards}</div>
  </div></div>`;
}
function portalOfferHtml() {
  const offer = match.portalOffer;
  if (!offer)
    return "";
  const cards = offer.choices.map((id) => {
    const def = UNIT_BY_ID[id];
    const f = makeFighter({ uid: 0, unitId: id, stars: 1 });
    return `<button type="button" class="card pick-card rar-${def.rarity}" data-act="pick-portal-card" data-v="${id}">
        ${artHtml(id, def.icon, def.art)}
        <div class="cname">${def.name}</div>
        <div class="meta"><span class="lvl">Nv ${def.cost}</span>${rarityChip(def)}${classChip(f.cls)}${raceChip(f.race)}</div>
        <div class="cstats"><span class="atk">⚔ ${f.atk}</span><span class="hp">❤ ${f.hp}</span></div>
        ${keywordsHtml(f.keywords)}
        ${abilityDescHtml(def)}
      </button>`;
  }).join("");
  return `<div class="overlay"><div class="overlay-card level-draft portal-modal">
    <h1>${iconHtml("portal")} Portal</h1>
    <p>Escolha 1 entre 3 cartas elegíveis da partida. A carta entra na mão e funde na hora se completar trio.</p>
    <div class="draft-row portal-row">${cards}</div>
    <div class="actions"><button class="btn" data-act="cancel-portal">Fechar sem usar</button></div>
  </div></div>`;
}
function recruitHtml() {
  const canRefresh = match.canRefresh();
  const upgCost = match.upgradeCost();
  const maxLvl = match.shopLevel() >= 5;
  const canUpg = match.canUpgrade();
  const upgTxt = maxLvl ? "Loja no nível máximo" : `Subir loja ${iconHtml("ouro")}${upgCost}${match.upgradeDiscount > 0 ? ` (base ${iconHtml("ouro")}${UPGRADE_BASE_COST[match.shopLevel() + 1]} - desconto ${iconHtml("ouro")}${match.upgradeDiscount})` : ""}`;
  return `${headerHtml()}
  ${match.portalOffer ? portalOfferHtml() : match.levelDraft ? levelDraftHtml() : ""}
  ${itemOpenIdx !== null ? itemModalHtml() : ""}
  ${remindItems ? fightReminderHtml() : ""}
  <div class="layout">
    <main>
      ${itemsTrayHtml()}
      <section class="panel">
        ${opponentBarHtml()}
        <h2>Loja <small>Loja Nv ${match.shopLevel()} · cartas até Nv ${match.shopLevel()} · cada carta custa ${iconHtml("ouro")}${SHOP_CARD_COST} · comprar manda a carta para a MÃO (${match.hand.length}/${HAND_SIZE})</small></h2>
        <div class="shop-x">
          <span class="pill pill-gold shop-gold">${iconHtml("ouro")} <b>${match.gold}</b> ouro da rodada</span>
          <button class="btn" data-act="upgrade-shop" ${canUpg ? "" : "disabled"} title="Sobe a loja 1 nível. O custo cai 1 de ouro a cada rodada sem subir (mínimo 0) e zera o desconto ao subir.">${upgTxt}</button>
          <button class="btn" data-act="refresh" ${canRefresh ? "" : "disabled"} title="Troca as 5 cartas da loja por outras e descongela a loja. Custa ${match.refreshCost()} de ouro.">${iconHtml("reroll")} Atualizar loja ${iconHtml("ouro")}${match.refreshCost()}</button>
        </div>
        ${gameMsg ? `<div class="msg err">${esc(gameMsg)}</div>` : ""}
        ${match.gold < SHOP_CARD_COST && match.shop.some((id) => !!id) ? `<div class="msg err">Ouro insuficiente: cada carta custa ${SHOP_CARD_COST} de ouro.</div>` : ""}
        <div class="shop-row">${[0, 1, 2, 3, 4].map(shopCardHtml).join("")}</div>
      </section>
      <section class="panel">
        <h2>Seu campo <small>6 espaços · atacam da esquerda para a direita (1 → 6)</small></h2>
        <div class="field-row" data-drop="field" data-i="${FIELD_SIZE}">${fieldHtml()}</div>
        <div class="actions">
          <button class="btn primary" id="fight-btn" data-act="fight" ${fighting || ghostLoading || runSave === "saving" ? "disabled" : ""}>${fighting ? "Lutando…" : `${iconHtml("luta")} Pronto — Lutar!`}</button>
          <span class="pill" id="save-pill">${savePillText()}</span>
          <button class="btn" data-act="back-home" ${busy ? "disabled" : ""}>${iconHtml("home")} Voltar ao início</button>
          <button class="btn" data-act="abandon-run" ${busy ? "disabled" : ""}>Abandonar torneio</button>
        </div>
      </section>
      <section class="panel">
        <h2>Sua mão <small>${HAND_SIZE} espaços · arraste para o campo, ou toque na carta e depois no espaço</small>${match.portalPending > 0 ? ` <span class="pill pill-coin">${iconHtml("portal")} Portal pendente x${match.portalPending} — libere espaço</span>` : ""}</h2>
        <div class="hand-row" data-drop="hand">${handHtml()}</div>
      </section>
    </main>
    ${helperHtml()}
  </div>`;
}
function hpPct(f) {
  if (f.maxHp <= 0)
    return 0;
  return Math.max(0, Math.min(100, Math.max(0, f.hp) / f.maxHp * 100));
}
function fighterHtml(side, f) {
  const dead = f.hp <= 0;
  const status = dead ? "" : f.escudo ? `<span class="kw kw-escudo">${iconHtml("escudo")}${KEYWORD_NAME.escudo}</span>` : "";
  return `<div class="bfighter ${dead ? "dead" : ""}" id="bf-${side}-${f.uid}">
    ${artHtml(f.unitId, f.icon, f.art)}
    <div class="hpbar"><i style="width:${hpPct(f)}%"></i></div>
    <div class="cname">${f.name}${f.stars > 1 ? ` <span class="stars">${"★".repeat(f.stars)}</span>` : ""}</div>
    <div class="cmeta">${classChip(f.cls)}${raceChip(f.race)}${itemChips(f.items)}</div>
    <div class="cstats"><span class="atk">⚔ ${f.atk}</span><span class="hp">❤ <span class="hp-val">${Math.max(0, f.hp)}</span></span></div>
    <div class="escudo-slot">${status}</div>
  </div>`;
}
function myVeilBadgeHtml() {
  const veil = tour ? veilById(tour.human.veilId) : null;
  return veil ? ` <span class="veil-badge">${esc(veil.name)}</span>` : "";
}
function foeVeilBadgeHtml() {
  const g = tour ? tour.humanGhost() : null;
  const veil = g ? veilById(g.veilId) : null;
  return veil ? ` <span class="veil-badge">${esc(veil.name)}</span>` : "";
}
function battleHtml() {
  if (!battle)
    return "";
  const b = battle;
  const listA = b.result.startA;
  const listB = b.result.startB;
  const empty = `<div class="bfighter empty"><span class="empty-txt">sem unidades</span></div>`;
  return `${headerHtml()}
  <div class="overlay">
    <div class="overlay-card">
      <div class="bhead">
        <span class="side-name foe-name">${b.opponent}${foeVeilBadgeHtml()}</span>
        <span class="vs">vs</span>
        <span class="side-name you-name">${avatarHtml(account?.avatar ?? "")} ${esc(tour?.human.name ?? "Você")}${myVeilBadgeHtml()}</span>
      </div>
      <div class="bteam" id="team-b">${listB.length ? listB.map((f) => fighterHtml("b", f)).join("") : empty}</div>
      <div class="log" id="battle-log"><div class="muted">A luta começa…</div></div>
      <div class="bteam" id="team-a">${listA.length ? listA.map((f) => fighterHtml("a", f)).join("") : empty}</div>
      <div class="bresult-slot" id="battle-result"></div>
      <div class="actions" id="battle-actions">
        <button class="btn" data-act="skip">Pular animação</button>
      </div>
    </div>
  </div>`;
}
function statusesHtml(f) {
  if (f.hp <= 0)
    return "";
  return f.escudo ? `<span class="kw kw-escudo">${iconHtml("escudo")}${KEYWORD_NAME.escudo}</span>` : "";
}
function updateFighter(side, f) {
  const el = document.getElementById(`bf-${side}-${f.uid}`);
  if (!el)
    return;
  el.classList.toggle("dead", f.hp <= 0);
  const val = el.querySelector(".hp-val");
  if (val)
    val.textContent = String(Math.max(0, f.hp));
  const bar = el.querySelector(".hpbar i");
  if (bar)
    bar.style.width = `${hpPct(f)}%`;
  const slot = el.querySelector(".escudo-slot");
  if (slot)
    slot.innerHTML = statusesHtml(f);
}
function pulse(el, cls, ms) {
  el.classList.remove(cls);
  el.offsetWidth;
  el.classList.add(cls);
  window.setTimeout(() => el.classList.remove(cls), ms);
}
function floatText(el, text, cls) {
  el.querySelectorAll(".float").forEach((n) => n.remove());
  const s = document.createElement("span");
  s.className = `float ${cls}`;
  s.textContent = text;
  el.appendChild(s);
  window.setTimeout(() => s.remove(), 720);
}
function updateLog() {
  if (!battle)
    return;
  const el = document.getElementById("battle-log");
  if (!el)
    return;
  const lines = battle.result.steps.slice(Math.max(0, battle.step - 5), battle.step + 1).map((s) => `<div>${s.text}</div>`).join("");
  el.innerHTML = lines || '<div class="muted">A luta começa…</div>';
  if (battle.done)
    el.classList.add("done");
}
function applyStep(idx) {
  if (!battle)
    return;
  const st = battle.result.steps[idx];
  if (!st)
    return;
  for (const f of st.a)
    updateFighter("a", f);
  for (const f of st.b)
    updateFighter("b", f);
  const h = st.hit;
  const atkEl = document.getElementById(`bf-${h.side}-${h.attacker}`);
  const tgtSide = h.side === "a" ? "b" : "a";
  const tgtEl = document.getElementById(`bf-${tgtSide}-${h.target}`);
  if (atkEl) {
    pulse(atkEl, h.side === "a" ? "lunge-a" : "lunge-b", 340);
    if (h.healed > 0)
      floatText(atkEl, `+${h.healed}`, "heal");
  }
  if (tgtEl) {
    tgtEl.classList.remove("blocked");
    if (h.blocked)
      tgtEl.classList.add("blocked");
    pulse(tgtEl, "hit", 340);
    if (h.blocked) {
      floatText(tgtEl, "escudo!", "block");
      window.setTimeout(() => tgtEl.classList.remove("blocked"), 340);
    } else {
      floatText(tgtEl, `-${h.damage}`, "dmg");
    }
  }
  updateLog();
}
function finalTeamHtml(side, list) {
  const aliveList = list.filter((f) => f.hp > 0);
  const fallen = list.filter((f) => f.hp <= 0);
  const aliveTxt = aliveList.length ? aliveList.map((f) => `${f.name} ❤ ${f.hp}`).join(" · ") : "nenhum";
  const fallenTxt = fallen.length ? fallen.map((f) => f.name).join(" · ") : "nenhuma";
  const label = side === "a" ? "Você" : "Inimigo";
  return `<div class="bresult-side"><b>${label} — sobreviventes:</b> ${esc(aliveTxt)}<br><b>Baixas:</b> ${esc(fallenTxt)}</div>`;
}
function showResult() {
  if (!battle)
    return;
  const resEl = document.getElementById("battle-result");
  if (resEl) {
    const cls = battle.result.winner === "a" ? "win" : battle.result.winner === "b" ? "lose" : "drawres";
    resEl.innerHTML = `<h2 class="result ${cls}">${battle.label}</h2>
      <div class="bresult-sides">${finalTeamHtml("a", battle.result.endA)}${finalTeamHtml("b", battle.result.endB)}</div>`;
  }
  const actEl = document.getElementById("battle-actions");
  if (actEl)
    actEl.innerHTML = `<button class="btn primary" id="continue-btn" data-act="continue" ${runSave === "saving" ? "disabled" : ""}>Continuar</button>`;
}
function resultLabel(rv) {
  if (rv.phase === "grupos") {
    return rv.winner === "a" ? `Vitória! +${rv.pointsGained} pontos` : rv.winner === "draw" ? `Empate — +${rv.pointsGained} ponto` : "Derrota — +0 pontos";
  }
  return rv.winner === "a" ? `Vitória! ${rv.opponentName} perdeu 1 vida` : rv.winner === "draw" ? "Empate — ninguém perdeu vida" : `Derrota — você perdeu 1 vida (${rv.humanLives} ❤ restantes)`;
}
function resultHtml() {
  const t = tour;
  const rv = t?.resolved;
  if (!t || !rv)
    return recruitHtml();
  const cls = rv.winner === "a" ? "win" : rv.winner === "b" ? "lose" : "drawres";
  return `${headerHtml()}
  <div class="overlay">
    <div class="overlay-card">
      <div class="bhead">
        <span class="side-name foe-name">${avatarHtml(rv.opponentAvatar ?? "")} ${esc(rv.opponentName)}</span>
        <span class="vs">vs</span>
        <span class="side-name you-name">${avatarHtml(account?.avatar ?? "")} ${esc(t.human.name)}</span>
      </div>
      <div class="bresult-slot"><h2 class="result ${cls}">${esc(resultLabel(rv))}</h2></div>
      <p class="muted">Resultado já gravado. A próxima rodada começa ao continuar.</p>
      <div class="actions">
        <button class="btn primary" id="continue-btn" data-act="continue" ${runSave === "saving" ? "disabled" : ""}>Continuar</button>
      </div>
    </div>
  </div>`;
}
function endHtml() {
  const t = tour;
  const place = t.placement;
  const champion = t.champion;
  const title = place === 1 ? `Campeão do torneio! ${iconHtml("trofeu")}` : `Você ficou em #${place} de 16`;
  const sub = place === 1 ? `Você foi o último de pé na fase de vidas. Grupo: ${t.humanGroupWins}V ${t.humanGroupDraws}E. Fase de vidas: ${t.humanLivesWins} vitórias.` : t.humanQualified ? `Você passou pela fase de grupos (${t.humanGroupWins}V ${t.humanGroupDraws}E, ${t.human.points} pts) e caiu na fase de vidas.` : `Você não passou da fase de grupos (${t.humanGroupWins}V ${t.humanGroupDraws}E, ${t.human.points} pts, #${t.humanGroupPos} do Grupo ${t.human.group}).`;
  const xpText = saveState === "saved" ? `+${xpGained} XP${levelUp ? ` · Subiu para o nível ${levelUp}!` : ""}` : saveState === "saving" ? `+${xpGained} XP (salvando…)` : saveState === "error" ? `+${xpGained} XP (não deu para salvar no servidor)` : "";
  const summary = diary.map((n) => `<div>${n}</div>`).join("");
  return `${headerHtml()}
  <div class="overlay">
    <div class="overlay-card end-card">
      <h1>${title}</h1>
      <p>${sub}</p>
      ${champion && !champion.human ? `<p>Campeão: ${avatarHtml(champion.avatar)} <b>${esc(champion.name)}</b></p>` : ""}
      ${!champion && place <= 4 ? `<p class="xp-gain">Top 4 do torneio: conta como vitória no seu perfil.</p>` : ""}
      ${xpText ? `<p class="xp-gain">${xpText}</p>` : ""}
      ${saveState === "saved" && coinsGained > 0 ? `<p class="xp-gain">${iconHtml("ouro")} +${coinsGained} moedas para a loja de boosters</p>` : ""}
      <div class="diary">${summary}</div>
      <div class="actions">
        ${saveState === "error" ? `<button class="btn primary" data-act="retry-save">Tentar salvar novamente</button>` : ""}
        <button class="btn primary" data-act="play">Jogar de novo</button>
        <button class="btn" data-act="home">${iconHtml("home")} Voltar ao início</button>
      </div>
    </div>
  </div>`;
}
function collectionCardHtml(def, owned) {
  return `<div class="card coll-card rar-${def.rarity} ${owned > 0 ? "owned" : "missing"}">
    ${artHtml(def.id, def.icon, def.art)}
    <div class="cname">${def.name}</div>
    <div class="meta">${rarityChip(def)}<span class="lvl">Nv ${def.cost}</span></div>
    <div class="meta">${classChip(def.cls)}${raceChip(def.race)}</div>
    <div class="cstats"><span class="atk">⚔ ${def.atk}</span><span class="hp">❤ ${def.hp}</span></div>
    ${abilityDescHtml(def)}
    <div class="own-count">${owned > 0 ? `x${owned} na coleção` : "não tem"}</div>
  </div>`;
}
function deckPickerHtml(a, draft) {
  const owned = UNITS.filter((u) => !isProvisionalCard(u.race) && (a.collection[u.id] ?? 0) > 0).sort((x, y) => x.cost - y.cost || x.name.localeCompare(y.name));
  return owned.map((def) => {
    const inDeck = draft.filter((id) => id === def.id).length;
    const have = a.collection[def.id] ?? 0;
    const max = Math.min(have, MAX_DECK_COPIES);
    const addOff = inDeck >= max || draft.length >= DECK_SIZE;
    return `<div class="card coll-card rar-${def.rarity} owned">
        ${artHtml(def.id, def.icon, def.art)}
        <div class="cname">${def.name}</div>
        <div class="meta">${rarityChip(def)}<span class="lvl">Nv ${def.cost}</span></div>
        <div class="meta">${classChip(def.cls)}${raceChip(def.race)}</div>
        <div class="cstats"><span class="atk">⚔ ${def.atk}</span><span class="hp">❤ ${def.hp}</span></div>
        ${abilityDescHtml(def)}
        <div class="own-count">tem ${have} · no deck <b>${inDeck}</b></div>
        <div class="deck-btns">
          <button class="btn tiny" data-act="deck-remove" data-v="${def.id}" ${inDeck <= 0 ? "disabled" : ""}>−</button>
          <button class="btn tiny" data-act="deck-add" data-v="${def.id}" ${addOff ? "disabled" : ""}>+</button>
        </div>
      </div>`;
  }).join("");
}
function deckSlotsHtml(draft) {
  const parts = [];
  for (let i = 0;i < DECK_SIZE; i++) {
    const id = draft[i];
    if (!id) {
      parts.push(`<div class="deck-slot empty">vazio</div>`);
      continue;
    }
    const def = UNIT_BY_ID[id];
    parts.push(`<div class="deck-slot rar-${def.rarity}" title="${def.name}">${def.icon} ${def.name}</div>`);
  }
  return parts.join("");
}
function boosterRevealHtml(a) {
  const rv = boosterReveal;
  const cards = rv.cards.map((id, i) => {
    const def = UNIT_BY_ID[id];
    const frag = rv.fragmentsGained[i] ?? 0;
    return `<div class="card rar-${def.rarity} reveal-card ${frag > 0 ? "to-frag" : ""}">
        ${rv.isNew[i] ? `<span class="new-badge">NOVA!</span>` : frag > 0 ? `<span class="new-badge frag-badge">\uD83D\uDC8E +${frag}</span>` : ""}
        ${artHtml(id, def.icon, def.art)}
        <div class="cname">${def.name}</div>
        <div class="meta">${rarityChip(def)}</div>
        <div class="meta">${classChip(def.cls)}${raceChip(def.race)}</div>
        <div class="cstats"><span class="atk">⚔ ${def.atk}</span><span class="hp">❤ ${def.hp}</span></div>
        ${keywordsHtml(def.keywords)}
        ${abilityDescHtml(def)}
        ${frag > 0 ? `<div class="frag-note">\uD83D\uDC8E repetida: +${frag} fragmentos</div>` : ""}
      </div>`;
  }).join("");
  return `<header>
    ${brandHtml()}
    <div class="hstats"><span class="pill pill-coin">${iconHtml("ouro")} <b>${a.coins}</b> moedas</span></div>
  </header>
  <div class="overlay">
    <div class="overlay-card booster-reveal">
      <h1>${iconHtml("booster")} Booster aberto!</h1>
      <div class="reveal-row">${cards}</div>
      ${collMsg ? `<div class="msg err">${esc(collMsg.replace(/^err:/, ""))}</div>` : ""}
      <div class="actions">
        <button class="btn primary" data-act="open-booster" ${busy || a.coins < BOOSTER_COST ? "disabled" : ""}>${iconHtml("booster")} Abrir outro · ${iconHtml("ouro")}${BOOSTER_COST}</button>
        <button class="btn" data-act="close-booster">Fechar</button>
      </div>
    </div>
  </div>`;
}
function fragmentShopHtml(a) {
  const order = (u) => RARITY_ORDER.indexOf(u.rarity);
  const cards = UNITS.filter((u) => !u.hero && !isProvisionalCard(u.race)).sort((x, y) => order(x) - order(y) || x.cost - y.cost || x.name.localeCompare(y.name));
  const costLine = RARITY_ORDER.map((r) => `<div class="frag-chip rar-${r}"><span class="rar rar-${r}">${RARITY_NAME[r]}</span><b>\uD83D\uDC8E ${FRAGMENT_CARD_COST[r]}</b><small>por carta</small></div>`).join("");
  const rows = cards.map((def) => {
    const have = a.collection[def.id] ?? 0;
    const frags = a.fragments?.[def.rarity] ?? 0;
    const cost = FRAGMENT_CARD_COST[def.rarity];
    const full = have >= MAX_DECK_COPIES;
    const can = !full && frags >= cost && !busy;
    const why = full ? `Máximo de ${MAX_DECK_COPIES} cópias` : frags < cost ? `Faltam \uD83D\uDC8E ${cost - frags}` : `Trocar · \uD83D\uDC8E ${cost}`;
    return `<div class="card coll-card rar-${def.rarity} ${have > 0 ? "owned" : "missing"}">
        ${artHtml(def.id, def.icon, def.art)}
        <div class="cname">${def.name}</div>
        <div class="meta">${rarityChip(def)}<span class="lvl">Nv ${def.cost}</span></div>
        <div class="meta">${classChip(def.cls)}${raceChip(def.race)}</div>
        ${abilityDescHtml(def)}
        <div class="own-count">tem ${have} de ${MAX_DECK_COPIES}</div>
        <button class="btn tiny" data-act="frag-buy" data-v="${def.id}" ${can ? "" : "disabled"} title="${esc(why)}">${esc(why)}</button>
      </div>`;
  }).join("");
  return `<section class="panel">
    <h2>Trocar fragmentos por cartas <small>débito na hora · até ${MAX_DECK_COPIES} cópias</small></h2>
    <p class="muted">Use fragmentos da mesma raridade da carta. Custa: ${FRAGMENT_COST_TEXT}.</p>
    <div class="frag-row">${costLine}</div>
    ${collMsg ? `<div class="msg ${collMsg.startsWith("ok:") ? "ok" : "err"}">${esc(collMsg.replace(/^(ok|err):/, ""))}</div>` : ""}
    <div class="coll-grid">${rows}</div>
  </section>`;
}
function collectionHtml() {
  const a = account;
  if (boosterReveal)
    return boosterRevealHtml(a);
  const header = `<header>
    ${brandHtml()}
    <div class="hstats">
                  <span class="pill pill-user">${avatarHtml(a.avatar)} <b>${esc(a.nickname)}</b> · Nv ${a.level}</span>
      <span class="pill" title="MMR: sobe ou cai pela colocação no torneio">⚔ MMR <b>${normalizeMmr(a.mmr)}</b></span>
      <span class="pill pill-coin">${iconHtml("ouro")} <b>${a.coins}</b> moedas</span>
      <span class="pill pill-frag">\uD83D\uDC8E <b>${totalFragments(a)}</b> fragmentos</span>
    </div>
  </header>`;
  const tabs = `<div class="tabs">
    <button class="tab ${collTab === "loja" ? "on" : ""}" data-act="coll-tab" data-v="loja">${iconHtml("loja")} Loja de boosters</button>
    <button class="tab ${collTab === "deck" ? "on" : ""}" data-act="coll-tab" data-v="deck">${iconHtml("colecao")} Meu deck (${a.deck.length}/${DECK_SIZE})</button>
    <button class="tab" data-act="home">${iconHtml("home")} Início</button>
  </div>`;
  let body;
  if (collTab === "loja") {
    const total = UNITS.filter((u) => !u.hero && (a.collection[u.id] ?? 0) > 0).length;
    body = `<section class="panel">
      <h2>Loja de boosters <small>cada booster tem ${BOOSTER_SIZE} cartas</small></h2>
      <div class="booster-panel">
        <div class="booster-visual">${iconHtml("booster")}<span>${BOOSTER_SIZE} cartas</span></div>
        <div class="booster-info">
          <p>${BOOSTER_ODDS_TEXT}.</p>
          <p class="muted">Você guarda até ${MAX_DECK_COPIES} cópias de cada carta. Cópias repetidas viram <b>fragmentos</b> (${FRAGMENTS_TEXT}) para trocar por cartas mais abaixo.</p>
          <div class="frag-row">${fragmentsHtml(a)}</div>
          <button class="btn primary" data-act="open-booster" ${busy || a.coins < BOOSTER_COST ? "disabled" : ""}>${iconHtml("booster")} Abrir booster · ${iconHtml("ouro")}${BOOSTER_COST}</button>
          ${a.coins < BOOSTER_COST ? `<p class="muted">Faltam ${BOOSTER_COST - a.coins} moedas. Jogue um torneio para ganhar mais.</p>` : ""}
        </div>
      </div>
      ${collMsg ? `<div class="msg ${collMsg.startsWith("ok:") ? "ok" : "err"}">${esc(collMsg.replace(/^(ok|err):/, ""))}</div>` : ""}
    </section>
    <section class="panel">
      <h2>Sua coleção <small>${total} de ${UNITS.filter((u) => !u.hero).length} cartas</small></h2>
      <div class="coll-grid">${UNITS.filter((u) => !u.hero).map((u) => collectionCardHtml(u, a.collection[u.id] ?? 0)).join("")}</div>
    </section>
    ${fragmentShopHtml(a)}`;
  } else {
    const draft = deckDraft ?? [...a.deck];
    const err = validateDeck(draft, a.collection);
    body = `<section class="panel">
      <h2>Editar deck <small>${draft.length}/${DECK_SIZE} cartas · até ${MAX_DECK_COPIES} cópias de cada carta</small></h2>
      <div class="deck-slots">${deckSlotsHtml(draft)}</div>
      <div class="actions">
        <button class="btn primary" data-act="deck-save" ${busy || err ? "disabled" : ""}>Salvar deck</button>
        <button class="btn" data-act="deck-starter">Usar deck inicial</button>
        <button class="btn" data-act="deck-clear">Limpar deck</button>
      </div>
      ${err ? `<div class="msg err">${esc(err)}</div>` : `<div class="msg ok">Deck válido: ${draft.length}/${DECK_SIZE} cartas.</div>`}
      ${collMsg ? `<div class="msg ${collMsg.startsWith("ok:") ? "ok" : "err"}">${esc(collMsg.replace(/^(ok|err):/, ""))}</div>` : ""}
    </section>
    <section class="panel">
      <h2>Cartas da sua coleção <small>use − e + para mudar o deck</small></h2>
      <div class="coll-grid">${deckPickerHtml(a, draft)}</div>
    </section>`;
  }
  return `${header}
  <div class="home-wrap coll-wrap">
    ${tabs}
    ${body}
  </div>`;
}
function loadHtml() {
  const t = tour;
  const r = t.match.rules;
  const ready = loadStage === "ready";
  const clsChips = CLASSES.map((c) => {
    const on = r.classes.includes(c.id);
    return `<div class="rule-chip cls-${c.id} ${ready ? on ? "on" : "off" : ""}">
      <span class="rule-icon">${c.icon}</span><b>${c.name}</b>
      <small>${ready ? on ? "ativa nesta partida" : "fora desta partida" : "classe"}</small>
    </div>`;
  }).join("");
  const raceChips = DRAFT_RACES.map((rc) => {
    const on = r.races.includes(rc.id);
    return `<div class="rule-chip cls-${rc.id} ${ready ? on ? "on" : "off" : ""}">
      <span class="rule-icon">${rc.icon}</span><b>${rc.name}</b>
      <small>${ready ? on ? "ativa nesta partida" : "fora desta partida" : "raça"}</small>
    </div>`;
  }).join("");
  const ndef = UNIT_BY_ID[r.neutralId];
  const neutralOn = ready && isAvailable(ndef, r);
  return `<header>${brandHtml()}</header>
  <div class="home-wrap">
    <section class="panel load-panel">
      <h1>${ready ? "Regras desta partida" : "Carregando classes e raças…"}</h1>
      <p class="muted">Todas as classes e raças do jogo:</p>
      <h2>Classes <small>4 no jogo · 3 entram na partida</small></h2>
      <div class="rule-grid">${clsChips}</div>
      <h2>Raças <small>${DRAFT_RACES.length} no jogo · 3 entram na partida</small></h2>
      <div class="rule-grid">${raceChips}</div>
      <h2>Neutra <small>1 carta neutra por partida</small></h2>
      <div class="rule-neutral ${neutralOn ? "on" : ""}">
        ${artHtml(ndef.id, ndef.icon, ndef.art)}
        <div>
          <b>${ndef.name}</b> <span class="rar rar-${ndef.rarity}">${RARITY_NAME[ndef.rarity]}</span>
          <div class="cstats"><span class="atk">⚔ ${ndef.atk}</span><span class="hp">❤ ${ndef.hp}</span></div>
          <small>${ready ? "carta neutra desta partida" : "…"}</small>
        </div>
      </div>
      ${ready ? `<p class="load-ready">Nesta partida: <b>${r.classes.length} classes</b>, <b>${r.races.length} raças</b> e <b>1 neutra</b>. A loja só vende cartas do seu deck que obedecem a estas regras.</p>
        <div class="actions"><button class="btn primary bigbtn" data-act="enter-tournament">Entrar no torneio ▶</button></div>` : `<div class="load-bar"><i></i></div><p class="muted">Sorteando 3 classes, 3 raças e 1 carta neutra…</p>
        <p class="muted">Se o servidor estiver acordando, pode levar até ~1 min. Aguarde.</p>`}
    </section>
  </div>`;
}
async function buyBooster() {
  if (!account || busy)
    return;
  if (account.coins < BOOSTER_COST) {
    collMsg = "err:Moedas insuficientes.";
    render();
    return;
  }
  busy = true;
  collMsg = "";
  render();
  const res = await api("/api/shop/booster", { username: account.username, pin: sessionPin });
  busy = false;
  if (!res.ok) {
    collMsg = "err:" + String(res.data.error ?? "Não deu para abrir o booster.");
    render();
    return;
  }
  account = res.data.account;
  boosterReveal = {
    cards: res.data.cards ?? [],
    isNew: res.data.isNew ?? [],
    fragmentsGained: res.data.fragmentsGained ?? []
  };
  render();
}
async function saveDeck() {
  if (!account || busy)
    return;
  const draft = deckDraft ?? [...account.deck];
  const err = validateDeck(draft, account.collection);
  if (err) {
    collMsg = "err:" + err;
    render();
    return;
  }
  busy = true;
  collMsg = "";
  render();
  const res = await api("/api/deck", {
    username: account.username,
    pin: sessionPin,
    deck: draft
  });
  busy = false;
  if (!res.ok) {
    collMsg = "err:" + String(res.data.error ?? "Não deu para salvar o deck.");
    render();
    return;
  }
  account = res.data;
  deckDraft = [...account.deck];
  collMsg = "ok:Deck salvo.";
  render();
}
async function exchangeFragments(cardId) {
  if (!account || busy)
    return;
  const def = UNIT_BY_ID[cardId];
  if (!def)
    return;
  busy = true;
  collMsg = "";
  render();
  const res = await api("/api/fragments/exchange", {
    username: account.username,
    pin: sessionPin,
    cardId
  });
  busy = false;
  if (!res.ok) {
    collMsg = "err:" + String(res.data.error ?? "Não deu para trocar os fragmentos.");
    render();
    return;
  }
  account = res.data.account;
  collMsg = `ok:Você trocou ${FRAGMENT_CARD_COST[def.rarity]} \uD83D\uDC8E ${RARITY_NAME[def.rarity]} por ${def.name}.`;
  render();
}
function render() {
  if (screen === "loading") {
    root.innerHTML = `<div class="auth-wrap"><h1>Ilhas do Céu</h1><p class="muted">Carregando… · versão v${APP_VERSION}</p><p class="muted">Se o servidor estiver acordando, pode levar até ~1 min.</p></div>`;
  } else if (screen === "auth") {
    root.innerHTML = authHtml();
  } else if (screen === "home") {
    root.innerHTML = homeHtml();
  } else if (screen === "collection") {
    root.innerHTML = collectionHtml();
  } else if (view === "veil") {
    root.innerHTML = veilDraftHtml();
  } else if (view === "tload") {
    root.innerHTML = loadHtml();
  } else if (view === "battle") {
    root.innerHTML = battleHtml();
  } else if (view === "result") {
    root.innerHTML = resultHtml();
  } else if (view === "end") {
    root.innerHTML = endHtml();
  } else {
    root.innerHTML = recruitHtml();
  }
}
function stopTimer() {
  if (battle?.timer) {
    clearInterval(battle.timer);
    battle.timer = null;
  }
}
function finishBattle() {
  if (!battle || battle.done)
    return;
  stopTimer();
  const res = battle.result;
  const last = res.steps.length - 1;
  if (battle.step < last) {
    battle.step = last;
    const sa = last >= 0 ? res.steps[last].a : res.endA;
    const sb = last >= 0 ? res.steps[last].b : res.endB;
    for (const f of sa)
      updateFighter("a", f);
    for (const f of sb)
      updateFighter("b", f);
    updateLog();
  }
  battle.done = true;
  root.querySelectorAll(".float").forEach((n) => n.remove());
  root.querySelectorAll(".lunge-a, .lunge-b, .hit, .blocked").forEach((n) => {
    n.classList.remove("lunge-a", "lunge-b", "hit", "blocked");
  });
  const logEl = document.getElementById("battle-log");
  if (logEl)
    logEl.classList.add("done");
  showResult();
}
function tryFight() {
  if (view !== "recruit" || !tour || tour.finished || ghostLoading || fighting)
    return;
  if (match.levelDraft || match.portalOffer)
    return;
  if (fightNeedsItemReminder(match)) {
    remindItems = true;
    render();
    return;
  }
  startFight();
}
async function startFight() {
  if (view !== "recruit" || !tour || tour.finished || ghostLoading || fighting)
    return;
  if (match.levelDraft)
    return;
  if (match.portalOffer)
    return;
  const t = tour;
  const token = runToken;
  fighting = true;
  sel = null;
  render();
  submitTeam();
  const out = t.resolveHumanFight();
  await persistRun();
  if (tour !== t || runToken !== token) {
    fighting = false;
    return;
  }
  if (runSave === "error") {
    fighting = false;
    render();
    return;
  }
  fighting = false;
  diary = [...out.notes.slice().reverse(), ...diary].slice(0, 16);
  if (out.finished) {
    submitFinalResult();
  }
  const res = out.result;
  const rv = t.resolved;
  if (!res || !rv) {
    view = t.finished ? "end" : "result";
    render();
    return;
  }
  battle = {
    opponent: `${esc(rv.opponentAvatar)} ${esc(rv.opponentName)}`,
    result: res,
    step: -1,
    done: false,
    timer: null,
    damage: 0,
    label: resultLabel(rv)
  };
  view = "battle";
  render();
  const total = res.steps.length;
  if (total === 0) {
    finishBattle();
    return;
  }
  const tick = total <= 18 ? 480 : total <= 40 ? 300 : 160;
  battle.timer = window.setInterval(() => {
    if (!battle)
      return;
    const last = battle.result.steps.length - 1;
    if (battle.step >= last) {
      finishBattle();
      return;
    }
    battle.step++;
    applyStep(battle.step);
  }, tick);
}
function continueAfterBattle() {
  if (!tour || runSave === "saving")
    return;
  if (view !== "battle" && view !== "result")
    return;
  stopTimer();
  battle = null;
  sel = null;
  if (tour.finished) {
    view = "end";
    render();
    return;
  }
  tour.startNextRound();
  view = "recruit";
  render();
  persistRun();
  loadGhost();
}
document.addEventListener("click", (ev) => {
  const el = ev.target?.closest("[data-act]");
  if (!el)
    return;
  const act = el.dataset.act;
  const i = Number(el.dataset.i);
  switch (act) {
    case "auth-mode":
      authMode = el.dataset.v === "entrar" ? "entrar" : "criar";
      authMsg = "";
      render();
      break;
    case "pick-avatar":
      form.avatar = el.dataset.v ?? form.avatar;
      render();
      break;
    case "pick-profile-avatar":
      if (account) {
        const base = profileDraft ?? { nickname: account.nickname, avatar: account.avatar };
        profileDraft = { nickname: base.nickname, avatar: el.dataset.v ?? base.avatar };
        profileMsg = "";
        render();
      }
      break;
    case "auth-submit":
      submitAuth();
      break;
    case "save-profile":
      saveProfile();
      break;
    case "logout":
      logout();
      break;
    case "play":
      play();
      break;
    case "confirm-play":
      startNewRun();
      break;
    case "pick-veil":
      chooseVeil(el.dataset.v ?? "");
      break;
    case "cancel-play":
      confirmPlay = false;
      render();
      break;
    case "close-item-modal":
      itemOpenIdx = null;
      itemMsg = "";
      sel = null;
      render();
      break;
    case "unequip-item": {
      if (fighting || view !== "recruit") {
        render();
        break;
      }
      const k = Number(el.dataset.k);
      const blocked = match.unequipBlockerReason(i, k);
      if (!blocked && match.unequipItem(i, k)) {
        gameMsg = "";
        sel = null;
        commit();
      } else {
        gameMsg = blocked ?? "Não foi possível desequipar o item.";
        render();
      }
      break;
    }
    case "equip-modal-item": {
      if (itemOpenIdx === null)
        break;
      const blocked = match.items[itemOpenIdx] ? match.equipBlockerReason(itemOpenIdx, i) : "Esse item não está mais na bandeja.";
      if (!blocked && match.equipItem(itemOpenIdx, i)) {
        itemOpenIdx = null;
        itemMsg = "";
        sel = null;
        gameMsg = "";
        commit();
      } else {
        itemMsg = blocked ?? "Não foi possível equipar o item.";
        render();
      }
      break;
    }
    case "reminder-equip": {
      remindItems = false;
      const n = match.autoEquipItems();
      if (match.items.length > 0) {
        const left = match.items.length;
        gameMsg = `Equipei ${n} ${n === 1 ? "item" : "itens"}. Sobraram ${left} ${left === 1 ? "item sem unidade compatível ou sem espaço" : "itens sem unidade compatível ou sem espaço"} na bandeja: ${match.items.map((id) => ITEM_BY_ID[id]?.name ?? id).join(", ")}.`;
        commit();
        break;
      }
      gameMsg = "";
      commit();
      startFight();
      break;
    }
    case "reminder-fight":
      remindItems = false;
      startFight();
      break;
    case "reminder-cancel":
      remindItems = false;
      render();
      break;
    case "continue-run":
      continueTournament();
      break;
    case "back-home":
      backToHome();
      break;
    case "abandon-run":
      abandonRun();
      break;
    case "home":
      stopTimer();
      battle = null;
      ghostLoading = false;
      tour = null;
      boosterReveal = null;
      deckDraft = null;
      collMsg = "";
      screen = "home";
      render();
      break;
    case "open-coll":
      if (account) {
        collTab = el.dataset.v === "deck" ? "deck" : "loja";
        collMsg = "";
        boosterReveal = null;
        deckDraft = collTab === "deck" ? [...account.deck] : null;
        screen = "collection";
        render();
      }
      break;
    case "coll-tab":
      if (account) {
        collTab = el.dataset.v === "deck" ? "deck" : "loja";
        collMsg = "";
        boosterReveal = null;
        if (collTab === "deck")
          deckDraft = [...account.deck];
        render();
      }
      break;
    case "open-booster":
      buyBooster();
      break;
    case "frag-buy":
      exchangeFragments(el.dataset.v ?? "");
      break;
    case "close-booster":
      boosterReveal = null;
      collMsg = "";
      render();
      break;
    case "deck-add": {
      if (!account)
        break;
      const draft = deckDraft ?? [...account.deck];
      const id = el.dataset.v ?? "";
      const inDeck = draft.filter((c) => c === id).length;
      const max = Math.min(account.collection[id] ?? 0, MAX_DECK_COPIES);
      if (UNIT_BY_ID[id] && inDeck < max && draft.length < DECK_SIZE) {
        draft.push(id);
        deckDraft = draft;
        collMsg = "";
      }
      render();
      break;
    }
    case "deck-remove": {
      if (!account)
        break;
      const draft = deckDraft ?? [...account.deck];
      const id = el.dataset.v ?? "";
      const at = draft.lastIndexOf(id);
      if (at >= 0)
        draft.splice(at, 1);
      deckDraft = draft;
      collMsg = "";
      render();
      break;
    }
    case "deck-clear":
      if (account) {
        deckDraft = [];
        collMsg = "";
        render();
      }
      break;
    case "deck-starter":
      if (account) {
        deckDraft = starterDeck().filter((id) => (account.collection[id] ?? 0) > 0);
        collMsg = "";
        render();
      }
      break;
    case "deck-save":
      saveDeck();
      break;
    case "enter-tournament":
      enterTournament();
      break;
    case "buy":
      tryBuy(i);
      break;
    case "use-portal":
      if (match.openPortal(i)) {
        gameMsg = "";
        sel = null;
        commit();
      } else
        render();
      break;
    case "pick-portal-card":
      if (match.choosePortal(el.dataset.v ?? "")) {
        gameMsg = match.lastMergeBlockedReason;
        sel = null;
        commit();
      } else
        render();
      break;
    case "cancel-portal":
      match.cancelPortal();
      gameMsg = "";
      sel = null;
      commit();
      break;
    case "discard-portal":
      if (fighting || view !== "recruit") {
        render();
        break;
      }
      if (match.discardPortal(i)) {
        gameMsg = "";
        sel = null;
        commit();
      } else
        render();
      break;
    case "sell-hand":
      if (match.sell("hand", i)) {
        gameMsg = "";
        sel = null;
        commit();
      } else {
        gameMsg = match.sellBlockerReason("hand", i) ?? "";
        render();
      }
      break;
    case "sell-field":
      if (match.sell("field", i)) {
        gameMsg = "";
        sel = null;
        commit();
      } else {
        gameMsg = match.sellBlockerReason("field", i) ?? "";
        render();
      }
      break;
    case "refresh":
      if (match.refresh()) {
        gameMsg = "";
        sel = null;
        commit();
      } else
        render();
      break;
    case "upgrade-shop":
      if (match.upgradeShop()) {
        gameMsg = "";
        sel = null;
        commit();
      } else {
        gameMsg = match.shopLevel() >= 5 ? "Loja já está no nível máximo" : "Ouro insuficiente para subir a loja";
        render();
      }
      break;
    case "freeze":
      if (match.toggleFreeze(i))
        gameMsg = "";
      commit();
      break;
    case "pick-level-item":
      if (match.chooseLevelItem(el.dataset.v ?? "")) {
        sel = null;
        commit();
      }
      break;
    case "field-left":
      if (i > 0) {
        match.moveFieldToSlot(i, i - 1);
        sel = null;
        commit();
      }
      break;
    case "field-right":
      if (i < match.human.field.length - 1) {
        match.moveFieldToSlot(i, i + 1);
        sel = null;
        commit();
      }
      break;
    case "pick-hand": {
      let changed = false;
      if (sel?.kind === "field") {
        changed = match.moveFieldToHand(sel.index);
        sel = null;
      } else if (sel?.kind === "hand" && sel.index === i) {
        sel = null;
      } else {
        sel = { kind: "hand", index: i };
      }
      if (changed)
        commit();
      else
        render();
      break;
    }
    case "pick-field": {
      let changed = false;
      if (sel?.kind === "hand") {
        changed = match.moveHandToField(sel.index, i);
        sel = null;
      } else if (sel?.kind === "field") {
        if (sel.index !== i)
          changed = match.moveFieldToSlot(sel.index, i);
        sel = null;
      } else if (sel?.kind === "item") {
        const blocked = match.items[sel.index] ? match.equipBlockerReason(sel.index, i) : "Esse item não está mais na bandeja.";
        if (!blocked && match.equipItem(sel.index, i)) {
          gameMsg = "";
          sel = null;
          changed = true;
        } else {
          gameMsg = blocked ?? "Não foi possível equipar o item.";
        }
      } else {
        sel = { kind: "field", index: i };
      }
      if (changed)
        commit();
      else
        render();
      break;
    }
    case "slot": {
      let changed = false;
      if (sel?.kind === "hand") {
        changed = match.moveHandToField(sel.index, i);
        sel = null;
      } else if (sel?.kind === "field") {
        changed = match.moveFieldToSlot(sel.index, i);
        sel = null;
      }
      if (changed)
        commit();
      else
        render();
      break;
    }
    case "pick-item": {
      if (itemOpenIdx === i) {
        itemOpenIdx = null;
        itemMsg = "";
        sel = null;
      } else if (match.items[i]) {
        itemOpenIdx = i;
        itemMsg = "";
        sel = { kind: "item", index: i };
      } else {
        itemOpenIdx = null;
        sel = null;
      }
      render();
      break;
    }
    case "fight":
      tryFight();
      break;
    case "retry-save":
      if (saveState === "error")
        submitFinalResult();
      break;
    case "skip":
      finishBattle();
      break;
    case "continue":
      sel = null;
      continueAfterBattle();
      break;
  }
});
document.addEventListener("input", (ev) => {
  const el = ev.target;
  if (!el || !el.id)
    return;
  switch (el.id) {
    case "f-username":
      form.username = el.value;
      break;
    case "f-nickname":
      form.nickname = el.value;
      break;
    case "f-pin": {
      const clean = el.value.replace(/\D/g, "").slice(0, 4);
      form.pin = clean;
      if (el.value !== clean)
        el.value = clean;
      break;
    }
    case "p-nickname":
      if (account) {
        const base = profileDraft ?? { nickname: account.nickname, avatar: account.avatar };
        profileDraft = { nickname: el.value, avatar: base.avatar };
      }
      break;
  }
});
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "Enter")
    return;
  const el = ev.target;
  if (!el)
    return;
  if (el.id === "f-username" || el.id === "f-nickname" || el.id === "f-pin") {
    ev.preventDefault();
    submitAuth();
  } else if (el.id === "p-nickname") {
    ev.preventDefault();
    saveProfile();
  }
});
function canDrop(d, drop) {
  if (drop === "field")
    return d.kind === "hand" || d.kind === "field" || d.kind === "item";
  if (drop === "hand")
    return d.kind === "field" || d.kind === "shop";
  return false;
}
function clearDragMarks() {
  root.querySelectorAll(".dragging, .drop-hover").forEach((n) => n.classList.remove("dragging", "drop-hover"));
}
document.addEventListener("dragstart", (ev) => {
  const el = ev.target?.closest("[data-drag]");
  if (!el)
    return;
  const kind = el.dataset.drag;
  const index = Number(el.dataset.i);
  drag = { kind, index };
  el.classList.add("dragging");
  if (ev.dataTransfer) {
    ev.dataTransfer.effectAllowed = "move";
    ev.dataTransfer.setData("text/plain", `${kind}:${index}`);
  }
});
document.addEventListener("dragover", (ev) => {
  if (!drag)
    return;
  const zone = ev.target?.closest("[data-drop]");
  if (!zone || !canDrop(drag, zone.dataset.drop))
    return;
  ev.preventDefault();
  if (ev.dataTransfer)
    ev.dataTransfer.dropEffect = "move";
  root.querySelectorAll(".drop-hover").forEach((n) => {
    if (n !== zone)
      n.classList.remove("drop-hover");
  });
  zone.classList.add("drop-hover");
});
document.addEventListener("drop", (ev) => {
  const zone = ev.target?.closest("[data-drop]");
  if (!zone || !drag || screen !== "game")
    return;
  const d = drag;
  drag = null;
  if (!canDrop(d, zone.dataset.drop))
    return;
  ev.preventDefault();
  const index = Number(zone.dataset.i);
  if (zone.dataset.drop === "hand" && d.kind === "shop") {
    clearDragMarks();
    tryBuy(d.index);
    return;
  }
  if (zone.dataset.drop === "field") {
    if (d.kind === "hand")
      match.moveHandToField(d.index, index);
    else if (d.kind === "field")
      match.moveFieldToSlot(d.index, index);
    else if (d.kind === "item") {
      const blocked = match.items[d.index] ? match.equipBlockerReason(d.index, index) : "Esse item não está mais na bandeja.";
      if (!blocked && match.equipItem(d.index, index))
        gameMsg = "";
      else
        gameMsg = blocked ?? "Não foi possível equipar o item.";
    }
  } else if (zone.dataset.drop === "hand") {
    if (d.kind === "field")
      match.moveFieldToHand(d.index);
  }
  sel = null;
  clearDragMarks();
  commit();
});
document.addEventListener("dragend", () => {
  drag = null;
  clearDragMarks();
});
async function boot() {
  render();
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved.username && saved.pin) {
        const res = await api("/api/login", { username: saved.username, pin: saved.pin });
        if (res.ok) {
          account = res.data;
          sessionPin = saved.pin;
          savedRun = readCachedRun(account.username);
          runLoadDone = false;
          runSynced = false;
          screen = "home";
          render();
          loadSavedRun();
          return;
        }
      }
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {}
  screen = "auth";
  render();
}
boot();
