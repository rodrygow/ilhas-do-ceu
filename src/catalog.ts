// Catálogo único de cartas: cada unidade tem sua definição base (classe e raça)
// e uma lista de variantes de raridade (id da carta -> stats e raridade).
// Preparado para o futuro Dealer: 1 variante equipada por unidade.
// Nesta versão cada carta atual é apenas a variante base da sua unidade.
// Fonte única de classe, raça, raridade e stats: nenhum outro módulo define cartas.

import type { ClassId, CuraDef, HeroDef, InvocarDef, Keyword, OnPlayAbility, RaceId, Rarity, UnitDef } from "./core";

export interface CardVariant {
  id: string; // id da carta (save, coleção, deck, times e arte dependem dele)
  unitId: string; // unidade dona desta variante
  name: string;
  cost: 1 | 2 | 3 | 4 | 5; // nível da carta = custo em ouro (1 a 5)
  rarity: Rarity; // raridade da variante
  atk: number;
  hp: number;
  keywords: Keyword[];
  icon: string; // emoji provisório; a arte em assets/units/<id>.png|jpg|webp substitui
  art?: string; // id do arquivo de arte em assets/units (padrão = id da carta)
  hero?: HeroDef; // herói: carta neutra com 1 habilidade
  cura?: CuraDef; // cura no início do combate e/ou ao atacar
  invocar?: InvocarDef; // invoca uma ficha ao morrer ou ao jogar
  aoJogar?: OnPlayAbility; // efeito ao sair da mão para o campo
}

export interface CatalogUnit {
  id: string; // id da unidade (igual ao id da variante base)
  cls: ClassId | null; // null = neutro (não conta para sinergia de classe)
  race: RaceId | null; // null = neutro (não conta para sinergia de raça)
  variants: CardVariant[]; // variantes de raridade; a primeira é a base
}

