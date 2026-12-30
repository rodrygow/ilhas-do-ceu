// Times salvos de jogadores (partidas assíncronas): quando alguém luta, o time
// do campo fica salvo no servidor e pode ser enfrentado por outros jogadores.

import { TOKEN_IDS, UNIT_BY_ID } from "./catalog";
import { ITEM_BY_ID, type ClassId, type ItemId, type RaceId, type UnitInst } from "./core";
import { SHOP_CARD_COST, goldForRound, unitPower } from "./game";
import { normalizeMmr } from "./account";

export const MAX_GHOST_UNITS = 6;
// Times salvos expiram em 7 dias para o arquivo não crescer sem limite.
export const TEAM_TTL_DAYS = 7;
export const TEAM_TTL_MS = TEAM_TTL_DAYS * 24 * 60 * 60 * 1000;
export const MAX_GHOST_ITEMS = 4;
export const MAX_GHOST_ROUND = 40;
// Flag da economia v1.3.9: snapshots de outra versão não entram na partida.
export const RULES_VERSION = "1.3.9";
// Faixa de MMR preferida para escolher o ghost; amplia se faltar candidato.
export const MMR_WINDOW = 200;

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

// Teto de cópias viável: ★=1, ★★=3, ★★★=9. A soma não pode passar do ouro
// acumulado até a rodada dividido por 3 (R3: 4, R4: 6, R5: 8...).
export const GHOST_STAR_COPIES: Record<number, number> = { 1: 1, 2: 3, 3: 9 };

export function ghostCopies(team: UnitInst[]): number {
  let total = 0;
  for (const u of team) {
    if (u.unitId === "portal") continue; // Portal na mão não conta como cópia
    total += GHOST_STAR_COPIES[u.stars] ?? 1;
  }
  return total;
}

export function maxGhostCopiesForRound(round: number): number {
  return Math.floor(cumulativeGoldForRound(Math.max(1, round)) / SHOP_CARD_COST);
}

// Cada unidade ★★ ou ★★★ veio de uma fusão que gerou um Portal com 1 carta
// grátis. Essa folga entra no teto de cópias do snapshot (v1.3.12+).
export function ghostPortalFreeCopies(team: UnitInst[]): number {
  let free = 0;
  for (const u of team) {
    if (u.unitId === "portal") continue;
    if (u.stars >= 2) free++;
  }
  return free;
}

// Teto de cópias do time: ouro acumulado / 3 mais 1 por unidade ★★ ou ★★★.
export function maxGhostCopiesForTeam(team: UnitInst[], round: number): number {
  return maxGhostCopiesForRound(round) + ghostPortalFreeCopies(team);
}

// Limita um time salvo antigo ao teto da economia nova na rodada dele:
// corta unidades extras, estrelas altas e itens cedo demais.
export function capGhostTeam(team: UnitInst[], round: number): UnitInst[] {
  // Fichas invocadas nunca entram no time salvo, mesmo em snapshot antigo/adulterado.
  const units = team.filter((u) => !TOKEN_IDS.has(u.unitId));
  const maxUnits = maxGhostUnitsForRound(round);
  const baseStars = maxGhostStarsForRound(round);
  // Time que já cabe no teto de cópias com a folga dos Portais não é rebaixado.
  const maxStars = ghostCopies(units) <= maxGhostCopiesForTeam(units, round) ? 3 : baseStars;
  const keepItems = baseStars >= 3;
  return [...units]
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
  owner?: string; // identificador do dono (usuário) para evitar repetição
  nickname: string;
  avatar: string;
  level: number;
  round: number; // rodada em que o time foi salvo
  rulesVersion?: string; // flag da economia (v1.3.9)
  mmr?: number; // MMR do dono no snapshot
  veilId?: string; // Veil do dono no snapshot (fora de team: não passa por sanitizeTeam/capGhostTeam)
  team: UnitInst[];
}

export interface GhostDrawRules {
  classes: ClassId[];
  races: RaceId[];
  neutralId?: string;
}

export interface GhostDrawContext extends GhostDrawRules {
  round: number; // rodada em que o ghost vai lutar
  self: string; // usuário do jogador (não enfrenta a si mesmo)
  mmr: number; // MMR do jogador
  lastOpponent?: string | null; // dono do último oponente (evita repetir)
}

export interface GhostCandidate {
  owner: string;
  nickname: string;
  avatar: string;
  level: number;
  round: number;
  rulesVersion?: string;
  mmr?: number;
  veilId?: string;
  team: UnitInst[];
  at?: number;
}

// Unidade do ghost precisa caber nas regras sorteadas da partida.
// Heróis são neutros e entram sempre; neutros comuns seguem a carta neutra da partida.
export function isGhostTeamAllowed(team: UnitInst[], rules: GhostDrawRules): boolean {
  for (const u of team) {
    if (u.unitId === "portal") continue;
    if (TOKEN_IDS.has(u.unitId)) return false;
    const def = UNIT_BY_ID[u.unitId];
    if (!def) return false;
    if (def.hero) continue;
    if (def.cls === null || def.race === null) {
      if (rules.neutralId && def.id !== rules.neutralId) return false;
    } else if (!rules.classes.includes(def.cls) || !rules.races.includes(def.race)) {
      return false;
    }
  }
  return true;
}

// Um snapshot só é elegível se for da mesma economia, da mesma rodada,
// de outro jogador, caber nas regras da partida e respeitar o teto de cópias.
export function isGhostEligible(g: GhostCandidate, ctx: GhostDrawContext): boolean {
  if (!g || !Array.isArray(g.team) || g.team.length === 0) return false;
  if (!g.owner || g.owner === ctx.self) return false;
  if (g.round !== ctx.round) return false;
  if (g.rulesVersion !== RULES_VERSION) return false;
  if (ghostCopies(g.team) > maxGhostCopiesForTeam(g.team, g.round)) return false;
  if (!isGhostTeamAllowed(g.team, ctx)) return false;
  return true;
}

function pickRandom<T>(list: T[], rand: () => number): T {
  const i = Math.min(list.length - 1, Math.max(0, Math.floor(rand() * list.length)));
  return list[i];
}

// Escolhe um ghost válido: descarta inválidos, evita repetir o último oponente
// quando há outro candidato, prioriza faixa ±200 de MMR e amplia se faltar.
// Devolve null se não houver ghost válido (o jogo usa o robô da rodada).
export function pickGhostCandidate(
  pool: GhostCandidate[],
  ctx: GhostDrawContext,
  rand: () => number = Math.random,
): GhostCandidate | null {
  let list = (Array.isArray(pool) ? pool : []).filter((g) => isGhostEligible(g, ctx));
  if (list.length === 0) return null;
  if (ctx.lastOpponent) {
    const other = list.filter((g) => g.owner !== ctx.lastOpponent);
    if (other.length > 0) list = other;
  }
  const target = normalizeMmr(ctx.mmr);
  const near = list.filter((g) => Math.abs(normalizeMmr(g.mmr) - target) <= MMR_WINDOW);
  if (near.length > 0) list = near;
  return pickRandom(list, rand);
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
    if (!UNIT_BY_ID[id] || TOKEN_IDS.has(id)) continue;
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
