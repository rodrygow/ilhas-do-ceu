// Servidor do protótipo (Bun): serve public/ e guarda contas e times no Postgres
// (DATABASE_URL) ou, sem banco, em data/accounts.json e data/teams.json.
// Roda local em 127.0.0.1:4173 ou em um servidor (HOST e PORT vindos do ambiente).

import { createHash, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import {
  AVATARS,
  BOOSTER_COST,
  MAX_HISTORY,
  RESULT_COOLDOWN_MS,
  START_COINS,
  DEFAULT_MMR,
  MAX_MMR_APPLIED,
  applyMmrOnce,
  applyResultOnce,
  coinReward,
  levelForXp,
  normalizeMmr,
  validAvatar,
  validateNickname,
  validatePin,
  validateUsername,
  xpReward,
  type Account,
  type HistoryEntry,
  type TournamentSummary,
} from "./src/account";
import {
  MAX_GHOST_ROUND,
  RULES_VERSION,
  TEAM_TTL_DAYS,
  TEAM_TTL_MS,
  capGhostTeam,
  pickGhostCandidate,
  sanitizeTeam,
  type GhostCandidate,
} from "./src/ghosts";
import { FRAGMENTS_PER_RARITY,
  FRAGMENT_CARD_COST,
  MAX_DECK_COPIES,
  emptyFragments,
  isProvisionalCard,
  normalizeCollection,
  normalizeDeck,
  normalizeFragments,
  openBooster,
  starterCollection,
  starterDeck,
  validateDeck,
} from "./src/collection";
import { UNITS, UNIT_BY_ID } from "./src/catalog";
import { isVeilId } from "./src/veils";
import { CLASSES, DRAFT_RACES, RARITY_NAME, RARITY_ORDER } from "./src/core";
import {
  dbEnabled,
  dbLoadAccounts,
  dbLoadTeams,
  dbSaveAccount,
  dbSubmitTeam,
  initDb,
  type StoredAccount,
  type StoredGhost,
} from "./src/db";
import { APP_VERSION } from "./src/version";

const PUBLIC = resolve(import.meta.dir, "public");
const DATA = join(import.meta.dir, "data");
const ACCOUNTS_FILE = join(DATA, "accounts.json");
const TEAMS_FILE = join(DATA, "teams.json");
const ADMIN_FILE = join(DATA, "admin-key.txt");
const MAX_TEAMS_PER_ROUND = 80;
const envPort = Number(process.env.PORT);
const PORT = Number.isFinite(envPort) && envPort > 0 ? envPort : 4173;
const HOST = process.env.HOST || "127.0.0.1";
const MAX_BODY_BYTES = 32768;
const MAX_RUN_CHARS = 24000;
const GROUP_ROUNDS = 7;
const MAX_LIVES_ROUNDS = 40;

// Chave do painel de administração: usa ADMIN_KEY do ambiente ou cria uma chave
// aleatória na primeira vez e guarda em data/admin-key.txt (fora de public/).
async function loadAdminKey(): Promise<string> {
  const fromEnv = (process.env.ADMIN_KEY || "").trim();
  if (fromEnv.length >= 8) return fromEnv;
  try {
    const f = Bun.file(ADMIN_FILE);
    if (await f.exists()) {
      const saved = (await f.text()).trim();
      if (saved.length >= 16) return saved;
    }
  } catch {
    // arquivo ausente
  }
  const raw = Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(16).padStart(2, "0")).join("");
  mkdirSync(DATA, { recursive: true });
  await Bun.write(ADMIN_FILE, raw + "\n");
  return raw;
}

const ADMIN_KEY = await loadAdminKey();