// As artes que você já tem (faisca, ladina, lobo, garca, urso, ursozinho, raposa)
// são usadas por cartas do mesmo tema através do campo art.
export const CATALOG: CatalogUnit[] = [
  // nível 1
  {
    id: "faisca",
    cls: "ladina",
    race: "elfo",
    variants: [
      { id: "faisca", unitId: "faisca", name: "Faísca", cost: 1, rarity: "comum", atk: 2, hp: 1, keywords: [], icon: "⚡", aoJogar: "faisca" },
    ],
  },
  {
    id: "pedrinha",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "pedrinha", unitId: "pedrinha", name: "Pedrinha Viva", cost: 1, rarity: "comum", atk: 1, hp: 3, keywords: ["provocar"], icon: "🪨" },
    ],
  },
  {
    id: "broto",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "broto", unitId: "broto", name: "Broto de Luz", cost: 1, rarity: "comum", atk: 1, hp: 2, keywords: ["reviver"], icon: "🌱", cura: { inicio: 1 } },
    ],
  },
  {
    id: "asa",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "asa", unitId: "asa", name: "Asa de Brisa", cost: 1, rarity: "comum", atk: 2, hp: 1, keywords: ["rajada"], icon: "🪶" },
    ],
  },
  {
    id: "musgo",
    cls: "feiticeira",
    race: "besta",
    variants: [
      { id: "musgo", unitId: "musgo", name: "Musgo Rubro", cost: 1, rarity: "rara", atk: 1, hp: 2, keywords: ["vampiro", "ultimo_suspiro"], icon: "🍄", invocar: { trigger: "morte", unitId: "ficha_broto", atk: 1, hp: 1 } },
    ],
  },
  {
    id: "gatuno",
    cls: "ladina",
    race: "humano",
    variants: [
      { id: "gatuno", unitId: "gatuno", name: "Gatuno da Vila", cost: 1, rarity: "comum", atk: 2, hp: 1, keywords: ["furtivo"], icon: "🗡️", aoJogar: "gatuno" },
    ],
  },
  {
    id: "escudeiro",
    cls: "guardiao",
    race: "humano",
    variants: [
      { id: "escudeiro", unitId: "escudeiro", name: "Escudeiro", cost: 1, rarity: "comum", atk: 1, hp: 2, keywords: ["provocar", "escudo"], icon: "🛡️", aoJogar: "escudeiro" },
    ],
  },
  {
    id: "raposinha",
    cls: "ladina",
    race: "besta",
    variants: [
      { id: "raposinha", unitId: "raposinha", name: "Raposinha Astuta", cost: 1, rarity: "comum", atk: 2, hp: 1, keywords: ["furtivo"], icon: "🦊" },
    ],
  },
  // nível 2
  {
    id: "ladina",
    cls: "ladina",
    race: "elfo",
    variants: [
      { id: "ladina", unitId: "ladina", name: "Lâmina Furtiva", cost: 2, rarity: "rara", atk: 2, hp: 2, keywords: ["rajada", "furtivo"], icon: "🗡️" },
    ],
  },
  {
    id: "lobo",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "lobo", unitId: "lobo", name: "Lobo de Névoa", cost: 2, rarity: "comum", atk: 3, hp: 2, keywords: [], icon: "🐺" },
    ],
  },
  {
    id: "tartaruga",
    cls: "guardiao",
    race: "besta",
    variants: [
      { id: "tartaruga", unitId: "tartaruga", name: "Tartaruga de Coral", cost: 2, rarity: "comum", atk: 1, hp: 5, keywords: ["provocar"], icon: "🐢" },
    ],
  },
  {
    id: "cabra",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "cabra", unitId: "cabra", name: "Cabra da Colina", cost: 2, rarity: "comum", atk: 2, hp: 3, keywords: ["vampiro"], icon: "🐐" },
    ],
  },
  {
    id: "escaravelho",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "escaravelho", unitId: "escaravelho", name: "Escaravelho Rúnico", cost: 2, rarity: "rara", atk: 2, hp: 2, keywords: ["escudo"], icon: "🪲" },
    ],
  },
  {
    id: "ursozinho",
    cls: "guardiao",
    race: "besta",
    variants: [
      { id: "ursozinho", unitId: "ursozinho", name: "Urso Jovem", cost: 2, rarity: "rara", atk: 2, hp: 3, keywords: ["ultimo_suspiro"], icon: "🐻", art: "ursozinho" },
    ],
  },
  {
    id: "curandeira",
    cls: "feiticeira",
    race: "humano",
    variants: [
      { id: "curandeira", unitId: "curandeira", name: "Apoio da Vila", cost: 2, rarity: "rara", atk: 1, hp: 3, keywords: ["reviver"], icon: "🌿", cura: { inicio: 2, ataque: 2 } },
    ],
  },
  {
    id: "mestre",
    cls: "ladina",
    race: "humano",
    variants: [
      { id: "mestre", unitId: "mestre", name: "Mestre Espadachim", cost: 2, rarity: "comum", atk: 3, hp: 2, keywords: [], icon: "⚔️" },
    ],
  },
  // nível 3
  {
    id: "urso",
    cls: "guardiao",
    race: "besta",
    variants: [
      { id: "urso", unitId: "urso", name: "Urso de Geada", cost: 3, rarity: "rara", atk: 3, hp: 5, keywords: ["provocar", "ultimo_suspiro"], icon: "🐻", art: "urso" },
    ],
  },
  {
    id: "garca",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "garca", unitId: "garca", name: "Garça de Papel", cost: 3, rarity: "rara", atk: 4, hp: 3, keywords: ["rajada"], icon: "🕊️" },
    ],
  },
  {
    id: "baleia",
    cls: "feiticeira",
    race: "besta",
    variants: [
      { id: "baleia", unitId: "baleia", name: "Baleia das Nuvens", cost: 3, rarity: "rara", atk: 2, hp: 6, keywords: ["vampiro", "ultimo_suspiro"], icon: "🐋", invocar: { trigger: "morte", unitId: "ficha_peixe", atk: 2, hp: 2 } },
    ],
  },
  {
    id: "tigre",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "tigre", unitId: "tigre", name: "Tigre de Âmbar", cost: 3, rarity: "rara", atk: 4, hp: 2, keywords: ["escudo"], icon: "🐅" },
    ],
  },
  {
    id: "ourico",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "ourico", unitId: "ourico", name: "Ouriço de Ferro", cost: 3, rarity: "rara", atk: 2, hp: 3, keywords: ["provocar", "escudo"], icon: "🦔" },
    ],
  },
  {
    id: "raposa",
    cls: "ladina",
    race: "elfo",
    variants: [
      { id: "raposa", unitId: "raposa", name: "Raposa Astral", cost: 3, rarity: "rara", atk: 3, hp: 3, keywords: ["rajada", "vampiro"], icon: "🦊" },
    ],
  },
  {
    id: "capitao",
    cls: "guardiao",
    race: "humano",
    variants: [
      { id: "capitao", unitId: "capitao", name: "Comando da Guarda", cost: 3, rarity: "epica", atk: 3, hp: 5, keywords: ["provocar", "reviver"], icon: "🛡️" },
    ],
  },
  {
    id: "cacador",
    cls: "fera",
    race: "humano",
    variants: [
      { id: "cacador", unitId: "cacador", name: "Caça-Feras", cost: 3, rarity: "rara", atk: 4, hp: 2, keywords: ["rajada"], icon: "🏹" },
    ],
  },
  {
    id: "mercenario",
    cls: null,
    race: null,
    variants: [
      { id: "mercenario", unitId: "mercenario", name: "Lâmina de Aluguel", cost: 3, rarity: "epica", atk: 4, hp: 4, keywords: ["escudo"], icon: "🪖" },
    ],
  },
  // nível 4
  {
    id: "lua",
    cls: "ladina",
    race: "elfo",
    variants: [
      { id: "lua", unitId: "lua", name: "Lâmina da Lua", cost: 4, rarity: "epica", atk: 5, hp: 4, keywords: ["rajada"], icon: "🌙" },
    ],
  },
  {
    id: "muralha",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "muralha", unitId: "muralha", name: "Muralha de Nuvem", cost: 4, rarity: "epica", atk: 3, hp: 8, keywords: ["provocar", "escudo"], icon: "🛡️" },
    ],
  },
  {
    id: "cometa",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "cometa", unitId: "cometa", name: "Arauto do Cometa", cost: 4, rarity: "epica", atk: 5, hp: 4, keywords: ["vampiro", "reviver"], icon: "☄️" },
    ],
  },
  {
    id: "onca",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "onca", unitId: "onca", name: "Onça das Nuvens", cost: 4, rarity: "epica", atk: 5, hp: 5, keywords: ["vampiro"], icon: "🐆" },
    ],
  },
  {
    id: "lobao",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "lobao", unitId: "lobao", name: "Lobo Alfa", cost: 4, rarity: "epica", atk: 5, hp: 5, keywords: ["rajada"], icon: "🐺", invocar: { trigger: "jogar", unitId: "ficha_lobo", atk: 2, hp: 1 } },
    ],
  },
  {
    id: "paladino",
    cls: "guardiao",
    race: "humano",
    variants: [
      { id: "paladino", unitId: "paladino", name: "Paladino do Céu", cost: 4, rarity: "epica", atk: 5, hp: 6, keywords: ["provocar", "ultimo_suspiro"], icon: "🛡️" },
    ],
  },
  {
    id: "arcanista",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "arcanista", unitId: "arcanista", name: "Arcanista Élfico", cost: 4, rarity: "rara", atk: 5, hp: 4, keywords: ["rajada"], icon: "✨" },
    ],
  },
  {
    id: "assassino",
    cls: "ladina",
    race: "humano",
    variants: [
      { id: "assassino", unitId: "assassino", name: "Lâmina Real", cost: 4, rarity: "epica", atk: 6, hp: 3, keywords: ["rajada", "furtivo"], icon: "🗡️" },
    ],
  },
  // nível 5
  {
    id: "mascaras",
    cls: "ladina",
    race: "elfo",
    variants: [
      { id: "mascaras", unitId: "mascaras", name: "Coroa das Máscaras", cost: 5, rarity: "lendaria", atk: 6, hp: 5, keywords: ["rajada", "vampiro", "ultimo_suspiro"], icon: "🎭" },
    ],
  },
  {
    id: "tita",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "tita", unitId: "tita", name: "Titã de Névoa", cost: 5, rarity: "lendaria", atk: 5, hp: 10, keywords: ["provocar", "escudo"], icon: "🗿" },
    ],
  },
  {
    id: "estrela",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "estrela", unitId: "estrela", name: "Estrela Cadente", cost: 5, rarity: "lendaria", atk: 7, hp: 6, keywords: ["rajada", "ultimo_suspiro"], icon: "🌠" },
    ],
  },
  {
    id: "dragao",
    cls: "fera",
    race: "besta",
    variants: [
      { id: "dragao", unitId: "dragao", name: "Dragão das Nuvens", cost: 5, rarity: "lendaria", atk: 8, hp: 7, keywords: ["vampiro"], icon: "🐉" },
    ],
  },
  {
    id: "arquimaga",
    cls: "feiticeira",
    race: "elfo",
    variants: [
      { id: "arquimaga", unitId: "arquimaga", name: "Arcanista de Éter", cost: 5, rarity: "epica", atk: 6, hp: 6, keywords: ["rajada"], icon: "✨" },
    ],
  },
  {
    id: "general",
    cls: "guardiao",
    race: "anao",
    variants: [
      { id: "general", unitId: "general", name: "General Anão", cost: 5, rarity: "lendaria", atk: 6, hp: 9, keywords: ["provocar", "ultimo_suspiro"], icon: "🪓" },
    ],
  },
  {
    id: "mestre_ladrao",
    cls: "ladina",
    race: "humano",
    variants: [
      { id: "mestre_ladrao", unitId: "mestre_ladrao", name: "Mestre dos Ladrões", cost: 5, rarity: "lendaria", atk: 7, hp: 5, keywords: ["vampiro", "reviver"], icon: "🗡️" },
    ],
  },
  {
    id: "raposa_nove",
    cls: "fera",
    race: "elfo",
    variants: [
      { id: "raposa_nove", unitId: "raposa_nove", name: "Raposa das Nove Caudas", cost: 5, rarity: "lendaria", atk: 7, hp: 6, keywords: ["rajada", "reviver"], icon: "🦊" },
    ],
  },
  // núcleo undead (Etapa B): raça com draft: false, fora do jogo por enquanto.
  // Cartas provisórias: excluídas de booster, coleção, loja e troca de fragmentos.
  {
    id: "esqueleto",
    cls: "guardiao",
    race: "undead",
    variants: [
      { id: "esqueleto", unitId: "esqueleto", name: "Esqueleto Lacaio", cost: 1, rarity: "comum", atk: 1, hp: 2, keywords: ["provocar"], icon: "🦴" },
    ],
  },
  {
    id: "zumbi",
    cls: "ladina",
    race: "undead",
    variants: [
      { id: "zumbi", unitId: "zumbi", name: "Zumbi Errante", cost: 2, rarity: "comum", atk: 2, hp: 2, keywords: ["reviver"], icon: "🧟" },
    ],
  },
  {
    id: "necrofago",
    cls: "fera",
    race: "undead",
    variants: [
      { id: "necrofago", unitId: "necrofago", name: "Necrófago", cost: 3, rarity: "rara", atk: 3, hp: 3, keywords: ["vampiro"], icon: "🦇", invocar: { trigger: "morte", unitId: "ficha_esqueleto", atk: 1, hp: 1 } },
    ],
  },
  {
    id: "cavaleiro_morto",
    cls: "guardiao",
    race: "undead",
    variants: [
      { id: "cavaleiro_morto", unitId: "cavaleiro_morto", name: "Cavaleiro Morto", cost: 4, rarity: "epica", atk: 4, hp: 5, keywords: ["provocar", "escudo"], icon: "⚔️" },
    ],
  },
  {
    id: "lich",
    cls: "feiticeira",
    race: "undead",
    variants: [
      { id: "lich", unitId: "lich", name: "Lich Rei", cost: 5, rarity: "lendaria", atk: 6, hp: 6, keywords: ["rajada", "ultimo_suspiro"], icon: "🔮", invocar: { trigger: "morte", unitId: "ficha_esqueleto", atk: 2, hp: 2 } },
    ],
  },
  // heróis neutros (sem arte: usa o emoji). 1 habilidade por herói.
  {
    id: "hero_vento",
    cls: null,
    race: null,
    variants: [
      { id: "hero_vento", unitId: "hero_vento", name: "Avatar do Vento", cost: 3, rarity: "epica", atk: 4, hp: 4, keywords: [], icon: "🌪️", hero: { role: "ativa", ability: "vento", cost: 1, text: "Rajada de Vento (ativa, custo 1❤): no início do combate, causa 2⚔ a um inimigo aleatório e ganha +1⚔." } },
    ],
  },
  {
    id: "hero_forja",
    cls: null,
    race: null,
    variants: [
      { id: "hero_forja", unitId: "hero_forja", name: "Avatar da Forja", cost: 3, rarity: "epica", atk: 2, hp: 5, keywords: [], icon: "🔨", hero: { role: "ativa", ability: "forja", cost: 1, text: "Forja (ativa, custo 1❤): no início do combate, concede Escudo a 1 aliado." } },
    ],
  },
  {
    id: "hero_sombra",
    cls: null,
    race: null,
    variants: [
      { id: "hero_sombra", unitId: "hero_sombra", name: "Avatar das Sombras", cost: 4, rarity: "lendaria", atk: 3, hp: 6, keywords: [], icon: "🌑", hero: { role: "passiva", ability: "sombra", text: "Sombra (passiva): no início do combate, concede Reviver a 1 aliado aleatório." } },
    ],
  },
];

