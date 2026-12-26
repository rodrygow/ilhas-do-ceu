// Núcleo do jogo: dados das unidades, classes, raças, itens, sinergias, fusão e simulação de combate.
// Tudo aqui é puro (sem DOM), então dá para portar para Godot/outro motor depois.

export type Keyword = "provocar" | "rajada" | "vampiro" | "escudo" | "reviver" | "ultimo_suspiro";

export type ClassId = "ladina" | "guardiao" | "feiticeira" | "fera";

export type RaceId = "elfo" | "humano" | "anao" | "besta";

export type Rarity = "comum" | "rara" | "epica" | "lendaria";

export const RARITY_NAME: Record<Rarity, string> = {
  comum: "Comum",
  rara: "Rara",
  epica: "Épica",
  lendaria: "Lendária",
};

export const RARITY_ORDER: Rarity[] = ["comum", "rara", "epica", "lendaria"];

// Heróis: 1 habilidade por herói (ativa com custo ou passiva).
// O campo rarity fica pronto para o futuro (comum, rara, épica, lendária).
export type HeroRole = "ativa" | "passiva";
export type HeroAbility = "vento" | "forja" | "sombra";

export interface HeroDef {
  role: HeroRole;
  ability: HeroAbility;
  cost?: number; // custo em ❤ da habilidade ativa
  text: string;
}

export interface UnitDef {
  id: string;
  name: string;
  cost: 1 | 2 | 3 | 4 | 5; // nível da carta = custo em ouro (1 a 5)
  rarity: Rarity; // raridade da carta (comum, rara, épica, lendária)
  cls: ClassId | null; // null = neutro (não conta para sinergia de classe)
  race: RaceId | null; // null = neutro (não conta para sinergia de raça)
  atk: number;
  hp: number;
  keywords: Keyword[];
  icon: string; // emoji provisório; a arte em assets/units/<id>.png|jpg|webp substitui
  art?: string; // id do arquivo de arte em assets/units (padrão = id da carta)
  hero?: HeroDef; // herói: carta neutra com 1 habilidade
}

export const KEYWORD_TEXT: Record<Keyword, string> = {
  provocar: "Provocar — tem de ser atacado antes dos outros.",
  rajada: "Rajada — ataca duas vezes.",
  vampiro: "Vampiro — cura-se com o dano que causa.",
  escudo: "Escudo — ignora o primeiro dano.",
  reviver: "Reviver — ao cair, volta com 1❤ uma vez.",
  ultimo_suspiro: "Último suspiro — ao cair, causa dano igual ao seu ⚔ a um inimigo aleatório.",
};

export const KEYWORD_NAME: Record<Keyword, string> = {
  provocar: "Provocar",
  rajada: "Rajada",
  vampiro: "Vampiro",
  escudo: "Escudo",
  reviver: "Reviver",
  ultimo_suspiro: "Último suspiro",
};

