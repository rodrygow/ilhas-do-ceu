// Times salvos de jogadores (partidas assíncronas): quando alguém luta, o time
// do campo fica salvo no servidor e pode ser enfrentado por outros jogadores.

import { UNIT_BY_ID } from "./catalog";
import { ITEM_BY_ID, type ItemId, type UnitInst } from "./core";

export const MAX_GHOST_UNITS = 6;
// Times salvos expiram em 7 dias para o arquivo não crescer sem limite.
export const TEAM_TTL_DAYS = 7;
export const TEAM_TTL_MS = TEAM_TTL_DAYS * 24 * 60 * 60 * 1000;
export const MAX_GHOST_ITEMS = 4;
export const MAX_GHOST_ROUND = 40;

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
