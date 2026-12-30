// Coleção do jogador: cartas que ele tem, boosters de 6 cartas e o deck usado nas partidas.

import { RACE_BY_ID, RARITY_ORDER, type RaceId, type Rarity } from "./core";
import { UNITS, UNIT_BY_ID } from "./catalog";

// Carta provisória: raça desligada (draft: false), como undead. Fica fora de tudo.
export function isProvisionalCard(race: RaceId | null): boolean {
  return race !== null && !RACE_BY_ID[race];
}

export const BOOSTER_SIZE = 6;
export const DECK_SIZE = 10;
export const MAX_DECK_COPIES = 3;

// Cópias além das 3 usadas no deck viram fragmentos. Cada raridade dá um valor.
// Os fragmentos trocam por cartas na loja da coleção (mesma raridade).
export const FRAGMENTS_PER_RARITY: Record<Rarity, number> = {
  comum: 5,
  rara: 10,
  epica: 20,
  lendaria: 40,
};
export const FRAGMENTS_TEXT = "Comum 5 · Rara 10 · Épica 20 · Lendária 40";

// Custo em fragmentos da mesma raridade para trocar por 1 carta.
export const FRAGMENT_CARD_COST: Record<Rarity, number> = {
  comum: 10,
  rara: 20,
  epica: 40,
  lendaria: 80,
};
export const FRAGMENT_COST_TEXT = "Comum 10 · Rara 20 · Épica 40 · Lendária 80";

export function fragmentCostFor(cardId: string): number | null {
  const def = UNIT_BY_ID[cardId];
  return def ? FRAGMENT_CARD_COST[def.rarity] : null;
}

export function emptyFragments(): Record<Rarity, number> {
  return { comum: 0, rara: 0, epica: 0, lendaria: 0 };
}

export function normalizeFragments(raw: unknown): Record<Rarity, number> {
  const out = emptyFragments();
  if (raw && typeof raw === "object") {
    for (const r of RARITY_ORDER) {
      const n = (raw as Record<string, unknown>)[r];
      if (typeof n === "number" && Number.isFinite(n) && n > 0) out[r] = Math.floor(n);
    }
  }
  return out;
}

// Um booster tem 3 comuns, 2 raras e 1 carta especial:
// 60% rara, 30% épica e 10% lendária.
export const BOOSTER_ODDS_TEXT =
  "3 comuns, 2 raras e 1 especial (60% rara · 30% épica · 10% lendária)";

const LAST_SLOT: { rarity: Rarity; chance: number }[] = [
  { rarity: "rara", chance: 0.6 },
  { rarity: "epica", chance: 0.3 },
  { rarity: "lendaria", chance: 0.1 },
];

// Heróis ficam fora dos boosters: eles entram pela loja da partida.
const CARDS_BY_RARITY: Record<Rarity, string[]> = {
  comum: UNITS.filter((u) => !u.hero && !isProvisionalCard(u.race) && u.rarity === "comum").map((u) => u.id),
  rara: UNITS.filter((u) => !u.hero && !isProvisionalCard(u.race) && u.rarity === "rara").map((u) => u.id),
  epica: UNITS.filter((u) => !u.hero && !isProvisionalCard(u.race) && u.rarity === "epica").map((u) => u.id),
  lendaria: UNITS.filter((u) => !u.hero && !isProvisionalCard(u.race) && u.rarity === "lendaria").map((u) => u.id),
};

// Abre um booster: devolve os ids das 6 cartas sorteadas.
export function openBooster(rand: () => number = Math.random): string[] {
  const slots: Rarity[] = ["comum", "comum", "comum", "rara", "rara"];
  let roll = rand();
  let last: Rarity = "lendaria";
  for (const s of LAST_SLOT) {
    if (roll < s.chance) {
      last = s.rarity;
      break;
    }
    roll -= s.chance;
  }
  slots.push(last);
  return slots.map((r) => {
    const pool = CARDS_BY_RARITY[r];
    return pool[Math.floor(rand() * pool.length)];
  });
}

// Coleção inicial: 3 cópias de cada carta comum e 2 de cada rara.
export function starterCollection(): Record<string, number> {
  const col: Record<string, number> = {};
  for (const u of UNITS) {
    if (isProvisionalCard(u.race)) continue;
    if (u.rarity === "comum") col[u.id] = 3;
    else if (u.rarity === "rara") col[u.id] = 2;
  }
  return col;
}

// Deck inicial: 10 cartas que cobrem as 4 classes e as 4 raças.
export function starterDeck(): string[] {
  return ["faisca", "gatuno", "pedrinha", "asa", "broto", "escudeiro", "curandeira", "lobo", "urso", "garca"];
}

// Confere um deck: 10 cartas, até 3 cópias de cada uma, só cartas da coleção.
export function validateDeck(deck: unknown, collection: Record<string, number>): string | null {
  if (!Array.isArray(deck)) return "Deck inválido.";
  if (deck.length !== DECK_SIZE) {
    return `O deck precisa ter ${DECK_SIZE} cartas (agora tem ${deck.length}).`;
  }
  const used: Record<string, number> = {};
  for (const raw of deck) {
    if (typeof raw !== "string" || !UNIT_BY_ID[raw]) return "Carta desconhecida no deck.";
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

// Limpa dados antigos de coleção/deck vindos do arquivo do servidor.
export function normalizeCollection(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (raw && typeof raw === "object") {
    for (const [id, n] of Object.entries(raw as Record<string, unknown>)) {
      if (UNIT_BY_ID[id] && !isProvisionalCard(UNIT_BY_ID[id].race) && typeof n === "number" && n > 0) {
        out[id] = Math.floor(n);
      }
    }
  }
  return Object.keys(out).length > 0 ? out : starterCollection();
}

export function normalizeDeck(raw: unknown, collection: Record<string, number>): string[] {
  if (Array.isArray(raw) && validateDeck(raw, collection) === null) return raw.slice() as string[];
  return starterDeck();
}

export function ownedCount(collection: Record<string, number>): number {
  return UNITS.filter((u) => !isProvisionalCard(u.race) && (collection[u.id] ?? 0) > 0).length;
}
