// Núcleo do jogo: dados das unidades, classes, raças, itens, sinergias, fusão e simulação de combate.
// Tudo aqui é puro (sem DOM), então dá para portar para Godot/outro motor depois.
// As cartas vêm do catálogo único (src/catalog.ts).

import { TOKEN_IDS, UNITS, UNIT_BY_ID } from "./catalog";

export type Keyword = "provocar" | "rajada" | "vampiro" | "escudo" | "reviver" | "ultimo_suspiro" | "furtivo";

export type ClassId = "ladina" | "guardiao" | "feiticeira" | "fera";

export type RaceId = "elfo" | "humano" | "anao" | "besta" | "undead";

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

export interface CuraDef {
  inicio?: number; // cura no início do combate
  ataque?: number; // cura ao atacar
}

export interface InvocarDef {
  trigger: "morte" | "jogar";
  unitId: string; // id da ficha em TOKEN_UNITS
  atk: number;
  hp: number;
}

export type OnPlayAbility = "gatuno" | "escudeiro" | "faisca";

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
  cura?: CuraDef;
  invocar?: InvocarDef;
  aoJogar?: OnPlayAbility;
}

export const KEYWORD_TEXT: Record<Keyword, string> = {
  provocar: "Provocar — tem de ser atacado antes dos outros.",
  rajada: "Rajada — ataca duas vezes.",
  vampiro: "Vampiro — cura-se com o dano que causa.",
  escudo: "Escudo — ignora o primeiro dano.",
  reviver: "Reviver — ao cair, volta com 1❤ uma vez.",
  ultimo_suspiro: "Último suspiro — ao cair, causa dano igual ao seu ⚔ a um inimigo aleatório.",
  furtivo: "Furtivo — não pode ser alvo de ataques enquanto houver outro aliado visível vivo; perde o Furtivo ao atacar. Se todos os aliados estiverem furtivos, podem ser alvos.",
};

// Habilidades que não são palavras-chave de combate, mas aparecem na lista
// de palavras-chave do "Como jogar".
export const ABILITY_TEXT: Record<"cura" | "invocar" | "ao_jogar", string> = {
  cura: "Cura — no início do combate e/ou ao atacar, cura o aliado vivo com maior HP faltando (maxHp - hp), sem passar do HP máximo. Desempate pela ordem do tabuleiro. Se ninguém estiver ferido, não cura.",
  invocar: "Invocar — coloca uma ficha no campo quando a carta morre ou quando é jogada. A ficha herda classe e raça, e os atributos multiplicam pelas estrelas. Campo cheio não invoca.",
  ao_jogar: "Ao Jogar — efeito que dispara uma vez por rodada, quando a carta entra no campo pela primeira vez. Reposicionar a carta não dispara de novo.",
};

export const KEYWORD_NAME: Record<Keyword, string> = {
  provocar: "Provocar",
  rajada: "Rajada",
  vampiro: "Vampiro",
  escudo: "Escudo",
  reviver: "Reviver",
  ultimo_suspiro: "Último suspiro",
  furtivo: "Furtivo",
};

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
  atkBuff?: number; // bônus permanente de ⚔ na partida (Ao Jogar do Gatuno)
  startDamage?: number; // dano pendente no início do próximo combate (Ao Jogar da Faísca)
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
  shieldLowest?: boolean; // Guarda 2: Escudo no aliado de menor vida no início do combate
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
  draft?: boolean; // false = scaffolding desligado: fora do draft, das regras e da coleção
}

