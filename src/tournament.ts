// Torneio: 16 jogadores em 2 grupos (A e B) de 8.
// Fase de grupos: todos lutam contra todos do seu grupo (7 rodadas).
// Vitória = 3 pontos, empate = 1 ponto, derrota = 0.
// Os 4 melhores de cada grupo passam para a fase de vidas (3 vidas cada).
// Na fase de vidas, quem perde a luta perde 1 vida. Quem zera as vidas sai.
// O último com vidas é o campeão.

import { TOKEN_IDS, UNIT_BY_ID } from "./catalog";
import {
  CLASSES,
  DRAFT_RACES,
  ITEM_BY_ID,
  rng,
  shuffle,
  simulate,
  type BattleResult,
  type ClassId,
  type ItemId,
  type MatchRules,
  type RaceId,
  type UnitInst,
} from "./core";
import { HAND_SIZE, ITEM_TRAY_CAP, Match, PORTAL_ID, SHOP_SIZE, UNIT_ITEMS_CAP, botDeckFor, botTeamFor, legacyShopLevel, unitPower } from "./game";
import { capGhostTeam, type GhostTeam } from "./ghosts";
import { coinReward, xpReward, type TournamentSummary } from "./account";
import { isVeilId, veilDraftForSeed } from "./veils";

export const GROUP_SIZE = 8;
export const GROUP_ROUNDS = 7;
export const QUALIFY_PER_GROUP = 4;
export const LIVES = 3;
export const POINTS_WIN = 3;
export const POINTS_DRAW = 1;
export const MAX_LIVES_ROUNDS = 40;

export type Phase = "grupos" | "vidas" | "fim";

export interface Entrant {
  id: string;
  name: string;
  avatar: string;
  level: number;
  human: boolean;
  favClass?: ClassId; // classe que o robô tenta juntar
  botDeck?: string[]; // deck do robô (fonte da loja dele)
  botLevel?: number; // nível da loja do robô (mesma economia manual)
  botDiscount?: number; // desconto do próximo upgrade do robô
  ghost?: GhostTeam; // time salvo de outro jogador (partida assíncrona) nesta rodada
  veilId?: string; // Veil escolhido no draft inicial (só em torneios novos)
  team: UnitInst[];
  group: "A" | "B";
  points: number;
  wins: number;
  draws: number;
  losses: number;
  lives: number; // vidas na fase de vidas (3 no começo)
  alive: boolean;
  placement: number;
}

export interface FightOutcome {
  phase: "grupos" | "vidas";
  opponent: Entrant | null;
  result: BattleResult | null;
  notes: string[];
  pointsGained: number;
  lifeLost: boolean;
  finished: boolean;
  placement: number;
  humanPoints: number;
  humanLives: number;
  qualified: boolean;
  groupPosition: number; // posição do humano no grupo durante a fase de grupos
}

// Resultado já gravado de uma rodada resolvida (sem atributos de carta).
// Serve para retomar na tela de resultado e impedir relutar a mesma rodada.
export interface ResolvedRound {
  round: number;
  phase: "grupos" | "vidas";
  opponentId: string | null;
  opponentName: string;
  opponentAvatar: string;
  winner: "a" | "b" | "draw";
  pointsGained: number;
  lifeLost: boolean;
  finished: boolean;
  placement: number;
  humanPoints: number;
  humanLives: number;
  qualified: boolean;
  groupPosition: number;
  notes: string[];
}

export interface Profile {
  nickname: string;
  avatar: string;
  level: number;
}

const BOT_NAMES = [
  "Nina",
  "Téo",
  "Kaio",
  "Lia",
  "Rui",
  "Bia",
  "Davi",
  "Cora",
  "Ivo",
  "Luna",
  "Vito",
  "Sara",
  "Nino",
  "Gabi",
  "Pipo",
];

const BOT_AVATARS = ["🦉", "🐺", "🐻", "🐯", "🦁", "🐸", "🐙", "🦄", "🐲", "🤖", "🧙", "🥷", "🧝", "👑", "🎭"];

// Tabela de jogos em turno único para n jogadores (n par): n-1 rodadas, todos contra todos.
function roundRobin(n: number): [number, number][][] {
  const ids = Array.from({ length: n }, (_, i) => i);
  const rounds: [number, number][][] = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs: [number, number][] = [];
    for (let i = 0; i < n / 2; i++) pairs.push([ids[i], ids[n - 1 - i]]);
    rounds.push(pairs);
    const rest = ids.slice(1);
    rest.unshift(rest.pop()!);
    ids.splice(1, n - 1, ...rest);
  }
  return rounds;
}

export function teamPower(team: UnitInst[]): number {
  return team.reduce((s, u) => s + unitPower(u), 0);
}

export class Tournament {
  seed: number;
  rand: () => number;
  match: Match; // loja, ouro, mão, campo e itens do jogador humano
  entrants: Entrant[];
  human: Entrant;
  groups: { A: Entrant[]; B: Entrant[] };
  schedule: { A: [number, number][][]; B: [number, number][][] };
  phase: Phase = "grupos";
  groupRound = 0;
  livesRound = 0;
  pairings: [Entrant, Entrant][] = [];
  finished = false;
  placement = 0;
  champion: Entrant | null = null;
  humanGroupWins = 0;
  humanGroupDraws = 0;
  humanLivesWins = 0;
  humanQualified = false;
  humanChampion = false;
  humanGroupPos = 0; // posição final do humano no grupo
  nextUid = 1;
  resolved: ResolvedRound | null = null; // resultado gravado da rodada atual
  lastResult: BattleResult | null = null; // resultado da luta em memória (não vai para o save)
  lastOpponentId: string | null = null; // dono do último ghost enfrentado (evita repetição)
  veilDraft: string[] = []; // oferta 1-de-3 do draft inicial (determinística pelo seed)