// As artes que você já tem (faisca, ladina, lobo, garca, urso, raposa) são usadas
// por várias cartas do mesmo tema através do campo art.
export const UNITS: UnitDef[] = [
  // nível 1
  { id: "faisca", name: "Faísca", cost: 1, rarity: "comum", cls: "ladina", race: "elfo", atk: 2, hp: 1, keywords: [], icon: "⚡", art: "faisca" },
  { id: "pedrinha", name: "Pedrinha Viva", cost: 1, rarity: "comum", cls: "guardiao", race: "anao", atk: 1, hp: 3, keywords: ["provocar"], icon: "🪨" },
  { id: "broto", name: "Broto de Luz", cost: 1, rarity: "comum", cls: "feiticeira", race: "elfo", atk: 1, hp: 2, keywords: ["reviver"], icon: "🌱" },
  { id: "asa", name: "Asa de Brisa", cost: 1, rarity: "comum", cls: "fera", race: "besta", atk: 2, hp: 1, keywords: ["rajada"], icon: "🪶" },
  { id: "musgo", name: "Musgo Rubro", cost: 1, rarity: "rara", cls: "feiticeira", race: "besta", atk: 1, hp: 2, keywords: ["vampiro", "ultimo_suspiro"], icon: "🍄" },
  { id: "gatuno", name: "Gatuno da Vila", cost: 1, rarity: "comum", cls: "ladina", race: "humano", atk: 2, hp: 1, keywords: [], icon: "🗡️" },
  { id: "escudeiro", name: "Escudeiro", cost: 1, rarity: "comum", cls: "guardiao", race: "humano", atk: 1, hp: 2, keywords: ["provocar", "escudo"], icon: "🛡️" },
  { id: "raposinha", name: "Raposinha Astuta", cost: 1, rarity: "comum", cls: "ladina", race: "besta", atk: 2, hp: 1, keywords: [], icon: "🦊", art: "raposa" },
  // nível 2
  { id: "ladina", name: "Ladina", cost: 2, rarity: "rara", cls: "ladina", race: "elfo", atk: 2, hp: 2, keywords: ["rajada"], icon: "🗡️", art: "ladina" },
  { id: "lobo", name: "Lobo de Névoa", cost: 2, rarity: "comum", cls: "fera", race: "besta", atk: 3, hp: 2, keywords: [], icon: "🐺", art: "lobo" },
  { id: "tartaruga", name: "Tartaruga de Coral", cost: 2, rarity: "comum", cls: "guardiao", race: "besta", atk: 1, hp: 5, keywords: ["provocar"], icon: "🐢" },
  { id: "cabra", name: "Cabra da Colina", cost: 2, rarity: "comum", cls: "fera", race: "besta", atk: 2, hp: 3, keywords: ["vampiro"], icon: "🐐" },
  { id: "escaravelho", name: "Escaravelho Rúnico", cost: 2, rarity: "rara", cls: "guardiao", race: "anao", atk: 2, hp: 2, keywords: ["escudo"], icon: "🪲" },
  { id: "ursozinho", name: "Urso Jovem", cost: 2, rarity: "rara", cls: "guardiao", race: "besta", atk: 2, hp: 3, keywords: ["ultimo_suspiro"], icon: "🐻", art: "urso" },
  { id: "curandeira", name: "Curandeira da Vila", cost: 2, rarity: "rara", cls: "feiticeira", race: "humano", atk: 1, hp: 3, keywords: ["vampiro", "reviver"], icon: "🌿" },
  { id: "mestre", name: "Mestre Espadachim", cost: 2, rarity: "comum", cls: "ladina", race: "humano", atk: 3, hp: 2, keywords: [], icon: "⚔️" },
  // nível 3
  { id: "urso", name: "Urso de Geada", cost: 3, rarity: "rara", cls: "guardiao", race: "besta", atk: 3, hp: 5, keywords: ["provocar", "ultimo_suspiro"], icon: "🐻", art: "urso" },
  { id: "garca", name: "Garça de Papel", cost: 3, rarity: "rara", cls: "feiticeira", race: "elfo", atk: 4, hp: 3, keywords: ["rajada"], icon: "🕊️", art: "garca" },
  { id: "baleia", name: "Baleia das Nuvens", cost: 3, rarity: "rara", cls: "feiticeira", race: "besta", atk: 2, hp: 6, keywords: ["vampiro", "ultimo_suspiro"], icon: "🐋" },
  { id: "tigre", name: "Tigre de Âmbar", cost: 3, rarity: "rara", cls: "fera", race: "besta", atk: 4, hp: 2, keywords: ["escudo"], icon: "🐅" },
  { id: "ourico", name: "Ouriço de Ferro", cost: 3, rarity: "rara", cls: "guardiao", race: "anao", atk: 2, hp: 3, keywords: ["provocar", "escudo"], icon: "🦔" },
  { id: "raposa", name: "Raposa Astral", cost: 3, rarity: "rara", cls: "ladina", race: "elfo", atk: 3, hp: 3, keywords: ["rajada", "vampiro"], icon: "🦊", art: "raposa" },
  { id: "capitao", name: "Capitão da Guarda", cost: 3, rarity: "epica", cls: "guardiao", race: "humano", atk: 3, hp: 5, keywords: ["provocar", "reviver"], icon: "🛡️" },
  { id: "cacador", name: "Caçador de Feras", cost: 3, rarity: "rara", cls: "fera", race: "humano", atk: 4, hp: 2, keywords: ["rajada"], icon: "🏹" },
  { id: "mercenario", name: "Mercenário", cost: 3, rarity: "epica", cls: null, race: null, atk: 4, hp: 4, keywords: ["escudo"], icon: "🪖" },
  // nível 4
  { id: "lua", name: "Lâmina da Lua", cost: 4, rarity: "epica", cls: "ladina", race: "elfo", atk: 5, hp: 4, keywords: ["rajada"], icon: "🌙" },
  { id: "muralha", name: "Muralha de Nuvem", cost: 4, rarity: "epica", cls: "guardiao", race: "anao", atk: 3, hp: 8, keywords: ["provocar", "escudo"], icon: "🛡️" },
  { id: "cometa", name: "Arauto do Cometa", cost: 4, rarity: "epica", cls: "feiticeira", race: "elfo", atk: 5, hp: 4, keywords: ["vampiro", "reviver"], icon: "☄️" },
  { id: "onca", name: "Onça das Nuvens", cost: 4, rarity: "epica", cls: "fera", race: "besta", atk: 5, hp: 5, keywords: ["vampiro"], icon: "🐆" },
  { id: "lobao", name: "Lobo Alfa", cost: 4, rarity: "epica", cls: "fera", race: "besta", atk: 5, hp: 5, keywords: ["rajada"], icon: "🐺", art: "lobo" },
  { id: "paladino", name: "Paladino do Céu", cost: 4, rarity: "epica", cls: "guardiao", race: "humano", atk: 5, hp: 6, keywords: ["provocar", "ultimo_suspiro"], icon: "🛡️" },
  { id: "arcanista", name: "Arcanista Élfico", cost: 4, rarity: "rara", cls: "feiticeira", race: "elfo", atk: 5, hp: 4, keywords: ["rajada"], icon: "✨", art: "faisca" },
  { id: "assassino", name: "Assassino Real", cost: 4, rarity: "epica", cls: "ladina", race: "humano", atk: 5, hp: 4, keywords: ["rajada"], icon: "🗡️" },
  // nível 5
  { id: "mascaras", name: "Rainha das Máscaras", cost: 5, rarity: "lendaria", cls: "ladina", race: "elfo", atk: 6, hp: 5, keywords: ["rajada", "vampiro", "ultimo_suspiro"], icon: "🎭", art: "ladina" },
  { id: "tita", name: "Titã de Névoa", cost: 5, rarity: "lendaria", cls: "guardiao", race: "anao", atk: 5, hp: 10, keywords: ["provocar", "escudo"], icon: "🗿" },
  { id: "estrela", name: "Estrela Cadente", cost: 5, rarity: "lendaria", cls: "feiticeira", race: "elfo", atk: 7, hp: 6, keywords: ["rajada", "ultimo_suspiro"], icon: "🌠" },
  { id: "dragao", name: "Dragão das Nuvens", cost: 5, rarity: "lendaria", cls: "fera", race: "besta", atk: 8, hp: 7, keywords: ["vampiro"], icon: "🐉" },
  { id: "arquimaga", name: "Arquimaga Élfica", cost: 5, rarity: "epica", cls: "feiticeira", race: "elfo", atk: 6, hp: 6, keywords: ["rajada"], icon: "✨", art: "garca" },
  { id: "general", name: "General Anão", cost: 5, rarity: "lendaria", cls: "guardiao", race: "anao", atk: 6, hp: 9, keywords: ["provocar", "ultimo_suspiro"], icon: "🪓" },
  { id: "mestre_ladrao", name: "Mestre dos Ladrões", cost: 5, rarity: "lendaria", cls: "ladina", race: "humano", atk: 7, hp: 5, keywords: ["vampiro", "reviver"], icon: "🗡️" },
  { id: "raposa_nove", name: "Raposa das Nove Caudas", cost: 5, rarity: "lendaria", cls: "fera", race: "elfo", atk: 7, hp: 6, keywords: ["rajada", "reviver"], icon: "🦊", art: "raposa" },
  // heróis neutros (sem arte: usa o emoji). 1 habilidade por herói.
  { id: "hero_vento", name: "Herói do Vento", cost: 3, rarity: "epica", cls: null, race: null, atk: 4, hp: 4, keywords: [], icon: "🌪️", hero: { role: "ativa", ability: "vento", cost: 1, text: "Rajada de Vento (ativa, custo 1❤): no início do combate, causa 2⚔ a um inimigo aleatório e ganha +1⚔." } },
  { id: "hero_forja", name: "Herói da Forja", cost: 3, rarity: "epica", cls: null, race: null, atk: 2, hp: 5, keywords: [], icon: "🔨", hero: { role: "ativa", ability: "forja", cost: 1, text: "Forja (ativa, custo 1❤): no início do combate, concede Escudo a até 2 aliados." } },
  { id: "hero_sombra", name: "Herói das Sombras", cost: 4, rarity: "lendaria", cls: null, race: null, atk: 3, hp: 6, keywords: [], icon: "🌑", hero: { role: "passiva", ability: "sombra", text: "Sombra (passiva): no início do combate, concede Reviver a 1 aliado aleatório." } },
];