function sanitizeSummary(acc: StoredAccount): StoredAccount {
  const oldHistory = Array.isArray(acc.history)
    ? acc.history.filter((h) => h && typeof h === "object").slice(0, MAX_HISTORY)
    : [];
  return {
    ...acc,
    coins: typeof acc.coins === "number" && acc.coins >= 0 ? Math.floor(acc.coins) : START_COINS,
    collection: normalizeCollection(acc.collection),
    deck: normalizeDeck(acc.deck, normalizeCollection(acc.collection)),
    fragments: normalizeFragments(acc.fragments),
    history: oldHistory,
    boostersOpened: typeof acc.boostersOpened === "number" && acc.boostersOpened >= 0 ? Math.floor(acc.boostersOpened) : 0,
    mmr: normalizeMmr(acc.mmr),
    mmrApplied: Array.isArray(acc.mmrApplied)
      ? acc.mmrApplied.filter((x): x is string => typeof x === "string" && x.length > 0).slice(0, MAX_MMR_APPLIED)
      : [],
  };
}

async function loadAccounts(): Promise<Record<string, StoredAccount>> {
  try {
    let data: unknown = null;
    if (dbEnabled) data = await dbLoadAccounts();
    else {
      const file = Bun.file(ACCOUNTS_FILE);
      if (await file.exists()) data = await file.json();
    }
    if (data && typeof data === "object") {
      const out: Record<string, StoredAccount> = {};
      for (const [k, v] of Object.entries(data as Record<string, StoredAccount>)) {
        if (v && typeof v === "object") out[k] = sanitizeSummary(v);
      }
      return out;
    }
  } catch {
    // banco/arquivo ausente ou com erro: começa vazio
  }
  return {};
}

async function saveAccounts(all: Record<string, StoredAccount>): Promise<void> {
  await Bun.write(ACCOUNTS_FILE, JSON.stringify(all, null, 2));
}

// Salva uma conta: no banco grava só a linha dela; sem banco reescreve o arquivo.
async function persistAccount(all: Record<string, StoredAccount>, key: string): Promise<void> {
  if (dbEnabled) await dbSaveAccount(key, all[key]);
  else await saveAccounts(all);
}

// Times salvos por rodada: { "3": [ { owner, nickname, avatar, level, round, team, at } ] }.
function sanitizeGhost(raw: unknown): StoredGhost | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const team = sanitizeTeam(o.team);
  if (team.length === 0 || typeof o.owner !== "string") return null;
  // times vencidos (mais de TEAM_TTL_DAYS dias) são descartados
  const at = typeof o.at === "number" ? o.at : 0;
  if (at <= 0 || Date.now() - at > TEAM_TTL_MS) return null;
  return {
    owner: o.owner,
    nickname: str(o.nickname) || "Jogador",
    avatar: validAvatar(str(o.avatar)) ? str(o.avatar) : AVATARS[0],
    level: clampInt(o.level, 1, 99),
    round: clampInt(o.round, 1, MAX_GHOST_ROUND),
    rulesVersion: typeof o.rulesVersion === "string" ? o.rulesVersion.slice(0, 16) : undefined,
    mmr: normalizeMmr(o.mmr),
    veilId: isVeilId(o.veilId) ? o.veilId : undefined,
    team,
    at,
  };
}