  constructor(seed: number, profile: Profile, deck: string[] | null = null, rules: MatchRules | null = null) {
    this.seed = seed >>> 0;
    this.rand = rng(this.seed);
    this.veilDraft = veilDraftForSeed(this.seed);
    this.match = new Match((this.seed ^ 0x51ed270b) >>> 0, deck, rules);
    const activeClasses = CLASSES.filter((c) => this.match.rules.classes.includes(c.id));
    const human: Entrant = {
      id: "voce",
      name: profile.nickname || "Você",
      avatar: profile.avatar || "🦊",
      level: Math.max(1, profile.level || 1),
      human: true,
      team: [],
      group: "A",
      points: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      lives: 0,
      alive: true,
      placement: 0,
    };
    const bots: Entrant[] = BOT_NAMES.map((name, i) => {
      const favClass = activeClasses[Math.floor(this.rand() * activeClasses.length)].id;
      return {
        id: "bot" + i,
        name,
        avatar: BOT_AVATARS[i],
        level: 1 + Math.floor(this.rand() * 20),
        human: false,
        favClass,
        botDeck: botDeckFor(this.match.rules, favClass, this.rand),
        team: [],
        group: "A",
        points: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        lives: 0,
        alive: true,
        placement: 0,
      };
    });
    shuffle(bots, this.rand);
    bots.forEach((b, i) => {
      b.group = i < GROUP_SIZE - 1 ? "A" : "B";
    });
    this.human = human;
    this.entrants = [human, ...bots];
    this.groups = {
      A: this.entrants.filter((e) => e.group === "A"),
      B: this.entrants.filter((e) => e.group === "B"),
    };
    this.schedule = { A: roundRobin(GROUP_SIZE), B: roundRobin(GROUP_SIZE) };
  }

  // Poder do time atual do participante (o humano usa o campo da partida).
  power(e: Entrant): number {
    return teamPower(e.human ? this.match.human.field : e.team);
  }

  // Classificação de um grupo: pontos, vitórias, empates, poder do time.
  standing(g: "A" | "B"): Entrant[] {
    return [...this.groups[g]].sort(
      (a, b) =>
        b.points - a.points ||
        b.wins - a.wins ||
        b.draws - a.draws ||
        this.power(b) - this.power(a) ||
        a.id.localeCompare(b.id),
    );
  }

  // Vivos na fase de vidas, ordenados por vidas e poder.
  livesStanding(): Entrant[] {
    const alive = this.entrants.filter((e) => e.alive);
    return alive.sort((a, b) => b.lives - a.lives || this.power(b) - this.power(a) || a.id.localeCompare(b.id));
  }

  // Quem do grupo ainda pode passar (top 4).
  qualifiesInGroup(g: "A" | "B"): Entrant[] {
    return this.standing(g).slice(0, QUALIFY_PER_GROUP);
  }

  // Draft inicial de Veils pendente: torneio novo que ainda não escolheu.
  // Save antigo (sem veilDraft) e torneio já escolhido não pedem draft.
  veilDraftPending(): boolean {
    return !this.human.veilId && this.veilDraft.length > 0;
  }

  // Escolhe 1 Veil da oferta atual. Não troca depois de escolhido.
  chooseVeil(id: string): boolean {
    if (!this.veilDraftPending()) return false;
    if (!this.veilDraft.includes(id) || !isVeilId(id)) return false;
    this.human.veilId = id;
    return true;
  }

  humanOpponent(): Entrant | null {
    const pr = this.pairings.find(([a, b]) => a.human || b.human);
    if (!pr) return null;
    return pr[0].human ? pr[1] : pr[0];
  }

  // Time que o participante leva para a luta nesta rodada: o time salvo de
  // outro jogador (se houver) ou o time normal do robô.
  private fightTeam(e: Entrant): UnitInst[] {
    return e.ghost && e.ghost.round === this.match.round ? e.ghost.team : e.team;
  }

  // Veil que o participante leva para a luta, espelhando fightTeam(): com ghost,
  // usa SOMENTE o veilId do ghost; ghost antigo sem veilId luta sem Veil e
  // nunca herda o Veil do robô. Sem ghost, usa o Veil do próprio participante.
  private fightVeil(e: Entrant): string | undefined {
    const g = e.ghost && e.ghost.round === this.match.round ? e.ghost : null;
    if (g) return isVeilId(g.veilId) ? g.veilId : undefined;
    return isVeilId(e.veilId) ? e.veilId : undefined;
  }

  // Troca o adversário desta rodada pelo time salvo de outro jogador.
  // O robô continua na tabela do grupo; só o time da luta muda.
  applyGhost(ghost: GhostTeam | null): boolean {
    if (!ghost || !Array.isArray(ghost.team) || ghost.team.length === 0) return false;
    const opp = this.humanOpponent();
    if (!opp) return false;
    const savedRound = Math.floor(Number(ghost.round) || 0);
    if (savedRound < 1 || savedRound > this.match.round) return false;
    // Time de versão antiga pode ser forte demais: limita ao teto da rodada em que foi salvo.
    const team = capGhostTeam(ghost.team, savedRound);
    if (team.length === 0) return false;
    opp.ghost = {
      owner: typeof ghost.owner === "string" && ghost.owner ? ghost.owner.slice(0, 64) : undefined,
      nickname: String(ghost.nickname ?? "Jogador").slice(0, 16) || "Jogador",
      avatar: typeof ghost.avatar === "string" && ghost.avatar ? ghost.avatar : "🦊",
      level: Math.max(1, Math.min(99, Math.floor(Number(ghost.level) || 1))),
      round: this.match.round,
      rulesVersion: typeof ghost.rulesVersion === "string" ? ghost.rulesVersion : undefined,
      mmr: typeof ghost.mmr === "number" ? ghost.mmr : undefined,
      veilId: isVeilId(ghost.veilId) ? ghost.veilId : undefined,
      team,
    };
    this.lastOpponentId = opp.ghost.owner ?? null;
    return true;
  }

  // Time de outro jogador que o humano enfrenta nesta rodada (ou null).
  humanGhost(): GhostTeam | null {
    const opp = this.humanOpponent();
    if (!opp || !opp.ghost || opp.ghost.round !== this.match.round) return null;
    return opp.ghost;
  }