export const UNIT_BY_ID: Record<string, UnitDef> = Object.fromEntries(
  UNITS.map((u) => [u.id, u]),
);

export const HEROES: UnitDef[] = UNITS.filter((u) => !!u.hero);

// ---------- adjacência do campo (pronta para efeitos futuros) ----------
// Espaços vizinhos no campo (1-2, 2-3, ...). Só vale para unidades não-heróis
// de tier/raridade superior (Nv 3+, rara ou melhor). Ainda não é ativada em
// efeitos: no T1 (só Nv 1) nada acontece.
export const ADJACENCY_MIN_COST = 3;

export function adjacencyEligible(def: UnitDef): boolean {
  return !def.hero && def.cost >= ADJACENCY_MIN_COST && def.rarity !== "comum";
}

export function adjacentSlots(slot: number, size = 6): number[] {
  const out: number[] = [];
  if (slot > 0 && slot < size) out.push(slot - 1);
  if (slot >= 0 && slot + 1 < size) out.push(slot + 1);
  return out;
}

// Pares vizinhos do campo em que as duas unidades podem usar adjacência.
export function fieldAdjacencies(
  team: UnitInst[],
  size = 6,
): { a: number; b: number; unitA: UnitInst; unitB: UnitInst }[] {
  const out: { a: number; b: number; unitA: UnitInst; unitB: UnitInst }[] = [];
  for (let i = 0; i + 1 < Math.min(size, team.length); i++) {
    const ua = team[i];
    const ub = team[i + 1];
    if (!ua || !ub) continue;
    const da = UNIT_BY_ID[ua.unitId];
    const db = UNIT_BY_ID[ub.unitId];
    if (!da || !db) continue;
    if (!adjacencyEligible(da) || !adjacencyEligible(db)) continue;
    out.push({ a: i, b: i + 1, unitA: ua, unitB: ub });
  }
  return out;
}