export const CLASSES: ClassDef[] = [
  {
    id: "ladina",
    name: "Sombra",
    icon: "🗡️",
    tiers: [
      { need: 2, text: "Sombras ganham +2⚔", atk: 2 },
      { need: 4, text: "Sombras ganham +4⚔", atk: 4 },
    ],
  },
  {
    id: "guardiao",
    name: "Guarda",
    icon: "🛡️",
    tiers: [
      { need: 2, text: "Guardas ganham +4❤; o aliado de menor vida ganha Escudo no início do combate", hp: 4, shieldLowest: true },
      { need: 4, text: "Guardas ganham +8❤ e Provocar", hp: 8, grant: ["provocar"] },
    ],
  },
  {
    id: "feiticeira",
    name: "Magia",
    icon: "✨",
    tiers: [
      { need: 2, text: "Magias ganham +2⚔", atk: 2 },
      { need: 4, text: "Magias ganham +4⚔ e +2❤", atk: 4, hp: 2 },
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
      { need: 4, text: "Elfos ganham +2⚔ e +4❤", atk: 2, hp: 4 },
    ],
  },
  {
    id: "humano",
    name: "Humano",
    icon: "🧑",
    tiers: [
      { need: 2, text: "Humanos ganham +2⚔", atk: 2 },
      { need: 4, text: "Humanos ganham +2⚔ e +2❤", atk: 2, hp: 2 },
    ],
  },
  {
    id: "anao",
    name: "Anão",
    icon: "🧔",
    tiers: [
      { need: 2, text: "Anões ganham +2❤ e Escudo", hp: 2, grant: ["escudo"] },
      { need: 4, text: "Anões ganham +6❤ e Escudo", hp: 6, grant: ["escudo"] },
    ],
  },
  {
    id: "besta",
    name: "Besta",
    icon: "🐾",
    tiers: [
      { need: 2, text: "Bestas ganham +1⚔ e +2❤", atk: 1, hp: 2 },
      { need: 4, text: "Bestas ganham +2⚔ e +4❤", atk: 2, hp: 4 },
    ],
  },
  {
    // Scaffolding desligado (Etapa A): raça existe no tipo, mas fica fora do jogo.
    id: "undead",
    name: "Morto-vivo",
    icon: "💀",
    draft: false,
    tiers: [
      { need: 2, text: "Mortos-vivos ganham +1⚔ e +1❤", atk: 1, hp: 1 },
      { need: 4, text: "Mortos-vivos ganham +2⚔ e +2❤", atk: 2, hp: 2 },
    ],
  },
];

// Raças que entram no draft e nas regras da partida (draft !== false).
export const DRAFT_RACES: RaceDef[] = RACES.filter((r) => r.draft !== false);

export const CLASS_BY_ID: Record<ClassId, ClassDef> = Object.fromEntries(
  CLASSES.map((c) => [c.id, c]),
) as Record<ClassId, ClassDef>;