  // Começa a próxima rodada: ouro, loja nova, times dos robôs e os confrontos.
  startNextRound(): void {
    if (this.finished) return;
    this.resolved = null;
    this.lastResult = null;
    this.match.startRound();
    const r = this.match.round;
    for (const e of this.entrants) {
      if (e.human) continue;
      if (this.phase === "vidas" && !e.alive) continue;
      const econ = { level: e.botLevel ?? 1, discount: e.botDiscount ?? 0 };
      e.team = botTeamFor(r, e.favClass, e.team, this.rand, () => this.nextUid++, this.match.rules, e.botDeck, econ);
      e.botLevel = econ.level;
      e.botDiscount = econ.discount;
    }
    if (this.phase === "grupos") {
      this.groupRound++;
      const gi = this.groupRound - 1;
      const pairs: [Entrant, Entrant][] = [];
      for (const g of ["A", "B"] as const) {
        const list = this.groups[g];
        for (const [i, j] of this.schedule[g][gi] ?? []) pairs.push([list[i], list[j]]);
      }
      this.pairings = pairs;
    } else if (this.phase === "vidas") {
      this.livesRound++;
      const others = this.entrants.filter((e) => e.alive && !e.human);
      shuffle(others, this.rand);
      const order: Entrant[] = this.human.alive ? [this.human, ...others] : others;
      if (order.length % 2 === 1) order.pop(); // sobra um robô: ele descansa nesta rodada
      const pairs: [Entrant, Entrant][] = [];
      for (let i = 0; i + 1 < order.length; i += 2) pairs.push([order[i], order[i + 1]]);
      this.pairings = pairs;
    }
    // o humano entra sempre como lado "a"
    this.pairings = this.pairings.map(([a, b]) => (b.human ? [b, a] : [a, b]) as [Entrant, Entrant]);
  }

  // Roda todas as lutas da rodada (a do humano + as dos robôs) e aplica pontos ou vidas.
  // Idempotente: se a rodada já foi resolvida, devolve o mesmo resultado sem contar de novo.
  resolveHumanFight(): FightOutcome {
    if (this.resolved) return this.outcomeFromResolved();
    const phase = this.phase === "vidas" ? "vidas" : "grupos";
    const notes: string[] = [];
    let opponent: Entrant | null = null;
    let humanResult: BattleResult | null = null;
    let pointsGained = 0;
    let lifeLost = false;

    for (const [a, b] of this.pairings) {
      const teamA = a.human ? this.match.human.field : this.fightTeam(a);
      const teamB = b.human ? this.match.human.field : this.fightTeam(b);
      const seed = Math.floor(this.rand() * 0xffffffff) >>> 0;
      // Veils da luta do humano: o do humano e o do oponente (ghost ou robô).
      const ctx = a.human || b.human
        ? {
            veilA: a.human ? a.veilId : this.fightVeil(a),
            veilB: b.human ? b.veilId : this.fightVeil(b),
          }
        : undefined;
      const res = simulate(teamA, teamB, seed, this.match.round, ctx);
      if (a.human || b.human) {
        for (const u of this.match.human.field) if (u.startDamage) u.startDamage = 0;
      }
      if (a.human) {
        opponent = b;
        humanResult = res;
        if (phase === "grupos") {
          pointsGained = res.winner === "a" ? POINTS_WIN : res.winner === "draw" ? POINTS_DRAW : 0;
        } else if (res.winner === "b") {
          lifeLost = true;
        }
      }
      if (phase === "grupos") {
        if (res.winner === "a") {
          a.points += POINTS_WIN;
          a.wins++;
          b.losses++;
        } else if (res.winner === "b") {
          b.points += POINTS_WIN;
          b.wins++;
          a.losses++;
        } else {
          a.points += POINTS_DRAW;
          b.points += POINTS_DRAW;
          a.draws++;
          b.draws++;
        }
        if (!a.human && !b.human) {
          if (res.winner === "a") notes.push(`Grupo ${a.group} · ${a.name} venceu ${b.name} (+${POINTS_WIN})`);
          else if (res.winner === "b") notes.push(`Grupo ${a.group} · ${b.name} venceu ${a.name} (+${POINTS_WIN})`);
          else notes.push(`Grupo ${a.group} · ${a.name} e ${b.name} empataram (+${POINTS_DRAW})`);
        }
      } else {
        // fase de vidas: quem perde a luta perde 1 vida
        if (res.winner === "a") b.lives = Math.max(0, b.lives - 1);
        else if (res.winner === "b") a.lives = Math.max(0, a.lives - 1);
        if (res.winner !== "draw" && !a.human && !b.human) {
          const w = res.winner === "a" ? a : b;
          const l = res.winner === "a" ? b : a;
          notes.push(`Vidas · ${w.name} venceu ${l.name} (${l.lives}❤)`);
        }
      }
    }

    if (phase === "grupos") {
      if (humanResult) {
        if (humanResult.winner === "a") this.humanGroupWins++;
        else if (humanResult.winner === "draw") this.humanGroupDraws++;
      }
      if (this.groupRound >= GROUP_ROUNDS) this.finishGroups(notes);
    } else {
      if (humanResult && humanResult.winner === "a") this.humanLivesWins++;
      const aliveAfter = this.entrants.filter((e) => e.alive && e.lives > 0);
      const eliminatedNow = this.entrants
        .filter((e) => e.alive && e.lives <= 0)
        .sort((a, b) => this.power(b) - this.power(a) || a.id.localeCompare(b.id));
      // quem cai na mesma rodada recebe colocações em sequência (ex.: #6, #7, #8)
      eliminatedNow.forEach((e, i) => {
        e.alive = false;
        e.placement = aliveAfter.length + 1 + i;
        notes.push(`${e.name} ficou sem vidas e saiu (#${e.placement})`);
      });
      if (!this.human.alive) {
        this.finishTournament();
      } else if (aliveAfter.length === 1) {
        const champ = aliveAfter[0];
        champ.placement = 1;
        this.champion = champ;
        this.finishTournament();
      } else if (this.livesRound >= MAX_LIVES_ROUNDS) {
        // limite de rodadas: desempata por vidas e poder
        const alive = aliveAfter.sort((a, b) => b.lives - a.lives || this.power(b) - this.power(a));
        alive.forEach((e, i) => {
          e.placement = i + 1;
          e.alive = false;
        });
        this.champion = alive[0] ?? null;
        this.finishTournament();
      }
    }

    const groupPos = this.human.group === "A" || this.human.group === "B"
      ? this.standing(this.human.group).indexOf(this.human) + 1
      : 0;
    if (humanResult && opponent) {
      const ghost = opponent.ghost && opponent.ghost.round === this.match.round ? opponent.ghost : null;
      this.resolved = {
        round: this.match.round,
        phase,
        opponentId: opponent.id,
        opponentName: ghost ? ghost.nickname : opponent.name,
        opponentAvatar: ghost ? ghost.avatar : opponent.avatar,
        winner: humanResult.winner,
        pointsGained,
        lifeLost,
        finished: this.finished,
        placement: this.placement,
        humanPoints: this.human.points,
        humanLives: this.human.lives,
        qualified: this.humanQualified,
        groupPosition: groupPos,
        notes: [...notes],
      };
      this.lastResult = humanResult;
    }
    return {
      phase,
      opponent,
      result: humanResult,
      notes,
      pointsGained,
      lifeLost,
      finished: this.finished,
      placement: this.placement,
      humanPoints: this.human.points,
      humanLives: this.human.lives,
      qualified: this.humanQualified,
      groupPosition: groupPos,
    };
  }

