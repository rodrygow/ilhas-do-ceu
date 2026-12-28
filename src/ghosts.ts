// Times salvos de jogadores (partidas assíncronas): quando alguém luta, o time
// do campo fica salvo no servidor e pode ser enfrentado por outros jogadores.

import { UNIT_BY_ID } from "./catalog";
import { ITEM_BY_ID, type ItemId, type UnitInst } from "./core";
import { SHOP_CARD_COST, goldForRound, unitPower } from "./game";

export const MAX_GHOST_UNITS = 6;
// Times salvos expiram em 7 dias para o arquivo não crescer sem limite.
export const TEAM_TTL_DAYS = 7;
export const TEAM_TTL_MS = TEAM_TTL_DAYS * 24 * 60 * 60 * 1000;
export const MAX_GHOST_ITEMS = 4;
export const MAX_GHOST_ROUND = 40;

// Teto da economia nova para times assíncronos salvos: soma o ouro de cada
// rodada (3 a 10) e converte em compras de 🪙3, sem contar upgrades.
function cumulativeGoldForRound(round: number): number {
  let total = 0;
  for (let r = 1; r <= round; r++) total += goldForRound(r);
  return total;
}

export function maxGhostUnitsForRound(round: number): number {
  const buys = Math.floor(cumulativeGoldForRound(Math.max(1, round)) / SHOP_CARD_COST);
  return Math.max(1, Math.min(MAX_GHOST_UNITS, buys));
}

export function maxGhostStarsForRound(round: number): 1 | 2 | 3 {
  const gold = cumulativeGoldForRound(Math.max(1, round));
  // ★★ precisa de 3 cópias (9 de ouro); ★★★ precisa de 9 cópias (27 de ouro).
  if (gold >= SHOP_CARD_COST * 9) return 3;
  if (gold >= SHOP_CARD_COST * 3) return 2;
  return 1;
}

// Limita um time salvo antigo ao teto da economia nova na rodada dele:
// corta unidades extras, estrelas altas e itens cedo demais.
export function capGhostTeam(team: UnitInst[], round: number): UnitInst[] {
  const maxUnits = maxGhostUnitsForRound(round);
  const maxStars = maxGhostStarsForRound(round);
  const keepItems = maxStars >= 3;
  return [...team]
    .sort((a, b) => unitPower(b) - unitPower(a))
    .slice(0, maxUnits)
    .map((u, i) => {
      const stars = Math.min(u.stars, maxStars) as 1 | 2 | 3;
      const out: UnitInst = { uid: i + 1, unitId: u.unitId, stars };
      if (keepItems && u.items && u.items.length > 0) out.items = [...u.items];
      return out;
    });
}

export interface GhostTeam {
  nickname: string;
  avatar: string;
  level: number;
  round: number; // rodada em que o time foi salvo
  team: UnitInst[];
}

// Limpa um time vindo do cliente: só cartas e itens que existem, até 6 unidades.
// Os uids são renumerados para não colidir com os do campo do adversário.
export function sanitizeTeam(raw: unknown): UnitInst[] {
  if (!Array.isArray(raw)) return [];
  const out: UnitInst[] = [];
  for (const entry of raw) {
    if (out.length >= MAX_GHOST_UNITS) break;
    if (!entry || typeof entry !== "object") continue;
    const o = entry as Record<string, unknown>;
    const id = typeof o.unitId === "string" ? o.unitId : "";
    if (!UNIT_BY_ID[id]) continue;
    const stars = Math.max(1, Math.min(3, Math.floor(Number(o.stars) || 1))) as 1 | 2 | 3;
    const items: ItemId[] = [];
    if (Array.isArray(o.items)) {
      for (const it of o.items.slice(0, MAX_GHOST_ITEMS)) {
        if (typeof it === "string" && ITEM_BY_ID[it as ItemId] && !items.includes(it as ItemId)) {
          items.push(it as ItemId);
        }
      }
    }
    out.push({ uid: out.length + 1, unitId: id, stars, items });
  }
  return out;
}
