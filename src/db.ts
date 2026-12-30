// Banco de dados (Neon Postgres) usando o Bun.sql, sem dependências extras.
// Usado quando DATABASE_URL existe. Sem DATABASE_URL, o servidor usa arquivos JSON locais.

import { SQL } from "bun";
import type { Account } from "./account";
import type { UnitInst } from "./core";
import { TEAM_TTL_MS } from "./ghosts";

export interface StoredRun {
  v: string; // versão do app que salvou o torneio
  at: number;
  state: unknown;
}

export interface StoredAccount extends Account {
  pinHash: string;
  run?: StoredRun; // torneio em andamento (um por conta)
}

export interface StoredGhost {
  owner: string; // usuário em minúsculas (dono do time)
  nickname: string;
  avatar: string;
  level: number;
  round: number;
  rulesVersion?: string; // flag da economia (v1.3.9)
  mmr?: number; // MMR do dono no snapshot
  veilId?: string; // Veil do dono no snapshot
  team: UnitInst[];
  at: number;
}

const dbUrl = (process.env.DATABASE_URL || "").trim();
export const dbEnabled = dbUrl.length > 0;
const sql = dbEnabled ? new SQL(dbUrl) : null;

function parseJson<T>(v: unknown): T | null {
  if (typeof v === "string") {
    try {
      return JSON.parse(v) as T;
    } catch {
      return null;
    }
  }
  return v && typeof v === "object" ? (v as T) : null;
}

// Cria as tabelas na primeira vez: contas (uma linha por usuário) e times salvos
// (um time por dono e rodada). Os dados vão em JSONB.
export async function initDb(): Promise<void> {
  if (!sql) return;
  await sql`CREATE TABLE IF NOT EXISTS accounts (
    username TEXT PRIMARY KEY,
    data JSONB NOT NULL,
    updated_at BIGINT NOT NULL
  )`;
  await sql`CREATE TABLE IF NOT EXISTS teams (
    round INTEGER NOT NULL,
    owner TEXT NOT NULL,
    data JSONB NOT NULL,
    saved_at BIGINT NOT NULL,
    PRIMARY KEY (round, owner)
  )`;
  await sql`CREATE INDEX IF NOT EXISTS teams_saved_at_idx ON teams (saved_at)`;
}

export async function dbLoadAccounts(): Promise<Record<string, StoredAccount>> {
  const out: Record<string, StoredAccount> = {};
  if (!sql) return out;
  const rows = await sql`SELECT username, data FROM accounts`;
  for (const row of rows) {
    const data = parseJson<StoredAccount>(row.data);
    if (data) out[String(row.username)] = data;
  }
  return out;
}

export async function dbSaveAccount(username: string, acc: StoredAccount): Promise<void> {
  if (!sql) return;
  const json = JSON.stringify(acc);
  await sql`INSERT INTO accounts (username, data, updated_at)
    VALUES (${username}, ${json}::jsonb, ${Date.now()})
    ON CONFLICT (username) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`;
}

// Devolve os times ainda válidos agrupados por rodada, e apaga os vencidos.
export async function dbLoadTeams(): Promise<Record<string, StoredGhost[]>> {
  const out: Record<string, StoredGhost[]> = {};
  if (!sql) return out;
  const cutoff = Date.now() - TEAM_TTL_MS;
  await sql`DELETE FROM teams WHERE saved_at <= ${cutoff}`;
  const rows = await sql`SELECT data FROM teams WHERE saved_at > ${cutoff} ORDER BY saved_at DESC`;
  for (const row of rows) {
    const ghost = parseJson<StoredGhost>(row.data);
    if (!ghost) continue;
    const k = String(ghost.round);
    (out[k] ??= []).push(ghost);
  }
  return out;
}

// Salva um time (substitui o time do mesmo dono na mesma rodada) e descarta os
// mais antigos acima do limite da rodada. Devolve quantos times ficaram na rodada.
export async function dbSubmitTeam(ghost: StoredGhost, maxPerRound: number): Promise<number> {
  if (!sql) return 0;
  const json = JSON.stringify(ghost);
  await sql`INSERT INTO teams (round, owner, data, saved_at)
    VALUES (${ghost.round}, ${ghost.owner}, ${json}::jsonb, ${ghost.at})
    ON CONFLICT (round, owner) DO UPDATE SET data = EXCLUDED.data, saved_at = EXCLUDED.saved_at`;
  await sql`DELETE FROM teams WHERE round = ${ghost.round} AND owner IN (
    SELECT owner FROM teams WHERE round = ${ghost.round} ORDER BY saved_at DESC OFFSET ${maxPerRound}
  )`;
  const rows = await sql`SELECT COUNT(*)::int AS n FROM teams WHERE round = ${ghost.round}`;
  return Number(rows[0]?.n ?? 0);
}