// Unidade na mão ou no campo do jogador (o que persiste entre rodadas).
export interface UnitInst {
  uid: number;
  unitId: string;
  stars: 1 | 2 | 3;
  items?: ItemId[];
}

export function statsFor(def: UnitDef, stars: number): { atk: number; hp: number } {
  const mult = 2 ** (stars - 1);
  return { atk: def.atk * mult, hp: def.hp * mult };
}

// Gerador aleatório com semente (mesma semente = mesma luta nos dois lados).
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], rand: () => number): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// Três cópias iguais (mesma unidade e mesmo número de estrelas) viram uma com +1 estrela.
export function mergeTeam(team: UnitInst[]): UnitInst[] {
  let result = [...team];
  let changed = true;
  while (changed) {
    changed = false;
    const groups = new Map<string, UnitInst[]>();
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
        const stars = (keep.stars + 1) as 2 | 3;
        result = result.filter((u) => !remove.has(u));
        result[result.indexOf(keep)] = { ...keep, stars };
        changed = true;
        break;
      }
    }
  }
  return result;
}

// ---------- classes, raças e sinergias ----------

export interface SynergyTier {
  need: number;
  text: string;
  atk?: number;
  hp?: number;
  grant?: Keyword[];
}

export interface SynergyDef {
  name: string;
  icon: string;
  tiers: [SynergyTier, SynergyTier];
}

export interface ClassDef extends SynergyDef {
  id: ClassId;
}

export interface RaceDef extends SynergyDef {
  id: RaceId;
}

export const CLASSES: ClassDef[] = [
  {
    id: "ladina",
    name: "Ladina",
    icon: "🗡️",
    tiers: [
      { need: 2, text: "Ladinas ganham +2⚔", atk: 2 },
      { need: 4, text: "Ladinas ganham +4⚔", atk: 4 },
    ],
  },
  {
    id: "guardiao",
    name: "Guardião",
    icon: "🛡️",
    tiers: [
      { need: 2, text: "Guardiões ganham +4❤", hp: 4 },
      { need: 4, text: "Guardiões ganham +8❤ e Provocar", hp: 8, grant: ["provocar"] },
    ],
  },
  {
    id: "feiticeira",
    name: "Feiticeira",
    icon: "✨",
    tiers: [
      { need: 2, text: "Feiticeiras ganham Vampiro", grant: ["vampiro"] },
      { need: 4, text: "Feiticeiras ganham Vampiro e +3❤", hp: 3, grant: ["vampiro"] },
    ],
  },
  {
    id: "fera",
    name: "Fera",
    icon: "🐾",
    tiers: [
      { need: 2, text: "Feras ganham +1⚔ e +1❤", atk: 1, hp: 1 },
      { need: 4, text: "Feras ganham +3⚔ e +3❤", atk: 3, hp: 3 },
    ],
  },
];