  private outcomeFromResolved(): FightOutcome {
    const r = this.resolved!;
    const opponent = r.opponentId ? this.entrants.find((e) => e.id === r.opponentId) ?? null : null;
    return {
      phase: r.phase,
      opponent,
      result: this.lastResult,
      notes: [...r.notes],
      pointsGained: r.pointsGained,
      lifeLost: r.lifeLost,
      finished: r.finished,
      placement: r.placement,
      humanPoints: r.humanPoints,
      humanLives: r.humanLives,
      qualified: r.qualified,
      groupPosition: r.groupPosition,
    };
  }

  // Fim da fase de grupos: top 4 de cada grupo vão para a fase de vidas.
  private finishGroups(notes: string[]): void {
    const qualified: Entrant[] = [];
    for (const g of ["A", "B"] as const) {
      const rank = this.standing(g);
      rank.forEach((e, i) => {
        if (i < QUALIFY_PER_GROUP) {
          e.lives = LIVES;
          e.alive = true;
          qualified.push(e);
        } else {
          e.alive = false;
        }
      });
    }
    const out = this.entrants.filter((e) => !qualified.includes(e));
    out.sort(
      (a, b) =>
        b.points - a.points ||
        b.wins - a.wins ||
        b.draws - a.draws ||
        this.power(b) - this.power(a) ||
        a.id.localeCompare(b.id),
    );
    out.forEach((e, i) => {
      e.placement = QUALIFY_PER_GROUP * 2 + 1 + i; // 9º ao 16º
    });
    this.phase = "vidas";
    this.livesRound = 0;
    this.humanQualified = qualified.includes(this.human);
    const champNote = this.standing(this.human.group).indexOf(this.human) + 1;
    this.humanGroupPos = champNote;
    if (this.humanQualified) {
      notes.push(`Fim da fase de grupos: você ficou em #${champNote} do Grupo ${this.human.group} e passou! Fase de vidas: ${LIVES} ❤.`);
    } else {
      notes.push(`Fim da fase de grupos: você ficou em #${champNote} do Grupo ${this.human.group} e não passou.`);
      this.finishTournament();
    }
  }

  private finishTournament(): void {
    this.finished = true;
    this.phase = "fim";
    this.placement = this.human.placement || this.entrants.length;
    this.humanChampion = this.champion === this.human;
  }

  humanSummary(): TournamentSummary {
    return {
      groupWins: this.humanGroupWins,
      groupDraws: this.humanGroupDraws,
      qualified: this.humanQualified,
      livesWins: this.humanLivesWins,
      champion: this.humanChampion,
    };
  }

  humanXp(): number {
    return xpReward(this.placement);
  }

  humanCoins(): number {
    return coinReward(this.placement);
  }
}

// ---------- salvar / restaurar torneio em andamento ----------
// Guarda só o estado essencial: seed, rodada, fase, vidas/pontos dos
// participantes, ouro, loja, mão, campo, itens e confrontos da rodada.

export interface SavedMatchState {
  round: number;
  gold: number;
  shop: (string | null)[];
  hand: UnitInst[];
  items: ItemId[];
  field: UnitInst[];
  nextUid: number;
  deck: string[] | null;
  rules?: MatchRules; // regras da partida persistidas (saves legados usam o seed)
  refreshes?: number; // atualizações feitas nesta rodada
  shopLvl?: number; // nível da loja (v1.3.9+); save antigo usa o nível por rodada
  upgradeDiscount?: number; // desconto do próximo upgrade
  upgradedThisRound?: boolean; // já subiu a loja nesta rodada
  frozen?: boolean[]; // slots congelados da loja
  levelDraft?: ItemId[] | null; // itens pendentes ao subir o nível da loja
  portalPending?: number; // quantidade de Portais esperando espaço na mão (saves antigos)
  pendingPortals?: { uid: number; choices: string[] }[] | null; // Portais pendentes em ordem, com opções (v1.3.11+)
  portalOffer?: { uid: number; choices: string[] } | null; // escolha de Portal aberta
  portalChoices?: { uid: number; choices: string[] }[] | null; // opções guardadas de cada Portal na mão
}

export interface SavedEntrantState {
  id: string;
  name: string;
  avatar: string;
  level: number;
  human: boolean;
  favClass?: ClassId;
  botDeck?: string[];
  botLevel?: number;
  botDiscount?: number;
  veilId?: string;
  team: UnitInst[];
  group: "A" | "B";
  points: number;
  wins: number;
  draws: number;
  losses: number;
  lives: number;
  alive: boolean;
  placement: number;
}

export interface SavedTournamentState {
  seed: number;
  phase: Phase;
  groupRound: number;
  livesRound: number;
  match: SavedMatchState;
  entrants: SavedEntrantState[];
  pairings: [string, string][];
  finished: boolean;
  placement: number;
  championId: string | null;
  humanGroupWins: number;
  humanGroupDraws: number;
  humanLivesWins: number;
  humanQualified: boolean;
  humanChampion: boolean;
  humanGroupPos: number;
  nextUid: number;
  resolved?: ResolvedRound | null; // resultado gravado da rodada atual (opcional: save antigo não tem)
  lastOpponent?: string | null; // dono do último ghost enfrentado (v1.3.10+)
  ghost?: GhostTeam | null; // ghost aplicado à rodada atual (v1.3.12+); save antigo não tem
  veilDraft?: string[]; // oferta do draft de Veils (torneios novos); save antigo não tem
}

function copyUnits(list: UnitInst[]): UnitInst[] {
  return list.map((u) => (u.items && u.items.length ? { ...u, items: [...u.items] } : { ...u }));
}

