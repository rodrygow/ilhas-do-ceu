// Conta do jogador: nome de usuário, apelido, avatar, nível e XP.
// Usado pelo navegador (src/main.ts) e pelo servidor (server.ts).

import type { Rarity } from "./core";
import { avatarArtFile } from "./art";

export interface HistoryEntry {
  at: number; // data/hora do fim do torneio
  placement: number; // 1 = campeão, 16 = último
  groupWins: number;
  groupDraws: number;
  qualified: boolean;
  livesWins: number;
  champion: boolean;
  xp: number;
  coins: number;
}

export interface Account {
  id: string;
  username: string;
  nickname: string;
  avatar: string;
  xp: number;
  level: number;
  wins: number; // torneios vencidos
  tournaments: number; // torneios jogados
  coins: number; // moedas para boosters
  collection: Record<string, number>; // carta → cópias que o jogador tem
  deck: string[]; // cartas escolhidas para as partidas
  fragments: Record<Rarity, number>; // fragmentos por raridade (versão futura: trocar por itens)
  history: HistoryEntry[]; // últimas partidas (mais recente primeiro)
  boostersOpened: number;
  mmr?: number; // MMR do jogador (default 1000, mínimo 100)
  mmrApplied?: string[]; // torneios que já aplicaram MMR (idempotência)
  createdAt: number;
  lastSeenAt?: number;
  lastResultAt?: number;
}

export const DEFAULT_MMR = 1000;
export const MIN_MMR = 100;
export const MAX_MMR_APPLIED = 20;

// MMR válido: número inteiro, mínimo 100; ausente ou inválido vira 1000.
export function normalizeMmr(v: unknown): number {
  if (v === null || v === undefined || v === "") return DEFAULT_MMR;
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n)) return DEFAULT_MMR;
  return Math.max(MIN_MMR, n);
}

// Variação de MMR pela colocação no torneio (1º ao 16º).
export function mmrDeltaForPlacement(placement: number): number {
  const p = Math.floor(Number(placement));
  if (p === 1) return 40;
  if (p >= 2 && p <= 4) return 20;
  if (p >= 5 && p <= 8) return 5;
  if (p >= 9 && p <= 12) return -10;
  return -20;
}

export interface MmrState {
  mmr?: number;
  mmrApplied?: string[];
}

// Aplica o MMR uma vez por torneio. Repetir o mesmo id não muda o valor.
export function applyMmrOnce(
  state: MmrState,
  tournamentId: string,
  placement: number,
): { applied: boolean; delta: number; mmr: number } {
  const cur = normalizeMmr(state.mmr);
  const done = Array.isArray(state.mmrApplied) ? state.mmrApplied : [];
  if (tournamentId && done.includes(tournamentId)) {
    return { applied: false, delta: 0, mmr: cur };
  }
  const delta = mmrDeltaForPlacement(placement);
  const mmr = Math.max(MIN_MMR, cur + delta);
  state.mmr = mmr;
  if (tournamentId) state.mmrApplied = [tournamentId, ...done].slice(0, MAX_MMR_APPLIED);
  return { applied: true, delta, mmr };
}

export const MAX_HISTORY = 30;
// Tempo mínimo entre dois resultados da mesma conta (evita farmar o servidor).
export const RESULT_COOLDOWN_MS = 30_000;

export interface ResultState extends MmrState {
  xp: number;
  level: number;
  tournaments: number;
  coins: number;
  wins: number;
  history: HistoryEntry[];
  lastResultAt?: number;
  lastSeenAt?: number;
}

// Grava o resultado de um torneio uma única vez por tournamentId.
// Reenviar o mesmo torneio (retry) devolve duplicate sem aplicar XP, moedas ou MMR.
export function applyResultOnce(
  state: ResultState,
  tournamentId: string,
  summary: TournamentSummary,
  placement: number,
  now: number,
): { applied: boolean; entry: HistoryEntry | null; duplicate: boolean; cooldown: boolean } {
  const done = Array.isArray(state.mmrApplied) ? state.mmrApplied : [];
  if (tournamentId && done.includes(tournamentId)) {
    return { applied: false, entry: state.history?.[0] ?? null, duplicate: true, cooldown: false };
  }
  if (state.lastResultAt && now - state.lastResultAt < RESULT_COOLDOWN_MS) {
    return { applied: false, entry: null, duplicate: false, cooldown: true };
  }
  const gained = xpReward(summary);
  const coins = coinReward(summary);
  state.xp += gained;
  state.level = levelForXp(state.xp);
  state.tournaments += 1;
  state.coins += coins;
  if (summary.champion) state.wins += 1;
  const rawPlace = Math.floor(Number(placement));
  const place = summary.champion ? 1 : Math.max(2, Math.min(16, Number.isFinite(rawPlace) ? rawPlace : 2));
  applyMmrOnce(state, tournamentId, place);
  const entry: HistoryEntry = { at: now, placement: place, ...summary, xp: gained, coins };
  state.history = [entry, ...(state.history ?? [])].slice(0, MAX_HISTORY);
  state.lastResultAt = now;
  state.lastSeenAt = now;
  return { applied: true, entry, duplicate: false, cooldown: false };
}

export const AVATARS = [
  "🦊",
  "🐺",
  "🦉",
  "🐻",
  "🐯",
  "🦁",
  "🐸",
  "🐙",
  "🦄",
  "🐲",
  "🤖",
  "🧙",
  "🥷",
  "🧝",
  "👑",
  "🎭",
];

export const MAX_LEVEL = 99;

// Nível da conta a partir do XP: nível 1 = 0 XP; cada nível pede mais XP.
export function levelForXp(xp: number): number {
  return Math.min(MAX_LEVEL, 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 100)));
}

export function xpForLevel(level: number): number {
  const n = Math.max(0, level - 1);
  return n * n * 100;
}

export function levelProgress(xp: number): { level: number; cur: number; need: number } {
  const level = levelForXp(xp);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, cur: Math.max(0, xp - base), need: Math.max(1, next - base) };
}

export interface TournamentSummary {
  groupWins: number;
  groupDraws: number;
  qualified: boolean; // passou para a fase de vidas
  livesWins: number;
  champion: boolean;
}

// XP ganho em um torneio: participação + vitórias e empates na fase de grupos +
// vaga na fase de vidas + vitórias na fase de vidas + título.
export function xpReward(s: TournamentSummary): number {
  return (
    20 +
    s.groupWins * 10 +
    s.groupDraws * 5 +
    (s.qualified ? 40 : 0) +
    s.livesWins * 15 +
    (s.champion ? 100 : 0)
  );
}

// Moedas ganhas em um torneio: servem para comprar boosters na loja.
export function coinReward(s: TournamentSummary): number {
  return (
    50 +
    s.groupWins * 10 +
    (s.qualified ? 25 : 0) +
    s.livesWins * 20 +
    (s.champion ? 200 : 0)
  );
}

export const START_COINS = 300;
export const BOOSTER_COST = 150;

export function validateUsername(u: string): string | null {
  if (!/^[A-Za-z0-9_]{3,16}$/.test(u)) return "Use de 3 a 16 letras, números ou _ no usuário.";
  return null;
}

export function validateNickname(n: string): string | null {
  const t = n.trim();
  if (t.length < 2 || t.length > 16) return "O apelido precisa de 2 a 16 caracteres.";
  return null;
}

export function validatePin(p: string): string | null {
  if (!/^\d{4}$/.test(p)) return "O PIN precisa ter 4 números.";
  return null;
}

export function validAvatar(a: string): boolean {
  return AVATARS.includes(a) || avatarArtFile(a) !== null;
}