export const RACES: RaceDef[] = [
  {
    id: "elfo",
    name: "Elfo",
    icon: "🧝",
    tiers: [
      { need: 2, text: "Elfos ganham +1⚔ e +2❤", atk: 1, hp: 2 },
      { need: 4, text: "Elfos ganham +3⚔ e +4❤", atk: 3, hp: 4 },
    ],
  },
  {
    id: "humano",
    name: "Humano",
    icon: "🧑",
    tiers: [
      { need: 2, text: "Humanos ganham +2⚔", atk: 2 },
      { need: 4, text: "Humanos ganham +4⚔ e +2❤", atk: 4, hp: 2 },
    ],
  },
  {
    id: "anao",
    name: "Anão",
    icon: "🧔",
    tiers: [
      { need: 2, text: "Anões ganham +3❤", hp: 3 },
      { need: 4, text: "Anões ganham +6❤ e Escudo", hp: 6, grant: ["escudo"] },
    ],
  },
  {
    id: "besta",
    name: "Besta",
    icon: "🐾",
    tiers: [
      { need: 2, text: "Bestas ganham +2❤", hp: 2 },
      { need: 4, text: "Bestas ganham +2⚔ e +4❤", atk: 2, hp: 4 },
    ],
  },
];

export const CLASS_BY_ID: Record<ClassId, ClassDef> = Object.fromEntries(
  CLASSES.map((c) => [c.id, c]),
) as Record<ClassId, ClassDef>;

export const RACE_BY_ID: Record<RaceId, RaceDef> = Object.fromEntries(
  RACES.map((r) => [r.id, r]),
) as Record<RaceId, RaceDef>;

export interface SynergyInfo {
  kind: "classe" | "raca";
  id: string;
  name: string;
  icon: string;
  tiers: [SynergyTier, SynergyTier];
  count: number;
  tier: -1 | 0 | 1; // índice do bônus ativo (-1 = nenhum)
}

function tierOf(count: number, def: SynergyDef): -1 | 0 | 1 {
  return count >= def.tiers[1].need ? 1 : count >= def.tiers[0].need ? 0 : -1;
}

// Conta classes e raças das unidades do campo e diz qual bônus está ativo.
// O Mercenário é neutro (cls e race nulos) e não conta para nenhuma sinergia.
export function synergiesFor(team: UnitInst[]): SynergyInfo[] {
  const classCounts: Record<ClassId, number> = { ladina: 0, guardiao: 0, feiticeira: 0, fera: 0 };
  const raceCounts: Record<RaceId, number> = { elfo: 0, humano: 0, anao: 0, besta: 0 };
  for (const u of team) {
    const def = UNIT_BY_ID[u.unitId];
    if (!def) continue;
    if (def.cls) classCounts[def.cls]++;
    if (def.race) raceCounts[def.race]++;
  }
  const classInfo: SynergyInfo[] = CLASSES.map((c) => {
    const count = classCounts[c.id];
    return { kind: "classe", id: c.id, name: c.name, icon: c.icon, tiers: c.tiers, count, tier: tierOf(count, c) };
  });
  const raceInfo: SynergyInfo[] = RACES.map((r) => {
    const count = raceCounts[r.id];
    return { kind: "raca", id: r.id, name: r.name, icon: r.icon, tiers: r.tiers, count, tier: tierOf(count, r) };
  });
  return [...classInfo, ...raceInfo];
}

// ---------- regras da partida: 3 classes, 3 raças e 1 carta neutra ----------

// Cada partida sorteia 3 das 4 classes, 3 das 4 raças e 1 carta neutra.
export interface MatchRules {
  classes: ClassId[];
  races: RaceId[];
  neutralId: string;
}

export function makeRules(seed: number): MatchRules {
  const rand = rng((seed ^ 0x9e3779b9) >>> 0);
  const classes = CLASSES.map((c) => c.id);
  const races = RACES.map((r) => r.id);
  shuffle(classes, rand);
  shuffle(races, rand);
  const neutrals = UNITS.filter((u) => !u.hero && u.cls === null && u.race === null);
  const neutralId = neutrals[Math.floor(rand() * neutrals.length)]?.id ?? "mercenario";
  return { classes: classes.slice(0, 3), races: races.slice(0, 3), neutralId };
}

// Uma carta só entra na partida se a classe e a raça dela estiverem ativas.
// Carta neutra só entra se for a neutra sorteada para a partida.
// Heróis são especiais: ficam fora das regras e entram pela loja (ver game.ts).
export function isAvailable(def: UnitDef, rules: MatchRules): boolean {
  if (def.hero) return false;
  if (def.cls === null || def.race === null) return def.id === rules.neutralId;
  return rules.classes.includes(def.cls) && rules.races.includes(def.race);
}

export function unitsForRules(rules: MatchRules): UnitDef[] {
  return UNITS.filter((u) => isAvailable(u, rules));
}

// ---------- itens ----------

export type ItemId = "mascara" | "forca" | "vigor" | "escudo" | "rajada" | "vampiro" | "reviver" | "suspiro";

export interface ItemDef {
  id: ItemId;
  name: string;
  icon: string;
  desc: string;
  onlyClass?: ClassId; // Máscara só serve em Ladina
  atk?: number;
  hp?: number;
  keyword?: Keyword;
}