// Cartas liberadas hoje: uma por variante do catálogo, com a classe e a raça da unidade.
export const UNITS: UnitDef[] = CATALOG.flatMap((u) =>
  u.variants.map((v) => {
    const def: UnitDef = {
      id: v.id,
      name: v.name,
      cost: v.cost,
      rarity: v.rarity,
      cls: u.cls,
      race: u.race,
      atk: v.atk,
      hp: v.hp,
      keywords: v.keywords,
      icon: v.icon,
    };
    if (v.art) def.art = v.art;
    if (v.hero) def.hero = v.hero;
    if (v.cura) def.cura = v.cura;
    if (v.invocar) def.invocar = v.invocar;
    if (v.aoJogar) def.aoJogar = v.aoJogar;
    return def;
  }),
);

// Fichas invocadas: entram só no campo, não aparecem na loja, no deck ou na coleção.
export const TOKEN_UNITS: UnitDef[] = [
  { id: "ficha_broto", name: "Broto", cost: 1, rarity: "comum", cls: "feiticeira", race: "besta", atk: 1, hp: 1, keywords: [], icon: "🌱" },
  { id: "ficha_peixe", name: "Peixe de Nuvem", cost: 1, rarity: "comum", cls: "feiticeira", race: "besta", atk: 2, hp: 2, keywords: [], icon: "🐟" },
  { id: "ficha_lobo", name: "Lobo Jovem", cost: 1, rarity: "comum", cls: "fera", race: "besta", atk: 2, hp: 1, keywords: [], icon: "🐺" },
  // Ficha do núcleo undead: entra só por Invocar ao morrer.
  { id: "ficha_esqueleto", name: "Esqueleto", cost: 1, rarity: "comum", cls: "guardiao", race: "undead", atk: 1, hp: 1, keywords: [], icon: "🦴" },
];
export const TOKEN_IDS: Set<string> = new Set(TOKEN_UNITS.map((u) => u.id));

export const UNIT_BY_ID: Record<string, UnitDef> = Object.fromEntries(
  [...UNITS, ...TOKEN_UNITS].map((u) => [u.id, u]),
);

export const HEROES: UnitDef[] = UNITS.filter((u) => !!u.hero);