async function loadTeams(): Promise<Record<string, StoredGhost[]>> {
  let data: unknown = null;
  try {
    if (dbEnabled) data = await dbLoadTeams();
    else {
      const file = Bun.file(TEAMS_FILE);
      if (await file.exists()) data = await file.json();
    }
  } catch {
    // banco/arquivo ausente ou com erro: começa vazio
    data = null;
  }
  const out: Record<string, StoredGhost[]> = {};
  if (!data || typeof data !== "object") return out;
  for (const [k, list] of Object.entries(data as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue;
    const clean: StoredGhost[] = [];
    for (const g of list) {
      const ghost = sanitizeGhost(g);
      if (ghost) clean.push(ghost);
    }
    if (clean.length > 0) out[k] = clean;
  }
  return out;
}

async function saveTeams(all: Record<string, StoredGhost[]>): Promise<void> {
  await Bun.write(TEAMS_FILE, JSON.stringify(all, null, 2));
}

// Conta pública: nunca inclui o hash do PIN.
function publicAccount(a: StoredAccount): Account {
  return {
    id: a.id,
    username: a.username,
    nickname: a.nickname,
    avatar: a.avatar,
    xp: a.xp,
    level: a.level,
    wins: a.wins,
    tournaments: a.tournaments,
    coins: a.coins,
    collection: a.collection,
    deck: a.deck,
    fragments: a.fragments,
    history: a.history ?? [],
    boostersOpened: a.boostersOpened ?? 0,
    mmr: normalizeMmr(a.mmr),
    createdAt: a.createdAt,
  };
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

// Lê o corpo JSON com limite de tamanho. Devolve null se passar do limite.
async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const text = await req.text();
    if (text.length > MAX_BODY_BYTES) return null;
    if (!text) return {};
    const b = JSON.parse(text);
    return b && typeof b === "object" && !Array.isArray(b) ? (b as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const clampInt = (v: unknown, min: number, max: number): number => {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
};

// Limite simples de tentativas por IP (força bruta de PIN e criação de contas).
const attempts = new Map<string, { count: number; resetAt: number }>();

function isBlocked(key: string): boolean {
  const a = attempts.get(key);
  if (!a) return false;
  if (Date.now() > a.resetAt) {
    attempts.delete(key);
    return false;
  }
  return a.count >= 10;
}

function noteFailure(key: string, windowMs: number): void {
  const now = Date.now();
  const a = attempts.get(key);
  if (!a || now > a.resetAt) attempts.set(key, { count: 1, resetAt: now + windowMs });
  else a.count++;
  if (attempts.size > 5000) {
    for (const [k, v] of attempts) if (now > v.resetAt) attempts.delete(k);
  }
}

function clearFailures(key: string): void {
  attempts.delete(key);
}

async function checkPin(acc: StoredAccount | undefined, pin: string): Promise<boolean> {
  if (!acc || !/^\d{4}$/.test(pin)) return false;
  try {
    return await Bun.password.verify(pin, acc.pinHash);
  } catch {
    return false;
  }
}

function sameKey(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

function sanitizeSummaryBody(body: Record<string, unknown>): TournamentSummary {
  const qualified = body.qualified === true;
  const champion = body.champion === true && qualified;
  return {
    groupWins: clampInt(body.groupWins, 0, GROUP_ROUNDS),
    groupDraws: clampInt(body.groupDraws, 0, GROUP_ROUNDS),
    qualified,
    livesWins: clampInt(body.livesWins, 0, MAX_LIVES_ROUNDS),
    champion,
  };
}

// ---------- painel de administração ----------

function adminStats(all: Record<string, StoredAccount>, ghosts: Record<string, StoredGhost[]>) {
  const list = Object.values(all);
  const teamsSaved = Object.values(ghosts).reduce((s, l) => s + l.length, 0);
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const totals = {
    accounts: list.length,
    newToday: list.filter((a) => now - a.createdAt < day).length,
    newWeek: list.filter((a) => now - a.createdAt < 7 * day).length,
    activeToday: list.filter((a) => a.lastSeenAt && now - a.lastSeenAt < day).length,
    coins: 0,
    xp: 0,
    tournaments: 0,
    champions: 0,
    wins: 0,
    boosters: 0,
    cardsOwned: 0,
    matches: 0,
    avgLevel: 0,
    maxLevel: 0,
    teamsSaved,
  };
  const fragments = emptyFragments();
  const recentMatches: Array<HistoryEntry & { username: string; nickname: string; avatar: string }> = [];
  for (const a of list) {
    totals.coins += a.coins;
    totals.xp += a.xp;
    totals.tournaments += a.tournaments;
    // champions = títulos (1º lugar no histórico); wins = vitórias top 4 do perfil.
    totals.champions += (a.history ?? []).filter((h) => h.champion).length;
    totals.wins += a.wins;
    totals.boosters += a.boostersOpened ?? 0;
    totals.matches += (a.history ?? []).length;
    totals.maxLevel = Math.max(totals.maxLevel, a.level);
    for (const n of Object.values(a.collection)) totals.cardsOwned += n;
    for (const r of RARITY_ORDER) fragments[r] += a.fragments?.[r] ?? 0;
    for (const h of a.history ?? []) {
      if (recentMatches.length < 200) {
        recentMatches.push({ ...h, username: a.username, nickname: a.nickname, avatar: a.avatar });
      }
    }
  }
  totals.avgLevel = list.length ? Math.round((list.reduce((s, a) => s + a.level, 0) / list.length) * 10) / 10 : 0;
  recentMatches.sort((x, y) => y.at - x.at);
  const topPlayers = [...list]
    .sort((x, y) => y.xp - x.xp || y.wins - x.wins)
    .slice(0, 15)
    .map((a) => ({
      username: a.username,
      nickname: a.nickname,
      avatar: a.avatar,
      level: a.level,
      xp: a.xp,
      wins: a.wins,
      tournaments: a.tournaments,
      coins: a.coins,
      boostersOpened: a.boostersOpened ?? 0,
    }));
  const recentAccounts = [...list]
    .sort((x, y) => y.createdAt - x.createdAt)
    .slice(0, 15)
    .map((a) => ({
      username: a.username,
      nickname: a.nickname,
      avatar: a.avatar,
      level: a.level,
      createdAt: a.createdAt,
      lastSeenAt: a.lastSeenAt ?? 0,
    }));
  const cardsByRarity = RARITY_ORDER.map((r) => ({
    rarity: r,
    cards: UNITS.filter((u) => u.rarity === r).length,
    fragmentValue: FRAGMENTS_PER_RARITY[r],
  }));
  // Times salvos por rodada (só no painel admin): mostra o usuário dono,
  // que é sempre uma conta real de jogador (nunca um robô).
  const teamsByRound: Array<{
    round: number;
    count: number;
    teams: Array<{ username: string; nickname: string; avatar: string; level: number; units: number; savedAt: number }>;
  }> = [];
  for (let r = 1; r <= MAX_GHOST_ROUND; r++) {
    const list = ghosts[String(r)] ?? [];
    if (list.length === 0) continue;
    teamsByRound.push({
      round: r,
      count: list.length,
      teams: list.map((g) => ({
        username: g.owner,
        nickname: g.nickname,
        avatar: g.avatar,
        level: g.level,
        units: g.team.length,
        savedAt: g.at,
      })),
    });
  }
  return {
    generatedAt: now,
    version: APP_VERSION,
    totals,
    fragments,
    cardsByRarity,
    teamsByRound,
    teamTtlDays: TEAM_TTL_DAYS,
    topPlayers,
    recentAccounts,
    recentMatches: recentMatches.slice(0, 50),
  };
}

async function handleApi(path: string, req: Request, ip: string): Promise<Response | null> {
  if (!path.startsWith("/api/")) return null;

  // Painel de administração (GET, chave no cabeçalho x-admin-key).
  if (path.startsWith("/api/admin/")) {
    const key = req.headers.get("x-admin-key") ?? "";
    const blockKey = `admin:${ip}`;
    if (isBlocked(blockKey)) return json({ error: "Muitas tentativas. Espere 5 minutos." }, 429);
    if (!key || !sameKey(key, ADMIN_KEY)) {
      noteFailure(blockKey, 5 * 60 * 1000);
      return json({ error: "Chave de administração inválida." }, 401);
    }
    clearFailures(blockKey);
    const all = await loadAccounts();
    if (path === "/api/admin/stats" && req.method === "GET") {
      return json(adminStats(all, await loadTeams()));
    }
    if (path === "/api/admin/players" && req.method === "GET") {
      const q = (new URL(req.url).searchParams.get("q") ?? "").trim().toLowerCase().slice(0, 32);
      const rows = Object.values(all)
        .filter((a) => !q || a.username.toLowerCase().includes(q) || a.nickname.toLowerCase().includes(q))
        .sort((x, y) => y.xp - x.xp)
        .slice(0, 100)
        .map((a) => ({
          username: a.username,
          nickname: a.nickname,
          avatar: a.avatar,
          level: a.level,
          xp: a.xp,
          wins: a.wins,
          tournaments: a.tournaments,
          coins: a.coins,
          boostersOpened: a.boostersOpened ?? 0,
          fragments: a.fragments,
          cardsOwned: UNITS.filter((u) => (a.collection[u.id] ?? 0) > 0).length,
          createdAt: a.createdAt,
          lastSeenAt: a.lastSeenAt ?? 0,
        }));
      return json({ players: rows });
    }
    return json({ error: "Rota não encontrada." }, 404);
  }

  const body = req.method === "POST" ? await readBody(req) : {};
  if (body === null) return json({ error: "Pedido grande demais." }, 413);
  const all = await loadAccounts();

  if (path === "/api/account" && req.method === "POST") {
    const createKey = `create:${ip}`;
    if (isBlocked(createKey)) return json({ error: "Muitas contas criadas. Espere alguns minutos." }, 429);
    const username = str(body.username).trim();
    const nickname = str(body.nickname).trim();
    const pin = str(body.pin);
    const avatar = validAvatar(str(body.avatar)) ? str(body.avatar) : AVATARS[0];
    const err = validateUsername(username) ?? validateNickname(nickname) ?? validatePin(pin);
    if (err) return json({ error: err }, 400);
    const key = username.toLowerCase();
    if (all[key]) return json({ error: "Este usuário já existe. Tente outro." }, 409);
    noteFailure(createKey, 10 * 60 * 1000);
    const now = Date.now();
    const acc: StoredAccount = {
      id: crypto.randomUUID(),
      username,
      nickname,
      avatar,
      xp: 0,
      level: 1,
      wins: 0,
      tournaments: 0,
      coins: START_COINS,
      collection: starterCollection(),
      deck: starterDeck(),
      fragments: emptyFragments(),
      history: [],
      boostersOpened: 0,
      mmr: DEFAULT_MMR,
      mmrApplied: [],
      createdAt: now,
      lastSeenAt: now,
      pinHash: await Bun.password.hash(pin),
    };
    all[key] = acc;
    await persistAccount(all, key);
    return json(publicAccount(acc), 201);
  }

  if (path === "/api/login" && req.method === "POST") {
    const key = str(body.username).trim().toLowerCase();
    const pin = str(body.pin);
    const blockKey = `login:${ip}:${key}`;
    if (isBlocked(blockKey)) return json({ error: "Muitas tentativas. Espere 5 minutos." }, 429);
    const acc = all[key];
    if (!(await checkPin(acc, pin))) {
      noteFailure(blockKey, 5 * 60 * 1000);
      return json({ error: "Usuário ou PIN errado." }, 401);
    }
    clearFailures(blockKey);
    acc!.lastSeenAt = Date.now();
    await persistAccount(all, key);
    return json(publicAccount(acc!));
  }

  // Daqui para baixo, usuario + PIN são obrigatórios.
  const key = str(body.username).trim().toLowerCase();
  const pin = str(body.pin);
  const blockKey = `pin:${ip}:${key}`;
  if (isBlocked(blockKey)) return json({ error: "Muitas tentativas. Espere 5 minutos." }, 429);
  const acc = all[key];
  if (!(await checkPin(acc, pin))) {
    noteFailure(blockKey, 5 * 60 * 1000);
    return json({ error: "Usuário ou PIN errado." }, 401);
  }
  clearFailures(blockKey);

  if (path === "/api/account/profile" && req.method === "POST") {
    const nickname = str(body.nickname).trim();
    const avatar = str(body.avatar);
    const err = validateNickname(nickname) ?? (validAvatar(avatar) ? null : "Avatar inválido.");
    if (err) return json({ error: err }, 400);
    acc!.nickname = nickname;
    acc!.avatar = avatar;
    acc!.lastSeenAt = Date.now();
    await persistAccount(all, key);
    return json(publicAccount(acc!));
  }

  // Resultado do torneio: o servidor calcula XP, moedas e MMR a partir do resumo.
  if (path === "/api/account/result" && req.method === "POST") {
    const tournamentId = str(body.tournamentId).trim().slice(0, 64);
    const rawSummary = body.summary && typeof body.summary === "object" ? (body.summary as Record<string, unknown>) : {};
    const summary = sanitizeSummaryBody(rawSummary);
    // Idempotente: o mesmo torneio (retry) nunca aplica MMR, XP ou moedas de novo.
    const out = applyResultOnce(acc!, tournamentId, summary, Number(body.placement), Date.now());
    if (out.duplicate) {
      return json({ account: publicAccount(acc!), result: out.entry ?? (acc!.history ?? [])[0] ?? null, duplicate: true });
    }
    if (out.cooldown) {
      return json({ error: "Aguarde alguns segundos antes de enviar outro resultado." }, 429);
    }
    await persistAccount(all, key);
    return json({ account: publicAccount(acc!), result: out.entry });
  }

  // Loja: compra e abre um booster de 6 cartas. Custa BOOSTER_COST moedas.
  // Cópias além das 3 do deck viram fragmentos da raridade da carta.
  if (path === "/api/shop/booster" && req.method === "POST") {
    if (acc!.coins < BOOSTER_COST) {
      return json({ error: `Moedas insuficientes. O booster custa ${BOOSTER_COST} 🪙.` }, 400);
    }
    acc!.coins -= BOOSTER_COST;
    acc!.boostersOpened = (acc!.boostersOpened ?? 0) + 1;
    const cards = openBooster();
    const isNew = cards.map((id) => (acc!.collection[id] ?? 0) === 0);
    const fragmentsGained = cards.map((id) => {
      const have = acc!.collection[id] ?? 0;
      if (have < MAX_DECK_COPIES) {
        acc!.collection[id] = have + 1;
        return 0;
      }
      const def = UNIT_BY_ID[id];
      if (!def) return 0;
      const amount = FRAGMENTS_PER_RARITY[def.rarity];
      acc!.fragments[def.rarity] = (acc!.fragments[def.rarity] ?? 0) + amount;
      return amount;
    });
    acc!.lastSeenAt = Date.now();
    await persistAccount(all, key);
    return json({ account: publicAccount(acc!), cards, isNew, fragmentsGained });
  }

  // Fragmentos: troca fragmentos da raridade da carta por 1 cópia dela.
  // O saldo é descontado uma vez só; nunca fica negativo.
  if (path === "/api/fragments/exchange" && req.method === "POST") {
    const def = UNIT_BY_ID[str(body.cardId)];
    if (!def) return json({ error: "Carta desconhecida." }, 400);
    if (def.hero) return json({ error: "Heróis entram pela loja da partida, não pela troca de fragmentos." }, 400);
    if (isProvisionalCard(def.race)) {
      return json({ error: "Esta carta ainda não está disponível." }, 400);
    }
    const cost = FRAGMENT_CARD_COST[def.rarity];
    const have = acc!.fragments?.[def.rarity] ?? 0;
    if ((acc!.collection[def.id] ?? 0) >= MAX_DECK_COPIES) {
      return json({ error: `Você já tem ${MAX_DECK_COPIES} cópias de ${def.name}.` }, 400);
    }
    if (have < cost) {
      return json({ error: `Faltam fragmentos: ${def.name} custa ${cost} 💎 ${RARITY_NAME[def.rarity]}.` }, 400);
    }
    acc!.fragments[def.rarity] = have - cost;
    acc!.collection[def.id] = (acc!.collection[def.id] ?? 0) + 1;
    acc!.lastSeenAt = Date.now();
    await persistAccount(all, key);
    return json({ account: publicAccount(acc!), card: def.id, cost });
  }

  // Deck: salva as 10 cartas escolhidas para as partidas.
  if (path === "/api/deck" && req.method === "POST") {
    const deck = Array.isArray(body.deck) ? body.deck : null;
    const err = validateDeck(deck, acc!.collection);
    if (err) return json({ error: err }, 400);
    acc!.deck = (deck as string[]).slice();
    acc!.lastSeenAt = Date.now();
    await persistAccount(all, key);
    return json(publicAccount(acc!));
  }

  // Torneio em andamento: salva/limpa e carrega o estado do dono da conta.
  if (path === "/api/tournament/save" && req.method === "POST") {
    const state = body.state;
    if (state === null || state === undefined) {
      delete acc!.run;
    } else {
      const encoded = JSON.stringify(state);
      if (!state || typeof state !== "object" || Array.isArray(state) || encoded.length > MAX_RUN_CHARS) {
        // Não apaga o save anterior: só recusa o estado inválido.
        console.error(`[torneio] save recusado para ${key}: estado inválido (${encoded?.length ?? 0} chars)`);
        return json({ error: "Estado do torneio inválido." }, 400);
      }
      // Sempre guarda a versão que enviou o save. Versão diferente da do servidor
      // não apaga nada: o cliente migra o estado ao continuar.
      const v = str(body.v) || APP_VERSION;
      if (v !== APP_VERSION) console.warn(`[torneio] save de versão ${v} recebido no servidor ${APP_VERSION} (${key})`);
      acc!.run = { v, at: Date.now(), state };
    }
    acc!.lastSeenAt = Date.now();
    await persistAccount(all, key);
    return json({ ok: true });
  }

  if (path === "/api/tournament/load" && req.method === "POST") {
    let run = acc!.run ?? null;
    if (run && (!run.state || typeof run.state !== "object" || Array.isArray(run.state))) {
      // Só descarta quando o estado está realmente corrompido. Versão diferente é migrada no cliente.
      console.error(`[torneio] save corrompido descartado para ${key} (versão ${String(run.v)})`);
      delete acc!.run;
      run = null;
      await persistAccount(all, key);
    }
    return json({ run: run ? { v: typeof run.v === "string" && run.v ? run.v : APP_VERSION, at: run.at, state: run.state } : null });
  }

  // Partidas assíncronas: salva o time que o jogador levou para a luta.
  // Um time por jogador e rodada; os mais novos ficam na frente.
  if (path === "/api/teams/submit" && req.method === "POST") {
    const round = clampInt(body.round, 1, MAX_GHOST_ROUND);
    // Teto da economia nova: evita snapshot antigo forte demais nas rodadas iniciais.
    const team = capGhostTeam(sanitizeTeam(body.team), round);
    if (team.length === 0) return json({ error: "Time vazio ou inválido." }, 400);
    const ghost: StoredGhost = {
      owner: key,
      nickname: acc!.nickname,
      avatar: acc!.avatar,
      level: acc!.level,
      round,
      rulesVersion: RULES_VERSION,
      mmr: normalizeMmr(acc!.mmr),
      veilId: isVeilId(body.veilId) ? body.veilId : undefined,
      team,
      at: Date.now(),
    };
    if (dbEnabled) {
      const saved = await dbSubmitTeam(ghost, MAX_TEAMS_PER_ROUND);
      return json({ ok: true, saved });
    }
    const ghosts = await loadTeams();
    const list = (ghosts[String(round)] ?? []).filter((g) => g.owner !== key);
    list.unshift(ghost);
    ghosts[String(round)] = list.slice(0, MAX_TEAMS_PER_ROUND);
    await saveTeams(ghosts);
    return json({ ok: true, saved: ghosts[String(round)].length });
  }

  // Partidas assíncronas: devolve um time salvo de outro jogador para a rodada.
  // Tenta a mesma rodada; se não houver, procura nas rodadas anteriores (-1, -2),
  // que são times mais fracos e justos para quem está começando.
  if (path === "/api/teams/opponent" && req.method === "POST") {
    const round = clampInt(body.round, 1, MAX_GHOST_ROUND);
    const ghosts = await loadTeams();
    // Regras vem do cliente: exigem exatamente 3 classes, 3 racas de draft e
    // 1 neutra validas; regras vazias/invalidas nao abrem o pool (sem ghost).
    const rawClasses = Array.isArray(body.classes) ? body.classes : [];
    const rawRaces = Array.isArray(body.races) ? body.races : [];
    const classes = rawClasses.filter(
      (x): x is string => typeof x === "string" && CLASSES.some((c) => c.id === x),
    );
    const races = rawRaces.filter(
      (x): x is string => typeof x === "string" && DRAFT_RACES.some((r) => r.id === x),
    );
    const neutralId = str(body.neutralId);
    const neutralOk =
      !!neutralId &&
      UNITS.some((u) => u.id === neutralId && !u.hero && u.cls === null && u.race === null);
    if (
      rawClasses.length !== 3 ||
      new Set(classes).size !== 3 ||
      classes.length !== 3 ||
      rawRaces.length !== 3 ||
      new Set(races).size !== 3 ||
      races.length !== 3 ||
      !neutralOk
    ) {
      return json({ team: null });
    }
    const lastOpponent = str(body.lastOpponent).slice(0, 64) || null;
    const accMmr = normalizeMmr(acc!.mmr);
    let picked: GhostCandidate | null = null;
    // Tenta a mesma rodada; se não houver ghost válido, procura nas anteriores (-1, -2).
    for (const d of [0, -1, -2]) {
      const r = round + d;
      if (r < 1) continue;
      const pool = (ghosts[String(r)] ?? []) as GhostCandidate[];
      picked = pickGhostCandidate(pool, {
        round: r,
        self: key,
        mmr: accMmr,
        classes: classes as (typeof CLASSES)[number]["id"][],
        races: races as (typeof DRAFT_RACES)[number]["id"][],
        neutralId,
        lastOpponent,
      });
      if (picked) break;
    }
    // Sem ghost válido: o cliente segue com o robô da rodada (botTeamFor).
    if (!picked) return json({ team: null });
    const g = picked;
    return json({
      team: {
        owner: g.owner,
        nickname: g.nickname,
        avatar: g.avatar,
        level: g.level,
        round: g.round,
        rulesVersion: g.rulesVersion,
        mmr: normalizeMmr(g.mmr),
        veilId: isVeilId(g.veilId) ? g.veilId : undefined,
        team: g.team,
      },
    });
  }

  return json({ error: "Rota não encontrada." }, 404);
}

// Pedidos de API rodam um de cada vez: evita dois pedidos sobrescreverem o arquivo.
let chain: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const p = chain.then(fn, fn);
  chain = p.catch(() => undefined);
  return p;
}

function securityHeaders(res: Response): Response {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}

// Ao iniciar: prepara o banco (se houver) e limpa os times vencidos.
if (dbEnabled) {
  try {
    await initDb();
    await loadTeams(); // apaga os times vencidos no banco
    console.log("Banco de dados conectado (DATABASE_URL).");
  } catch (err) {
    console.error("Falha ao preparar o banco de dados:", err);
  }
} else {
  const ghosts = await loadTeams();
  await saveTeams(ghosts);
}

const server = Bun.serve({
  port: PORT,
  hostname: HOST,
  async fetch(req) {
    const url = new URL(req.url);
    let path: string;
    try {
      path = decodeURIComponent(url.pathname);
    } catch {
      return new Response("Pedido invalido", { status: 400 });
    }
    if (path.includes("\0") || path.includes("\\")) {
      return new Response("Pedido invalido", { status: 400 });
    }
    const ip = server?.requestIP?.(req)?.address ?? "local";
    if (path.startsWith("/api/")) {
      const res = await serial(async () => handleApi(path, req, ip));
      return securityHeaders(res ?? json({ error: "Rota não encontrada." }, 404));
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      return new Response("Metodo nao permitido", { status: 405 });
    }
    if (path === "/" || path === "/index.html") path = "/index.html";
    else if (path === "/admin" || path === "/admin/") path = "/admin.html";
    // Só serve arquivos de dentro de public/. Bloqueia ../ e caminhos absolutos.
    const rel = path.replace(/^[/\\]+/, "");
    const filePath = resolve(PUBLIC, rel);
    if (filePath !== PUBLIC && !filePath.startsWith(PUBLIC + sep)) {
      return new Response("Nao encontrado", { status: 404 });
    }
    const file = Bun.file(filePath);
    if (await file.exists()) {
      const res = new Response(req.method === "HEAD" ? null : file);
      if (filePath.endsWith(".html")) res.headers.set("Cache-Control", "no-cache");
      return securityHeaders(res);
    }
    return new Response("Nao encontrado", { status: 404 });
  },
});

console.log(`Versao ${APP_VERSION} | dados: ${dbEnabled ? "Postgres (DATABASE_URL)" : "arquivos em data/"}`);
console.log(`Prototipo em http://${HOST}:${PORT}`);
console.log(`Painel de administracao: http://${HOST}:${PORT}/admin`);
if (!process.env.ADMIN_KEY) console.log(`Chave de administracao (data/admin-key.txt): ${ADMIN_KEY}`);
console.log(`Custo do booster: ${BOOSTER_COST} moedas | recompensa media: ${coinReward(5)} moedas por torneio`);