export const ITEMS: ItemDef[] = [
  {
    id: "mascara",
    name: "Máscara",
    icon: "🎭",
    desc: "Só em Ladina: +2⚔, +2❤ e Vampiro.",
    onlyClass: "ladina",
    atk: 2,
    hp: 2,
    keyword: "vampiro",
  },
  { id: "forca", name: "Bônus de Força", icon: "💪", desc: "+3⚔.", atk: 3 },
  { id: "vigor", name: "Bônus de Vigor", icon: "❤️", desc: "+4❤.", hp: 4 },
  { id: "escudo", name: "Bônus de Escudo", icon: "🛡️", desc: "Dá Escudo.", keyword: "escudo" },
  { id: "rajada", name: "Bônus de Rajada", icon: "💨", desc: "Dá Rajada.", keyword: "rajada" },
  { id: "vampiro", name: "Bônus de Vampiro", icon: "🩸", desc: "Dá Vampiro.", keyword: "vampiro" },
  { id: "reviver", name: "Bônus de Reviver", icon: "♻️", desc: "Dá Reviver.", keyword: "reviver" },
  { id: "suspiro", name: "Bônus de Último Suspiro", icon: "💥", desc: "Dá Último suspiro.", keyword: "ultimo_suspiro" },
];

export const ITEM_BY_ID: Record<ItemId, ItemDef> = Object.fromEntries(
  ITEMS.map((it) => [it.id, it]),
) as Record<ItemId, ItemDef>;

export const BONUS_ITEMS: ItemId[] = ["forca", "vigor", "escudo", "rajada", "vampiro", "reviver", "suspiro"];

// Item ganho quando uma unidade evolui de estrela: Ladina ganha Máscara; as outras, um Bônus.
export function itemRewardFor(unitId: string, rand: () => number): ItemId {
  const def = UNIT_BY_ID[unitId];
  if (def && def.cls === "ladina") return "mascara";
  return BONUS_ITEMS[Math.floor(rand() * BONUS_ITEMS.length)];
}

export function canEquip(itemId: ItemId, unitId: string): boolean {
  const it = ITEM_BY_ID[itemId];
  const def = UNIT_BY_ID[unitId];
  if (!it || !def) return false;
  if (!it.onlyClass) return true;
  return it.onlyClass === def.cls;
}

// ---------- lutadores e combate ----------

export interface Fighter {
  uid: number;
  unitId: string;
  name: string;
  icon: string;
  art?: string;
  cls: ClassId | null;
  race: RaceId | null;
  stars: number;
  atk: number;
  hp: number;
  maxHp: number;
  keywords: Keyword[];
  hero?: HeroAbility; // habilidade de herói (1 por herói)
  escudo: boolean;
  revived: boolean; // já usou o Reviver
  died: boolean; // a morte já foi resolvida (Último suspiro disparou)
  items: ItemId[];
}

export function makeFighter(inst: UnitInst): Fighter {
  const def = UNIT_BY_ID[inst.unitId];
  const s = statsFor(def, inst.stars);
  const keywords: Keyword[] = [...def.keywords];
  let bonusAtk = 0;
  let bonusHp = 0;
  const items = [...(inst.items ?? [])];
  for (const id of items) {
    const it = ITEM_BY_ID[id];
    if (!it) continue;
    bonusAtk += it.atk ?? 0;
    bonusHp += it.hp ?? 0;
    if (it.keyword && !keywords.includes(it.keyword)) keywords.push(it.keyword);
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
    atk: s.atk + bonusAtk,
    hp: s.hp + bonusHp,
    maxHp: s.hp + bonusHp,
    keywords,
    hero: def.hero?.ability,
    escudo: keywords.includes("escudo"),
    revived: false,
    died: false,
    items,
  };
}

// Aplica o bônus das sinergias ativas (classe + raça) a cada lutador.
function applySynergies(fighters: Fighter[], team: UnitInst[]): void {
  const syn = synergiesFor(team);
  const classActive = new Map<string, SynergyTier>();
  const raceActive = new Map<string, SynergyTier>();
  for (const s of syn) {
    if (s.tier < 0) continue;
    (s.kind === "classe" ? classActive : raceActive).set(s.id, s.tiers[s.tier]);
  }
  for (const f of fighters) {
    const tiers = [
      f.cls ? classActive.get(f.cls) : undefined,
      f.race ? raceActive.get(f.race) : undefined,
    ];
    for (const t of tiers) {
      if (!t) continue;
      if (t.atk) f.atk += t.atk;
      if (t.hp) {
        f.hp += t.hp;
        f.maxHp += t.hp;
      }
      for (const k of t.grant ?? []) {
        if (!f.keywords.includes(k)) f.keywords.push(k);
      }
    }
    f.escudo = f.keywords.includes("escudo");
  }
}

