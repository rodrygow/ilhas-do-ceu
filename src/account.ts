// Conta do jogador: nome de usuário, apelido, avatar, nível e XP.
// Usado pelo navegador (src/main.ts) e pelo servidor (server.ts).

import type { Rarity } from "./core";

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
  createdAt: number;
  lastSeenAt?: number;
  lastResultAt?: number;
}

export const MAX_HISTORY = 30;
// Tempo mínimo entre dois resultados da mesma conta (evita farmar o servidor).
export const RESULT_COOLDOWN_MS = 30_000;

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
  return AVATARS.includes(a);
}