export function saveTournamentState(t: Tournament): SavedTournamentState {
  const ghost = t.humanGhost();
  return {
    seed: t.seed,
    phase: t.phase,
    groupRound: t.groupRound,
    livesRound: t.livesRound,
    match: {
      round: t.match.round,
      gold: t.match.gold,
      shop: [...t.match.shop],
      hand: copyUnits(t.match.hand),
      items: [...t.match.items],
      field: copyUnits(t.match.human.field),
      nextUid: t.match.nextUid,
      deck: t.match.deck ? [...t.match.deck] : null,
      rules: {
        classes: [...t.match.rules.classes],
        races: [...t.match.rules.races],
        neutralId: t.match.rules.neutralId,
      },
      refreshes: t.match.refreshesThisRound,
      shopLvl: t.match.shopLvl,
      upgradeDiscount: t.match.upgradeDiscount,
      upgradedThisRound: t.match.upgradedThisRound,
      frozen: [...t.match.frozen],
      levelDraft: t.match.levelDraft ? [...t.match.levelDraft] : null,
      portalPending: t.match.portalPending,
      pendingPortals: t.match.pendingPortals.map((p) => ({ uid: p.uid, choices: [...p.choices] })),
      portalOffer: t.match.portalOffer
        ? { uid: t.match.portalOffer.uid, choices: [...t.match.portalOffer.choices] }
        : null,
      portalChoices: t.match.hand
        .filter((u) => u.unitId === PORTAL_ID)
        .map((u) => ({ uid: u.uid, choices: [...(t.match.portalChoices.get(u.uid) ?? [])] }))
        .filter((e) => e.choices.length > 0),
    },
    entrants: t.entrants.map((e) => ({
      id: e.id,
      name: e.name,
      avatar: e.avatar,
      level: e.level,
      human: e.human,
      favClass: e.favClass,
      botDeck: e.botDeck ? [...e.botDeck] : undefined,
      botLevel: e.botLevel,
      botDiscount: e.botDiscount,
      veilId: e.veilId,
      team: copyUnits(e.team),
      group: e.group,
      points: e.points,
      wins: e.wins,
      draws: e.draws,
      losses: e.losses,
      lives: e.lives,
      alive: e.alive,
      placement: e.placement,
    })),
    pairings: t.pairings.map(([a, b]) => [a.id, b.id] as [string, string]),
    finished: t.finished,
    placement: t.placement,
    championId: t.champion?.id ?? null,
    humanGroupWins: t.humanGroupWins,
    humanGroupDraws: t.humanGroupDraws,
    humanLivesWins: t.humanLivesWins,
    humanQualified: t.humanQualified,
    humanChampion: t.humanChampion,
    humanGroupPos: t.humanGroupPos,
    nextUid: t.nextUid,
    resolved: t.resolved ? { ...t.resolved, notes: [...t.resolved.notes] } : null,
    lastOpponent: t.lastOpponentId,
    ghost: ghost ? { ...ghost, team: copyUnits(ghost.team) } : null,
    veilDraft: t.veilDraft.length ? [...t.veilDraft] : undefined,
  };
}