// Só raças ativas: undead (draft: false) não entra neste mapa.
export const RACE_BY_ID: Record<RaceId, RaceDef> = Object.fromEntries(
  DRAFT_RACES.map((r) => [r.id, r]),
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

// Contagem máxima mostrada no painel de sinergias (4/4).
export const SYNERGY_MAX_COUNT = 4;

// Conta classes e raças das unidades do campo e diz qual bônus está ativo.
// A Lâmina de Aluguel é neutra (cls e race nulos) e não conta para nenhuma sinergia.
export function synergiesFor(team: UnitInst[]): SynergyInfo[] {
  const classCounts: Record<ClassId, number> = { ladina: 0, guardiao: 0, feiticeira: 0, fera: 0 };
  const raceCounts: Partial<Record<RaceId, number>> = {};
  for (const u of team) {
    const def = UNIT_BY_ID[u.unitId];
    if (!def) continue;
    if (def.cls) classCounts[def.cls]++;
    if (def.race && RACE_BY_ID[def.race]) raceCounts[def.race] = (raceCounts[def.race] ?? 0) + 1;
  }
  const classInfo: SynergyInfo[] = CLASSES.map((c) => {
    const count = classCounts[c.id];
    return { kind: "classe", id: c.id, name: c.name, icon: c.icon, tiers: c.tiers, count, tier: tierOf(count, c) };
  });
  const raceInfo: SynergyInfo[] = DRAFT_RACES.map((r) => {
    const count = raceCounts[r.id] ?? 0;
    return { kind: "raca", id: r.id, name: r.name, icon: r.icon, tiers: r.tiers, count, tier: tierOf(count, r) };
  });
  return [...classInfo, ...raceInfo];
}

// Painel de sinergias: só classes/raças das regras da partida, contagem limitada a 4/4.
// Linhas inativas zeradas (0/2) não aparecem no painel.
export function synergyPanelFor(team: UnitInst[], rules: MatchRules): SynergyInfo[] {
  return synergiesFor(team)
    .filter((s) =>
      (s.kind === "classe"
        ? rules.classes.includes(s.id as ClassId)
        : DRAFT_RACES.some((r) => r.id === s.id) && rules.races.includes(s.id as RaceId)) &&
      s.count > 0,
    )
    .map((s) => ({ ...s, count: Math.min(s.count, SYNERGY_MAX_COUNT) }));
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
  const races = DRAFT_RACES.map((r) => r.id);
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
  onlyClass?: ClassId; // Máscara só serve em Sombra
  atk?: number;
  hp?: number;
  keyword?: Keyword;
}

export const ITEMS: ItemDef[] = [
  {
    id: "mascara",
    name: "Máscara",
    icon: "🎭",
    desc: "Só em Sombra: +2⚔, +2❤ e Vampiro.",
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

// Item ganho quando uma unidade evolui de estrela: Sombra ganha Máscara; as outras, um Bônus.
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
  cura?: CuraDef;
  invocar?: InvocarDef;
  aoJogar?: OnPlayAbility;
  startDamage: number; // dano pendente no início do combate
  escudo: boolean;
  revived: boolean; // já usou o Reviver
  veilRevive?: boolean; // revive concedido pela passiva do Veil (só no combate)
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
  // Furtivo nunca fica junto com Provocar.
  if (keywords.includes("furtivo") && keywords.includes("provocar")) {
    const fi = keywords.indexOf("furtivo");
    if (fi >= 0) keywords.splice(fi, 1);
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
    items,
  };
}

// Bônus de sinergia (classe + raça) que uma unidade recebe com o time de campo atual.
export interface SynergyBonus {
  atk: number;
  hp: number;
  keywords: Keyword[];
}

export function synergyBonusFor(team: UnitInst[], inst: UnitInst): SynergyBonus {
  const def = UNIT_BY_ID[inst.unitId];
  const out: SynergyBonus = { atk: 0, hp: 0, keywords: [] };
  if (!def) return out;
  for (const s of synergiesFor(team)) {
    if (s.tier < 0) continue;
    const match =
      (s.kind === "classe" && def.cls === s.id) || (s.kind === "raca" && def.race === s.id);
    if (!match) continue;
    const t = s.tiers[s.tier];
    out.atk += t.atk ?? 0;
    out.hp += t.hp ?? 0;
    for (const k of t.grant ?? []) if (!out.keywords.includes(k)) out.keywords.push(k);
  }
  return out;
}

// Linha curta do bônus de uma sinergia ativa (para o log de combate).
export function synergyBonusText(t: SynergyTier): string {
  const parts: string[] = [];
  if (t.atk) parts.push(`+${t.atk}⚔`);
  if (t.hp) parts.push(`+${t.hp}❤`);
  for (const k of t.grant ?? []) parts.push(KEYWORD_NAME[k]);
  if (t.shieldLowest) parts.push("Escudo na unidade de menor vida");
  return parts.join(" e ");
}

// Aplica o bônus das sinergias ativas (classe + raça) a cada lutador.
function applySynergies(fighters: Fighter[], team: UnitInst[]): void {
  const syn = synergiesFor(team);
  const classActive = new Map<string, SynergyTier>();
  const raceActive = new Map<string, SynergyTier>();
  let hasShieldLowest = false;
  for (const s of syn) {
    if (s.tier < 0) continue;
    (s.kind === "classe" ? classActive : raceActive).set(s.id, s.tiers[s.tier]);
    if (s.tiers[s.tier].shieldLowest) hasShieldLowest = true;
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
    if (f.keywords.includes("furtivo") && f.keywords.includes("provocar")) {
      const fi = f.keywords.indexOf("furtivo");
      if (fi >= 0) f.keywords.splice(fi, 1);
    }
    f.escudo = f.keywords.includes("escudo");
  }
  // Guarda 2: o aliado vivo de menor vida ganha Escudo no início do combate.
  if (hasShieldLowest) {
    let target: Fighter | null = null;
    for (const f of fighters) {
      if (f.hp <= 0) continue;
      if (!target || f.hp < target.hp) target = f;
    }
    if (target) {
      if (!target.keywords.includes("escudo")) target.keywords.push("escudo");
      target.escudo = true;
    }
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

const MAX_FIELD_SIZE = 6;

// Cura: escolhe o aliado vivo com maior HP faltando (maxHp - hp).
// Empate: vence quem aparece primeiro no tabuleiro (ordem estável).
export function pickHealTarget<T extends { hp: number; maxHp: number }>(own: T[]): T | null {
  let best: T | null = null;
  let bestMissing = 0;
  for (const f of own) {
    if (f.hp <= 0 || f.hp >= f.maxHp) continue;
    const missing = f.maxHp - f.hp;
    if (!best || missing > bestMissing) {
      best = f;
      bestMissing = missing;
    }
  }
  return best;
}

// Contexto opcional de Veils por lado. Sem ctx, a simulação é idêntica à base.
export interface SimulateCtx {
  veilA?: string;
  veilB?: string;
}

// Simulação determinística. Lado "a" = time do jogador (quando for o caso).
// Cada lado ataca em ordem, da esquerda para a direita (índice 0 → último), e volta ao começo.
export function simulate(
  teamA: UnitInst[],
  teamB: UnitInst[],
  seed: number,
  round: number,
  ctx?: SimulateCtx,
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
  // Log de ativação: uma linha por sinergia ativa, por lado.
  const synergySteps = (side: "a" | "b", team: UnitInst[]): void => {
    const own = side === "a" ? A : B;
    for (const s of synergiesFor(team)) {
      if (s.tier < 0) continue;
      const t = s.tiers[s.tier];
      const bonus = synergyBonusText(t);
      if (!bonus) continue;
      const unit = own.find((f) => (s.kind === "classe" ? f.cls === s.id : f.race === s.id));
      if (!unit) continue;
      steps.push({
        text: `Sinergia ${s.name} ${t.need} ativa: ${bonus}`,
        a: cloneAll(A),
        b: cloneAll(B),
        hit: { side, attacker: 0, target: 0, damage: 0, healed: 0, blocked: false, killed: false },
      });
    }
  };
  synergySteps("a", teamA);
  synergySteps("b", teamB);
  // Passiva do Veil Necromante: depois das sinergias e antes das aberturas,
  // a 1ª e a última unidade não-token do lado (ordem estável do campo) que
  // ainda não tenha Reviver ganham 1 revive de combate com 1❤. Não dispara
  // Ao Jogar, não mexe em playedThisRound e não consome rand.
  const veilPassives = (side: "a" | "b", veilId: string | undefined): void => {
    if (veilId !== "necromante") return;
    const own = side === "a" ? A : B;
    const eligible = own.filter(
      (f) =>
        f.hp > 0 && !TOKEN_IDS.has(f.unitId) && !f.keywords.includes("reviver") && !f.veilRevive,
    );
    if (eligible.length === 0) return;
    const targets = eligible.length === 1 ? [eligible[0]] : [eligible[0], eligible[eligible.length - 1]];
    for (const t of targets) {
      t.keywords.push("reviver");
      t.veilRevive = true;
    }
    steps.push({
      text: `Necromante (Veil) concede Reviver de combate a ${targets.map((t) => t.name).join(" e ")}`,
      a: cloneAll(A),
      b: cloneAll(B),
      hit: { side, attacker: 0, target: targets[0].uid, damage: 0, healed: 0, blocked: false, killed: false },
    });
  };
  veilPassives("a", ctx?.veilA);
  veilPassives("b", ctx?.veilB);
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
    `${A.map((f) => `${f.hp}:${f.escudo ? 1 : 0}:${f.revived ? 1 : 0}:${f.keywords.includes("furtivo") ? 1 : 0}`).join(",")}|${B.map((f) => `${f.hp}:${f.escudo ? 1 : 0}:${f.revived ? 1 : 0}:${f.keywords.includes("furtivo") ? 1 : 0}`).join(",")}`;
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
      // Invocar ao morrer: entra uma ficha em espaço livre do campo.
      if (victim.invocar && victim.invocar.trigger === "morte") {
        const own = A.includes(victim) ? A : B;
        const def = UNIT_BY_ID[victim.invocar.unitId];
        if (def && own.length < MAX_FIELD_SIZE) {
          const mult = 2 ** (victim.stars - 1);
          let maxUid = 0;
          for (const x of [...A, ...B]) maxUid = Math.max(maxUid, x.uid);
          const nf: Fighter = {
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
            items: [],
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
        const targets = canShield.slice(0, 1);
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
  // Cura: alvo é o aliado vivo com maior HP faltando (maxHp - hp).
  // Empate: vence quem aparece primeiro no tabuleiro. Nunca alvo cheio,
  // nunca morto. Só entra quem está vivo e ferido (0 < hp < maxHp).
  const mostWounded = (own: Fighter[]): Fighter | null => pickHealTarget(own);
  const healAlly = (own: Fighter[], amount: number): { target: Fighter | null; healed: number } => {
    const t = mostWounded(own);
    if (!t || amount <= 0) return { target: null, healed: 0 };
    const before = t.hp;
    t.hp = Math.min(t.maxHp, t.hp + amount);
    const healed = t.hp - before;
    return healed > 0 ? { target: t, healed } : { target: null, healed: 0 };
  };
  const curaOpenings = (side: "a" | "b"): void => {
    const own = side === "a" ? A : B;
    for (const f of own) {
      if (f.hp <= 0 || !f.cura || !f.cura.inicio) continue;
      const { target, healed } = healAlly(own, f.cura.inicio);
      if (!target || healed <= 0) {
        steps.push({
          text: `${f.name} (Cura): nenhum aliado ferido, não cura`,
          a: cloneAll(A),
          b: cloneAll(B),
          hit: { side, attacker: f.uid, target: f.uid, damage: 0, healed: 0, blocked: false, killed: false },
        });
        continue;
      }
      const text = `${f.name} (Cura) cura ${healed}❤ em ${target.name} (${target.hp}❤)`;
      steps.push({
        text,
        a: cloneAll(A),
        b: cloneAll(B),
        hit: { side, attacker: f.uid, target: target.uid, damage: 0, healed, blocked: false, killed: false },
      });
    }
  };
  // Ao Jogar da Faísca: 1 de dano a um inimigo aleatório no início do combate.
  const faiscaOpenings = (side: "a" | "b"): void => {
    const own = side === "a" ? A : B;
    const foe = side === "a" ? B : A;
    for (const f of own) {
      if (f.hp <= 0 || f.startDamage <= 0) continue;
      const foes = alive(foe);
      const dmg = f.startDamage;
      f.startDamage = 0;
      if (foes.length === 0) continue;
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
      const extra: string[] = [];
      const killed = t.hp <= 0;
      if (killed) processDeaths(extra);
      const parts = [`${f.name} (Ao jogar) causa ${dmg}⚔ a ${t.name}`];
      if (blocked) parts.push("mas o Escudo bloqueia");
      else if (killed) parts.push(`${t.name} caiu`);
      else parts.push(`agora ${t.hp}❤`);
      parts.push(...extra);
      steps.push({
        text: parts.join(" · "),
        a: cloneAll(A),
        b: cloneAll(B),
        hit: { side, attacker: f.uid, target: t.uid, damage: dealt, healed: 0, blocked, killed },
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
    // Furtivo termina quando a unidade ataca.
    let lostFurtivo = false;
    if (attacker.keywords.includes("furtivo")) {
      attacker.keywords = attacker.keywords.filter((k) => k !== "furtivo");
      lostFurtivo = true;
    }
    for (let h = 0; h < hits && attacker.hp > 0 && alive(foe).length > 0; h++) {
      attacks++;
      const furtivoNote = lostFurtivo ? " · perde Furtivo" : "";
      lostFurtivo = false;
      // Furtivo só pode ser alvo se não houver outro aliado visível vivo.
      const foeAlive = alive(foe);
      const visible = foeAlive.filter((f) => !f.keywords.includes("furtivo"));
      const targetable = visible.length > 0 ? visible : foeAlive;
      const taunts = targetable.filter((f) => f.keywords.includes("provocar"));
      const pool = taunts.length > 0 ? taunts : targetable;
      // Guarda explícita: uma unidade nunca ataca a si mesma.
      const poolNoSelf = pool.filter((f) => f.uid !== attacker.uid);
      const targetPool = poolNoSelf.length > 0 ? poolNoSelf : pool;
      const target = targetPool[Math.floor(rand() * targetPool.length)];

      let text: string;
      let hit: HitInfo;
      if (target.escudo) {
        target.escudo = false;
        const parts = [`${attacker.name} (${attacker.atk}⚔) ataca ${target.name}, mas o Escudo bloqueia o dano`];
        if (furtivoNote) parts.push("perde Furtivo");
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
        if (furtivoNote) parts.push("perde Furtivo");
        let healed = 0;
        if (attacker.keywords.includes("vampiro")) {
          const before = attacker.hp;
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + attacker.atk);
          healed = attacker.hp - before;
          if (healed > 0) parts.push(`${attacker.name} cura ${healed}❤`);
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