export interface HitInfo {
  side: "a" | "b"; // lado de quem atacou
  attacker: number; // uid de quem atacou
  target: number; // uid de quem recebeu o golpe
  damage: number; // dano do golpe (0 se a escudo bloqueou)
  healed: number; // vida curada pelo vampiro
  blocked: boolean; // a escudo bloqueou o golpe
  killed: boolean; // o alvo caiu
}

export interface BattleStep {
  text: string;
  a: Fighter[];
  b: Fighter[];
  hit: HitInfo;
}

export interface BattleResult {
  winner: "a" | "b" | "draw";
  damage: number;
  steps: BattleStep[];
  startA: Fighter[];
  startB: Fighter[];
  endA: Fighter[];
  endB: Fighter[];
}

function cloneAll(list: Fighter[]): Fighter[] {
  return list.map((f) => ({ ...f }));
}

// Simulação determinística. Lado "a" = time do jogador (quando for o caso).
// Cada lado ataca em ordem, da esquerda para a direita (índice 0 → último), e volta ao começo.
export function simulate(
  teamA: UnitInst[],
  teamB: UnitInst[],
  seed: number,
  round: number,
): BattleResult {
  const rand = rng(seed);
  const A = teamA.map(makeFighter);
  const B = teamB.map(makeFighter);
  // uids únicos nos dois lados: o log e a animação nunca confundem atacante com alvo
  A.forEach((f, i) => { f.uid = i + 1; });
  B.forEach((f, i) => { f.uid = A.length + i + 1; });
  applySynergies(A, teamA);
  applySynergies(B, teamB);
  const steps: BattleStep[] = [];
  const alive = (arr: Fighter[]) => arr.filter((f) => f.hp > 0);

  let turn: "a" | "b";
  if (alive(A).length > alive(B).length) turn = "a";
  else if (alive(B).length > alive(A).length) turn = "b";
  else turn = rand() < 0.5 ? "a" : "b";

  const cursor = { a: 0, b: 0 };
  let attacks = 0;
  const MAX_ATTACKS = 60;
  // Situação atual (vida, Escudo e Reviver de cada um). Se a mesma situação volta
  // 3 vezes, a luta travou (ex.: dois vampiros que se curam). Ela para e
  // decide por vida total.
  const stateKey = () =>
    `${A.map((f) => `${f.hp}:${f.escudo ? 1 : 0}:${f.revived ? 1 : 0}`).join(",")}|${B.map((f) => `${f.hp}:${f.escudo ? 1 : 0}:${f.revived ? 1 : 0}`).join(",")}`;
  const seen = new Map<string, number>();
  let stalemate = false;

  // Resolve quem caiu: Reviver (volta com 1❤ uma vez) e Último suspiro
  // (causa dano igual ao ⚔ a um inimigo aleatório). Pode encadear mortes.
  const processDeaths = (texts: string[]): void => {
    for (let guard = 0; guard < 60; guard++) {
      const all = [...A, ...B];
      const victim = all.find((f) => f.hp <= 0 && !f.died);
      if (!victim) break;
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
            texts.push(
              `${victim.name} (último suspiro) causa ${victim.atk}⚔ a ${t.name}${t.hp <= 0 ? "" : ` (${t.hp}❤)`}`,
            );
          }
        }
      }
    }
  };

  // Habilidades de heróis no início do combate (1 por herói).
  // Ativas pagam o custo em ❤ do próprio herói; passivas só concedem o efeito.
  const heroOpenings = (side: "a" | "b"): void => {
    const own = side === "a" ? A : B;
    const foe = side === "a" ? B : A;
    for (const f of own) {
      if (f.hp <= 0 || !f.hero) continue;
      if (f.hero === "vento") {
        const cost = 1;
        if (f.hp <= cost) continue;
        f.hp -= cost;
        f.atk += 1;
        const targets = alive(foe);
        const extra: string[] = [];
        if (targets.length === 0) {
          steps.push({
            text: `${f.name} paga ${cost}❤ (Rajada de Vento) e ganha +1⚔`,
            a: cloneAll(A),
            b: cloneAll(B),
            hit: { side, attacker: f.uid, target: f.uid, damage: 0, healed: 0, blocked: false, killed: false },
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
        if (killed) processDeaths(extra);
        const parts = [`${f.name} paga ${cost}❤ (Rajada de Vento) e ganha +1⚔`];
        if (blocked) parts.push(`ataca ${t.name}, mas o Escudo bloqueia`);
        else {
          parts.push(`causa 2⚔ a ${t.name}`);
          if (killed) parts.push(`${t.name} caiu`);
          else parts.push(`agora ${t.hp}❤`);
        }
        parts.push(...extra);
        steps.push({
          text: parts.join(" · "),
          a: cloneAll(A),
          b: cloneAll(B),
          hit: { side, attacker: f.uid, target: t.uid, damage, healed: 0, blocked, killed },
        });
      } else if (f.hero === "forja") {
        const cost = 1;
        if (f.hp <= cost) continue;
        const canShield = alive(own).filter((x) => !x.escudo);
        if (canShield.length === 0) continue;
        f.hp -= cost;
        shuffle(canShield, rand);
        const targets = canShield.slice(0, 2);
        for (const t of targets) t.escudo = true;
        const names = targets.map((t) => t.name).join(" e ");
        steps.push({
          text: `${f.name} paga ${cost}❤ (Forja): concede Escudo a ${names}`,
          a: cloneAll(A),
          b: cloneAll(B),
          hit: { side, attacker: f.uid, target: targets[0].uid, damage: 0, healed: 0, blocked: false, killed: false },
        });
      } else if (f.hero === "sombra") {
        const canRevive = alive(own).filter((x) => !x.keywords.includes("reviver"));
        if (canRevive.length === 0) continue;
        const t = canRevive[Math.floor(rand() * canRevive.length)];
        t.keywords.push("reviver");
        steps.push({
          text: `${f.name} (Sombra) concede Reviver a ${t.name}`,
          a: cloneAll(A),
          b: cloneAll(B),
          hit: { side, attacker: f.uid, target: t.uid, damage: 0, healed: 0, blocked: false, killed: false },
        });
      }
    }
  };
  heroOpenings("a");
  heroOpenings("b");
  processDeaths([]);
  const startA = cloneAll(A);
  const startB = cloneAll(B);

  while (alive(A).length > 0 && alive(B).length > 0 && attacks < MAX_ATTACKS && !stalemate) {
    const own = turn === "a" ? A : B;
    const foe = turn === "a" ? B : A;

    // próximo atacante vivo, da esquerda para a direita, dando a volta na lista
    let attacker: Fighter | null = null;
    for (let k = 0; k < own.length; k++) {
      const idx = (cursor[turn] + k) % own.length;
      if (own[idx].hp > 0) {
        attacker = own[idx];
        cursor[turn] = (idx + 1) % own.length;
        break;
      }
    }
    if (!attacker) break;

    const hits = attacker.keywords.includes("rajada") ? 2 : 1;
    for (let h = 0; h < hits && attacker.hp > 0 && alive(foe).length > 0; h++) {
      attacks++;
      const taunts = alive(foe).filter((f) => f.keywords.includes("provocar"));
      const pool = taunts.length > 0 ? taunts : alive(foe);
      const target = pool[Math.floor(rand() * pool.length)];

      let text: string;
      let hit: HitInfo;
      if (target.escudo) {
        target.escudo = false;
        text = `${attacker.name} (${attacker.atk}⚔) ataca ${target.name}, mas o Escudo bloqueia o dano`;
        hit = { side: turn, attacker: attacker.uid, target: target.uid, damage: 0, healed: 0, blocked: true, killed: false };
      } else {
        const beforeHp = Math.max(0, target.hp);
        target.hp -= attacker.atk;
        const parts = [`${attacker.name} (${attacker.atk}⚔) ataca ${target.name} (${beforeHp}❤)`];
        let healed = 0;
        if (attacker.keywords.includes("vampiro")) {
          const before = attacker.hp;
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + attacker.atk);
          healed = attacker.hp - before;
          if (healed > 0) parts.push(`${attacker.name} cura ${healed}❤`);
        }
        const extra: string[] = [];
        if (target.hp <= 0) processDeaths(extra);
        const dead = target.hp <= 0;
        parts.push(...extra);
        if (dead) parts.push(`${target.name} caiu`);
        else parts.push(`agora ${target.hp}❤`);
        text = parts.join(" · ");
        hit = { side: turn, attacker: attacker.uid, target: target.uid, damage: attacker.atk, healed, blocked: false, killed: dead };
      }
      steps.push({ text, a: cloneAll(A), b: cloneAll(B), hit });
      if (alive(A).length === 0 || alive(B).length === 0) break;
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
  let winner: "a" | "b" | "draw";
  if (aAlive.length === 0 && bAlive.length === 0) winner = "draw";
  else if (aAlive.length === 0) winner = "b";
  else if (bAlive.length === 0) winner = "a";
  else {
    // limite de golpes: ganha quem tiver mais vida somada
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
    endB: cloneAll(B),
  };
}