function isObj(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

function intIn(v: unknown, min: number, max: number): number | null {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

// Regras persistidas: exige exatamente as 3 classes ativas, 3 racas de draft
// (undead fica fora) e 1 neutra valida. Qualquer outra coisa cai no seed.
function parseRules(raw: unknown): MatchRules | null {
  if (!isObj(raw)) return null;
  const rawClasses = raw.classes;
  const rawRaces = raw.races;
  if (!Array.isArray(rawClasses) || rawClasses.length !== 3) return null;
  if (!Array.isArray(rawRaces) || rawRaces.length !== 3) return null;
  const classes: ClassId[] = [];
  for (const x of rawClasses) {
    if (typeof x !== "string" || !CLASSES.some((c) => c.id === x) || classes.includes(x as ClassId)) return null;
    classes.push(x as ClassId);
  }
  const races: RaceId[] = [];
  for (const x of rawRaces) {
    if (typeof x !== "string" || !DRAFT_RACES.some((r) => r.id === x) || races.includes(x as RaceId)) return null;
    races.push(x as RaceId);
  }
  const neutralId = typeof raw.neutralId === "string" ? raw.neutralId : "";
  const def = UNIT_BY_ID[neutralId];
  if (!def || TOKEN_IDS.has(neutralId) || def.hero || def.cls !== null || def.race !== null) return null;
  return { classes, races, neutralId };
}

// Lê uma lista de unidades do save. É tolerante para migrar saves antigos:
// ignora entradas inválidas, corta excedente e normaliza Portal para ★1,
// sempre registrando diagnóstico. Devolve null só se o campo não for lista.
function parseUnits(raw: unknown, max: number, allowPortal = false, label = "unidades"): UnitInst[] | null {
  if (!Array.isArray(raw)) {
    console.error(`[torneio] save inválido: ${label} não é lista`);
    return null;
  }
  let list = raw;
  if (list.length > max) {
    console.warn(`[torneio] save migrado: ${label} com ${list.length} itens, cortando para ${max}`);
    list = list.slice(0, max);
  }
  const out: UnitInst[] = [];
  for (const r of list) {
    if (!isObj(r)) {
      console.warn(`[torneio] save migrado: entrada inválida em ${label} ignorada`);
      continue;
    }
    const uid = intIn(r.uid, 1, 1e9);
    if (typeof r.unitId === "string" && TOKEN_IDS.has(r.unitId)) {
      console.warn(`[torneio] save migrado: ficha invocada fora de invocacao ignorada em ${label}`);
      continue;
    }
    const isPortal = r.unitId === PORTAL_ID;
    const unitId =
      typeof r.unitId === "string" && (UNIT_BY_ID[r.unitId] || (allowPortal && isPortal)) ? r.unitId : null;
    if (uid === null || !unitId) {
      console.warn(`[torneio] save migrado: unidade inválida em ${label} ignorada`);
      continue;
    }
    let stars = intIn(r.stars, 1, 3);
    if (isPortal) {
      if (!allowPortal) {
        console.warn(`[torneio] save migrado: Portal fora da mão ignorado em ${label}`);
        continue;
      }
      // Saves v1.3.5 podiam guardar Portal com estrelas; vira sempre ★1.
      if (stars !== 1) console.warn(`[torneio] save migrado: Portal ★${stars ?? "?"} normalizado para ★1`);
      stars = 1;
    }
    if (stars === null) {
      console.warn(`[torneio] save migrado: estrelas inválidas em ${label} ignoradas`);
      continue;
    }
    const inst: UnitInst = { uid, unitId, stars: stars as 1 | 2 | 3 };
    const atkBuff = intIn(r.atkBuff, 0, 99);
    if (atkBuff !== null && atkBuff > 0) inst.atkBuff = atkBuff;
    const startDamage = intIn(r.startDamage, 0, 9);
    if (startDamage !== null && startDamage > 0) inst.startDamage = startDamage;
    if (Array.isArray(r.items) && r.items.length > 0) {
      const items = r.items.filter((x): x is ItemId => typeof x === "string" && !!ITEM_BY_ID[x as ItemId]).slice(0, UNIT_ITEMS_CAP);
      if (items.length > 0) inst.items = items;
    }
    out.push(inst);
  }
  return out;
}

// Valida e monta o torneio salvo. Nunca apaga o save inteiro por causa de um
// campo: registra o motivo no console e restaura o máximo possível
// (rodada, ouro, campo, mão, loja). Devolve null só se o estado não for objeto.
export function restoreTournamentState(raw: unknown): Tournament | null {
  const salvageLog = (reason: string): void => {
    console.error(`[torneio] save com dados inválidos: ${reason}; restaurando o possível`);
  };
  if (!isObj(raw)) {
    console.error("[torneio] save rejeitado: estado não é objeto");
    return null;
  }
  const seedRaw = intIn(raw.seed, 0, 0xffffffff);
  if (seedRaw === null) salvageLog("seed inválido: " + String(raw.seed));
  const seed = seedRaw ?? 0;
  let phase: "grupos" | "vidas";
  if (raw.phase === "grupos" || raw.phase === "vidas") phase = raw.phase;
  else {
    salvageLog("fase inválida: " + String(raw.phase));
    phase = raw.phase === "fim" ? "vidas" : "grupos";
  }
  const mRaw = raw.match;
  const m: Record<string, unknown> = isObj(mRaw) ? mRaw : {};
  if (!isObj(mRaw)) salvageLog("match ausente");
  const roundRaw = intIn(m.round, 1, MAX_LIVES_ROUNDS);
  if (roundRaw === null) salvageLog("rodada inválida: " + String(m.round));
  const round = roundRaw ?? 1;
  const goldRaw = intIn(m.gold, 0, 999);
  if (goldRaw === null) salvageLog("ouro inválido: " + String(m.gold));
  const gold = goldRaw ?? 0;
  if (!Array.isArray(m.shop)) salvageLog("loja ausente");
  const shop: (string | null)[] = [];
  for (let i = 0; i < 5; i++) {
    const id = Array.isArray(m.shop) ? m.shop[i] : null;
    shop.push(typeof id === "string" && UNIT_BY_ID[id] ? id : null);
  }
  let hand = parseUnits(m.hand, HAND_SIZE, true, "mão");
  if (!hand) {
    salvageLog("mão inválida");
    hand = [];
  }
  let field = parseUnits(m.field, 6, false, "campo");
  if (!field) {
    salvageLog("campo inválido");
    field = [];
  }
  const items = Array.isArray(m.items)
    ? m.items.filter((x): x is ItemId => typeof x === "string" && !!ITEM_BY_ID[x as ItemId]).slice(0, ITEM_TRAY_CAP)
    : [];
  let deck: string[] | null = null;
  if (Array.isArray(m.deck)) {
    deck = m.deck.filter((x): x is string => typeof x === "string" && !!UNIT_BY_ID[x]).slice(0, 10);
  }
  const matchNextUid = intIn(m.nextUid, 1, 1e9) ?? 1;
  let entrantsOk = true;
  const entrants: Entrant[] = [];
  if (!Array.isArray(raw.entrants)) {
    salvageLog("participantes ausentes");
    entrantsOk = false;
  } else {
    if (raw.entrants.length !== 16) {
      salvageLog(`participantes inválidos: ${raw.entrants.length} em vez de 16`);
      entrantsOk = false;
    }
    for (const e of raw.entrants) {
      if (!isObj(e)) {
        salvageLog("participante não é objeto");
        entrantsOk = false;
        continue;
      }
      const id = typeof e.id === "string" && e.id ? e.id.slice(0, 16) : null;
      const team = parseUnits(e.team, 10, false, "time de participante");
      if (!id) {
        salvageLog("participante sem id");
        entrantsOk = false;
        continue;
      }
      if (!team) {
        salvageLog(`time inválido do participante ${id}`);
        entrantsOk = false;
        continue;
      }
      const group = e.group === "B" ? "B" : "A";
      const entrant: Entrant = {
        id,
        name: typeof e.name === "string" ? e.name.slice(0, 24) : "Jogador",
        avatar: typeof e.avatar === "string" ? e.avatar.slice(0, 8) : "🦊",
        level: intIn(e.level, 1, 99) ?? 1,
        human: e.human === true,
        team,
        group,
        points: intIn(e.points, 0, 999) ?? 0,
        wins: intIn(e.wins, 0, 999) ?? 0,
        draws: intIn(e.draws, 0, 999) ?? 0,
        losses: intIn(e.losses, 0, 999) ?? 0,
        lives: intIn(e.lives, 0, LIVES) ?? 0,
        alive: e.alive === true,
        placement: intIn(e.placement, 0, 16) ?? 0,
      };
      if (typeof e.favClass === "string" && CLASSES.some((c) => c.id === e.favClass)) entrant.favClass = e.favClass as ClassId;
      // Whitelist do Veil: id fora do catálogo é ignorado (save segue válido, sem Veil).
      if (isVeilId(e.veilId)) entrant.veilId = e.veilId;
      if (Array.isArray(e.botDeck)) {
        entrant.botDeck = e.botDeck.filter((x): x is string => typeof x === "string" && !!UNIT_BY_ID[x]).slice(0, 12);
      }
      entrant.botLevel = intIn(e.botLevel, 1, 5) ?? legacyShopLevel(round);
      entrant.botDiscount = intIn(e.botDiscount, 0, 99) ?? 0;
      entrants.push(entrant);
    }
  }
  const humans = entrants.filter((e) => e.human);
  const human: Entrant | null = humans.length > 0 ? humans[0] : null;
  if (!human || humans.length !== 1 || entrants.length !== 16) {
    salvageLog("jogador humano ausente ou duplicado");
    entrantsOk = false;
  }
  const savedRules = parseRules(m.rules);
  if (m.rules !== undefined && m.rules !== null && !savedRules) {
    salvageLog("regras invalidas; usando as regras derivadas do seed");
  }
  const t = new Tournament(
    seed,
    human
      ? { nickname: human.name, avatar: human.avatar, level: human.level }
      : { nickname: "Você", avatar: "🦊", level: 1 },
    deck,
    savedRules,
  );
  // Draft de Veils: só existe em save novo (com veilDraft). Save antigo fica
  // sem Veil e sem draft retroativo. A oferta é sempre a determinística do seed.
  t.veilDraft = [];
  if (Array.isArray(raw.veilDraft)) {
    const expected = veilDraftForSeed(seed);
    const saved = raw.veilDraft.filter((x): x is string => isVeilId(x));
    const sameOrder = saved.length === expected.length && saved.every((id, k) => id === expected[k]);
    if (!sameOrder) salvageLog("draft de Veils inválido; usando a oferta do seed");
    t.veilDraft = expected;
  }
  let keepEntrants = entrantsOk && !!human;
  if (keepEntrants) {
    const ga = entrants.filter((e) => e.group === "A");
    const gb = entrants.filter((e) => e.group === "B");
    if (ga.length !== GROUP_SIZE || gb.length !== GROUP_SIZE) {
      salvageLog("grupos com tamanho inválido");
      keepEntrants = false;
    }
  }
  if (keepEntrants && human) {
    t.entrants = entrants;
    t.human = human;
    t.groups = {
      A: entrants.filter((e) => e.group === "A"),
      B: entrants.filter((e) => e.group === "B"),
    };
  } else {
    // Participantes ilegíveis: monta uma base jogável com o mesmo seed.
    // Rodada, ouro, mão, campo e loja do save são aplicados logo abaixo.
    t.startNextRound();
  }
  const byId = new Map(t.entrants.map((e) => [e.id, e]));
  const pairings: [Entrant, Entrant][] = [];
  if (keepEntrants && Array.isArray(raw.pairings)) {
    for (const p of raw.pairings.slice(0, 8)) {
      if (!Array.isArray(p) || p.length < 2) continue;
      const a = byId.get(String(p[0]));
      const b = byId.get(String(p[1]));
      if (a && b && a !== b) pairings.push([a, b]);
    }
  }
  // o humano entra sempre como lado "a"
  const parsedPairings = pairings.map(([a, b]) => (b.human ? [b, a] : [a, b]) as [Entrant, Entrant]);
  if (keepEntrants) {
    if (parsedPairings.length > 0) t.pairings = parsedPairings;
    else {
      salvageLog("confrontos da rodada ausentes");
      const foe = t.entrants.find((e) => !e.human) ?? null;
      t.pairings = foe ? [[t.human, foe]] : [];
    }
  }
  t.phase = phase;
  t.groupRound = intIn(raw.groupRound, 0, GROUP_ROUNDS) ?? 0;
  t.livesRound = intIn(raw.livesRound, 0, MAX_LIVES_ROUNDS) ?? 0;
  t.finished = false;
  t.placement = intIn(raw.placement, 0, 16) ?? 0;
  t.champion = typeof raw.championId === "string" ? byId.get(raw.championId) ?? null : null;
  t.humanGroupWins = intIn(raw.humanGroupWins, 0, GROUP_ROUNDS) ?? 0;
  t.humanGroupDraws = intIn(raw.humanGroupDraws, 0, GROUP_ROUNDS) ?? 0;
  t.humanLivesWins = intIn(raw.humanLivesWins, 0, MAX_LIVES_ROUNDS) ?? 0;
  t.humanQualified = raw.humanQualified === true;
  t.humanChampion = raw.humanChampion === true;
  t.humanGroupPos = intIn(raw.humanGroupPos, 0, GROUP_SIZE) ?? 0;
  t.nextUid = intIn(raw.nextUid, 1, 1e9) ?? 1;
  t.lastOpponentId = typeof raw.lastOpponent === "string" && raw.lastOpponent ? raw.lastOpponent.slice(0, 64) : null;
  // resultado já gravado da rodada atual (save antigo não tem: segue como rodada não resolvida).
  // Se o resultado não bater com a rodada atual, descarta só o resultado e mantém o resto.
  if (raw.resolved !== undefined && raw.resolved !== null) {
    const rv = raw.resolved;
    if (!isObj(rv)) {
      salvageLog("resultado gravado inválido");
    } else {
      const rRound = intIn(rv.round, 1, MAX_LIVES_ROUNDS);
      const rPhase = rv.phase === "grupos" || rv.phase === "vidas" ? rv.phase : null;
      const rWinner = rv.winner === "a" || rv.winner === "b" || rv.winner === "draw" ? rv.winner : null;
      if (rRound === null || rPhase === null || rWinner === null) {
        salvageLog("resultado gravado inválido");
      } else if (rRound !== round) {
        salvageLog(`resultado gravado não bate com a rodada (save ${rRound}, rodada ${round})`);
      } else {
        // Fim da fase de grupos: a fase vira "vidas" mas o resultado é da fase "grupos".
        if (rPhase !== phase) console.warn(`[torneio] save migrado: resultado da fase ${rPhase} com fase atual ${phase}`);
        t.resolved = {
      round: rRound,
      phase: rPhase,
      opponentId: typeof rv.opponentId === "string" ? rv.opponentId : null,
      opponentName: typeof rv.opponentName === "string" ? rv.opponentName.slice(0, 32) : "Adversário",
      opponentAvatar: typeof rv.opponentAvatar === "string" ? rv.opponentAvatar.slice(0, 8) : "🦊",
      winner: rWinner,
      pointsGained: intIn(rv.pointsGained, 0, 3) ?? 0,
      lifeLost: rv.lifeLost === true,
      finished: rv.finished === true,
      placement: intIn(rv.placement, 0, 16) ?? 0,
      humanPoints: intIn(rv.humanPoints, 0, 999) ?? 0,
      humanLives: intIn(rv.humanLives, 0, LIVES) ?? 0,
        qualified: rv.qualified === true,
        groupPosition: intIn(rv.groupPosition, 0, GROUP_SIZE) ?? 0,
        notes: Array.isArray(rv.notes)
          ? rv.notes.filter((x): x is string => typeof x === "string").slice(0, 40)
          : [],
        };
        t.lastResult = null;
      }
    }
  }
  // estado do jogador humano na partida
  t.match.round = round;
  t.match.gold = gold;
  t.match.shop = shop;
  t.match.hand = hand;
  t.match.items = items;
  t.match.human.field = field;
  t.match.nextUid = matchNextUid;
  t.match.deck = deck;
  t.match.refreshesThisRound = intIn(m.refreshes, 0, 99) ?? 0;
  // Loja: v1.3.9+ guarda o nível e o desconto; save antigo usa o nível por rodada.
  t.match.shopLvl = intIn(m.shopLvl, 1, 5) ?? legacyShopLevel(round);
  t.match.upgradeDiscount = intIn(m.upgradeDiscount, 0, 99) ?? 0;
  t.match.upgradedThisRound = m.upgradedThisRound === true;
  t.match.frozen = Array.from({ length: SHOP_SIZE }, (_, i) => Array.isArray(m.frozen) && m.frozen[i] === true);
  t.match.pendingPortals = [];
  t.match.portalOffer = null;
  t.match.portalChoices = new Map();
  const portalInHand = (uid: number | null): boolean =>
    uid !== null && t.match.hand.some((u) => u.uid === uid && u.unitId === PORTAL_ID);
  const readChoices = (rawChoices: unknown): string[] => {
    const choices: string[] = [];
    if (!Array.isArray(rawChoices)) return choices;
    for (const x of rawChoices.slice(0, 3)) {
      if (typeof x === "string" && UNIT_BY_ID[x]) choices.push(x);
    }
    return choices;
  };
  // opções já sorteadas de cada Portal (v1.3.6+); save antigo não tem: será sorteado ao abrir
  if (Array.isArray(m.portalChoices)) {
    for (const entry of m.portalChoices.slice(0, 20)) {
      if (!isObj(entry)) continue;
      const uid = intIn(entry.uid, 1, 1e9);
      const choices = readChoices(entry.choices);
      if (portalInHand(uid) && uid !== null && choices.length > 0) t.match.portalChoices.set(uid, choices);
    }
  }
  if (isObj(m.portalOffer)) {
    const uid = intIn(m.portalOffer.uid, 1, 1e9);
    const choices = readChoices(m.portalOffer.choices);
    if (portalInHand(uid) && uid !== null && choices.length > 0) {
      t.match.portalOffer = { uid, choices };
      if (!t.match.portalChoices.has(uid)) t.match.portalChoices.set(uid, [...choices]);
    } else {
      console.warn("[torneio] save migrado: oferta de Portal aberta era inválida e foi fechada");
    }
  }
  // Portais pendentes em ordem (v1.3.11+). Save antigo guardava só a quantidade:
  // cada Portal pendente antigo entra na fila sem opções e sorteia uma vez ao abrir.
  if (Array.isArray(m.pendingPortals)) {
    const seenPending = new Set<number>();
    for (const entry of m.pendingPortals.slice(0, 20)) {
      if (!isObj(entry)) continue;
      const uid = intIn(entry.uid, 1, 1e9);
      if (uid === null || seenPending.has(uid) || portalInHand(uid)) continue;
      seenPending.add(uid);
      t.match.pendingPortals.push({ uid, choices: readChoices(entry.choices) });
    }
  } else {
    const legacyPending = intIn(m.portalPending, 0, 20) ?? 0;
    for (let i = 0; i < legacyPending; i++) t.match.pendingPortals.push({ uid: 0, choices: [] });
  }
  t.match.levelDraft = null;
  if (Array.isArray(m.levelDraft)) {
    const draft: ItemId[] = [];
    for (const x of m.levelDraft.slice(0, 3)) {
      if (
        typeof x === "string" &&
        ITEM_BY_ID[x as ItemId] &&
        !draft.includes(x as ItemId) &&
        (x !== "mascara" || t.match.rules.classes.includes("ladina"))
      ) {
        draft.push(x as ItemId);
      }
    }
    if (draft.length > 0) t.match.levelDraft = draft;
  }
  // uids novos sempre acima dos já usados (evita unidade repetida no mesmo time)
  let maxUid = 0;
  for (const u of [...t.match.hand, ...t.match.human.field]) maxUid = Math.max(maxUid, u.uid);
  for (const e of t.entrants) for (const u of e.team) maxUid = Math.max(maxUid, u.uid);
  for (const p of t.match.pendingPortals) maxUid = Math.max(maxUid, p.uid);
  t.match.nextUid = Math.max(t.match.nextUid, maxUid + 1);
  t.nextUid = Math.max(t.nextUid, maxUid + 1);
  for (const p of t.match.pendingPortals) if (p.uid <= 0) p.uid = t.match.nextUid++;
  t.match.flushPortals();
  for (const u of t.match.hand) maxUid = Math.max(maxUid, u.uid);
  for (const p of t.match.pendingPortals) maxUid = Math.max(maxUid, p.uid);
  t.match.nextUid = Math.max(t.match.nextUid, maxUid + 1);
  t.nextUid = Math.max(t.nextUid, maxUid + 1);
  // Ghost já aplicado à rodada (v1.3.12+): reutiliza no reload sem buscar de novo.
  // Save antigo sem o campo segue sem ghost e o cliente busca normalmente.
  // Ghost inválido não apaga o save: só é ignorado.
  if (raw.ghost !== undefined && raw.ghost !== null) {
    if (!isObj(raw.ghost)) {
      salvageLog("ghost da rodada inválido");
    } else {
      const gv = raw.ghost;
      const gTeam = parseUnits(gv.team, 6, false, "time do ghost da rodada");
      const gRound = intIn(gv.round, 1, MAX_LIVES_ROUNDS) ?? round;
      if (!gTeam) salvageLog("time do ghost da rodada inválido");
      else if (gTeam.length > 0 && gRound === round) {
        const savedGhost: GhostTeam = {
          owner: typeof gv.owner === "string" && gv.owner ? gv.owner.slice(0, 64) : undefined,
          nickname: typeof gv.nickname === "string" ? gv.nickname.slice(0, 16) : "Jogador",
          avatar: typeof gv.avatar === "string" ? gv.avatar.slice(0, 8) : "🦊",
          level: intIn(gv.level, 1, 99) ?? 1,
          round: gRound,
          rulesVersion: typeof gv.rulesVersion === "string" ? gv.rulesVersion : undefined,
          mmr: typeof gv.mmr === "number" ? gv.mmr : undefined,
          veilId: isVeilId(gv.veilId) ? gv.veilId : undefined,
          team: gTeam,
        };
        const prevLastOpponent = t.lastOpponentId;
        t.applyGhost(savedGhost);
        // Mantém o último oponente gravado no save (save antigo pode não ter o campo).
        t.lastOpponentId = prevLastOpponent;
      }
    }
  }
  // sorteios seguintes continuam diferentes do início da partida
  t.rand = rng((seed ^ Math.imul(round * 2654435761 + t.groupRound + t.livesRound, 1)) >>> 0);
  t.match.rand = rng((seed ^ Math.imul(round, 40503)) >>> 0);
  return t;
}
