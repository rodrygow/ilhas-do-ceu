// Interface do protótipo: conta (usuário, apelido, avatar, nível), início (Jogar),
// torneio (2 grupos de 8 → fase de vidas com 3 ❤), recrutar (loja, campo, mão, itens)
// com arrastar-e-soltar, batalha animada e tela final.

import {
  CLASSES,
  CLASS_BY_ID,
  ITEM_BY_ID,
  ABILITY_TEXT,
  KEYWORD_NAME,
  KEYWORD_TEXT,
  DRAFT_RACES,
  RACE_BY_ID,
  RARITY_NAME,
  RARITY_ORDER,
  isAvailable,
  makeFighter,
  synergyBonusFor,
  synergyPanelFor,
  type BattleResult,
  type ClassId,
  type Fighter,
  type ItemId,
  type Keyword,
  type RaceId,
  type SynergyInfo,
  type UnitDef,
  type UnitInst,
} from "./core";
import { HEROES, UNITS, UNIT_BY_ID } from "./catalog";
import { AVATAR_ART_IDS, NAV_ICONS, UNIT_ART, avatarArtFile, avatarArtValue } from "./art";
import { FIELD_SIZE, HAND_SIZE, Match, PORTAL_ID, REFRESH_COST, SELL_GOLD, SHOP_CARD_COST, UPGRADE_BASE_COST, fightNeedsItemReminder, goldForRound, playNeedsConfirm, sellGoldFor } from "./game";
import {
  AVATARS,
  BOOSTER_COST,
  levelProgress,
  normalizeMmr,
  validateNickname,
  validatePin,
  validateUsername,
  type Account,
} from "./account";
import {
  BOOSTER_ODDS_TEXT,
  BOOSTER_SIZE,
  DECK_SIZE,
  FRAGMENT_CARD_COST,
  FRAGMENT_COST_TEXT,
  FRAGMENTS_PER_RARITY,
  FRAGMENTS_TEXT,
  MAX_DECK_COPIES,
  isProvisionalCard,
  starterDeck,
  validateDeck,
} from "./collection";
import type { HistoryEntry } from "./account";
import type { GhostTeam } from "./ghosts";
import {
  GROUP_ROUNDS,
  LIVES,
  QUALIFY_PER_GROUP,
  Tournament,
  restoreTournamentState,
  saveTournamentState,
  type FightOutcome,
  type ResolvedRound,
  type SavedTournamentState,
} from "./tournament";
import { VEIL_BY_ID, veilById } from "./veils";
import { APP_VERSION } from "./version";

const root = document.getElementById("app")!;
const SESSION_KEY = "ilhas_conta";

interface BattleState {
  opponent: string;
  result: BattleResult;
  step: number;
  done: boolean;
  timer: number | null;
  damage: number;
  label: string;
}

type Selection =
  | { kind: "hand"; index: number }
  | { kind: "field"; index: number }
  | { kind: "item"; index: number }
  | null;

type DragKind = "shop" | "hand" | "field" | "item";

type Screen = "loading" | "auth" | "home" | "collection" | "game";

let account: Account | null = null;
let sessionPin = "";
let screen: Screen = "loading";
let authMode: "entrar" | "criar" = "criar";
let authMsg = "";
let busy = false;
let form = { username: "", nickname: "", pin: "", avatar: AVATARS[0] };
let profileMsg = "";
let profileDraft: { nickname: string; avatar: string } | null = null;

let tour: Tournament | null = null;
let match: Match;
let view: "veil" | "tload" | "recruit" | "battle" | "result" | "end" = "recruit";
let battle: BattleState | null = null;
let diary: string[] = [];
let sel: Selection = null;
let drag: { kind: DragKind; index: number } | null = null;
let xpGained = 0;
let coinsGained = 0;
let levelUp: number | null = null;
let saveState: "idle" | "saving" | "saved" | "error" = "idle";
let homeMsg = "";
let gameMsg = "";
let collTab: "loja" | "deck" = "loja";
let collMsg = "";
let boosterReveal: { cards: string[]; isNew: boolean[]; fragmentsGained: number[] } | null = null;
let deckDraft: string[] | null = null;
let loadStage: "loading" | "ready" = "loading";
let loadTimer: number | null = null;
let ghostLoading = false; // buscando o time salvo de outro jogador para a rodada
let savedRun: { v: string; at: number; state: SavedTournamentState } | null = null;
let runLoadDone = false; // já consultou o servidor sobre o save
let runSynced = false; // savedRun atual foi confirmado/gravado no servidor
let runToken = 0; // identifica o torneio atual (evita salvar torneio antigo)
let runSave: "idle" | "saving" | "saved" | "error" = "idle";
let fighting = false; // trava o botão Lutar (evita clique duplo)
let saveChain: Promise<void> = Promise.resolve(); // fila de saves do torneio
let savePending = false;
let confirmPlay = false; // aviso: Jogar com torneio salvo sobrescreve
let remindItems = false; // aviso: Lutar com item sem equipar
let itemOpenIdx: number | null = null; // modal de item aberto
let itemMsg = ""; // motivo visível no modal de item

const RUN_CACHE_KEY = "ilhas_run_cache_v1";

// Cache local do torneio salvo: a home mostra "Continuar torneio" na hora,
// antes da resposta do servidor; o servidor continua sendo a fonte final.
type CachedRun = { v: string; at: number; state: SavedTournamentState };

function runCacheKey(username: string): string {
  return `${RUN_CACHE_KEY}:${username}`;
}

function cacheSavedRun(username: string, run: CachedRun | null): void {
  if (!username) return;
  try {
    if (run && run.state) localStorage.setItem(runCacheKey(username), JSON.stringify(run));
    else localStorage.removeItem(runCacheKey(username));
  } catch {
    // sem localStorage: só o servidor guarda o save
  }
}

function readCachedRun(username: string): CachedRun | null {
  if (!username) return null;
  try {
    const raw = localStorage.getItem(runCacheKey(username));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedRun> | null;
    if (!parsed || typeof parsed !== "object" || !parsed.state || typeof parsed.state !== "object") return null;
    return { v: typeof parsed.v === "string" ? parsed.v : "?", at: Number(parsed.at) || 0, state: parsed.state as SavedTournamentState };
  } catch {
    return null;
  }
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}

async function api(
  path: string,
  body: unknown,
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  try {
    const r = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      // Keepalive: o save do torneio termina mesmo se a página recarregar na hora.
      keepalive: path === "/api/tournament/save",
    });
    const data = (await r.json().catch(() => ({}))) as Record<string, unknown>;
    return { ok: r.ok, status: r.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: "Servidor fora do ar. Rode \"bun run server.ts\"." } };
  }
}

function hue(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
  return h;
}

// Arte da carta: só pede imagem se a unidade estiver no manifesto UNIT_ART.
// Sem arte, ou se a imagem falhar, fica o emoji sobre o fundo limpo.
function artHtml(unitId: string, icon: string, _art?: string): string {
  const file = UNIT_ART[unitId];
  const img = file
    ? `<img src="assets/units/${file}" alt="" loading="lazy" draggable="false" onerror="this.remove()">`
    : "";
  return `<div class="art${file ? " has-art" : " no-art"}" style="--h:${hue(unitId)}">
    <span class="emoji">${icon}</span>${img}
  </div>`;
}

// Ícone de navegação em assets/icones; se faltar, mostra o emoji.
function iconHtml(name: keyof typeof NAV_ICONS): string {
  const ico = NAV_ICONS[name];
  return `<img class="ico ico-${name}" src="assets/icones/${ico.file}" alt="" draggable="false" onerror="this.replaceWith('${ico.emoji}')">`;
}

// Avatar: arte em assets/avatares (valor "art:<id>") ou emoji antigo.
function avatarHtml(av: string): string {
  const file = avatarArtFile(av);
  if (file) return `<img class="av-img" src="assets/avatares/${file}" alt="" draggable="false" onerror="this.replaceWith('${AVATARS[0]}')">`;
  return `<span class="av-emoji">${av}</span>`;
}

function avatarChoices(): string[] {
  return [...AVATARS, ...AVATAR_ART_IDS.map(avatarArtValue)];
}

function keywordsHtml(kws: Keyword[]): string {
  if (kws.length === 0) return "";
  return `<div class="kws">${kws
    .map((k) => `<span class="kw kw-${k}" title="${KEYWORD_TEXT[k]}">${KEYWORD_NAME[k]}</span>`)
    .join("")}</div>`;
}

function classChip(id: ClassId | null): string {
  if (!id) return `<span class="cls cls-neutro" title="Neutro: não conta para sinergia de classe nem de raça">⚪ Neutro</span>`;
  const c = CLASS_BY_ID[id];
  return `<span class="cls cls-${c.id}" title="Classe ${c.name}">${c.icon} ${c.name}</span>`;
}

function raceChip(id: RaceId | null): string {
  if (!id) return "";
  const r = RACE_BY_ID[id];
  if (!r) return "";
  return `<span class="cls cls-${r.id}" title="Raça ${r.name}">${r.icon} ${r.name}</span>`;
}

function rarityChip(def: UnitDef): string {
  return `<span class="rar rar-${def.rarity}" title="Raridade ${RARITY_NAME[def.rarity]}">${RARITY_NAME[def.rarity]}</span>`;
}

function abilityHtml(def: UnitDef): string {
  if (!def.hero) return "";
  const label = def.hero.text.split(":")[0];
  return `<div class="hero-ability" title="${esc(def.hero.text)}">✦ ${esc(label)}</div>`;
}

// Descrição das habilidades da carta com os valores (palavras-chave, Cura,
// Invocar, Ao Jogar e herói).
function abilityTexts(def: UnitDef): string[] {
  const out: string[] = [];
  for (const k of def.keywords) {
    const desc = KEYWORD_TEXT[k].split("—")[1]?.trim() ?? KEYWORD_TEXT[k];
    out.push(`${KEYWORD_NAME[k]}: ${desc}`);
  }
  if (def.cura) {
    const parts: string[] = [];
    if (def.cura.inicio) parts.push(`${def.cura.inicio}❤ no início do combate`);
    if (def.cura.ataque) parts.push(`${def.cura.ataque}❤ ao atacar`);
    if (parts.length) out.push(`Cura: ${parts.join(" e ")} no aliado mais ferido (não passa do HP máximo)`);
  }
  if (def.invocar) {
    const token = UNIT_BY_ID[def.invocar.unitId];
    const when = def.invocar.trigger === "morte" ? "ao morrer" : "ao jogar";
    out.push(`Invocar: ${when}, invoca ${token?.name ?? def.invocar.unitId} ${def.invocar.atk}⚔/${def.invocar.hp}❤`);
  }
  if (def.aoJogar === "gatuno") out.push("Ao jogar: +1⚔ permanente na partida");
  else if (def.aoJogar === "escudeiro") out.push("Ao jogar: concede Escudo ao aliado com menor HP");
  else if (def.aoJogar === "faisca") out.push("Ao jogar: causa 1 de dano a um inimigo aleatório no início do próximo combate");
  if (def.hero) out.push(def.hero.text);
  return out;
}

function abilityDescHtml(def: UnitDef): string {
  const lines = abilityTexts(def);
  if (lines.length === 0) return "";
  return `<div class="ability-desc">${lines.map((l) => `<div>${esc(l)}</div>`).join("")}</div>`;
}

function itemChips(ids: ItemId[]): string {
  return ids
    .map((id) => {
      const it = ITEM_BY_ID[id];
      return `<span class="item-chip" title="${it.name}: ${it.desc}">${it.icon}</span>`;
    })
    .join("");
}

// ---------- conta: criar / entrar / perfil ----------

function authHtml(): string {
  const isCreate = authMode === "criar";
  const avatars = avatarChoices().map(
    (a) => `<button type="button" class="avatar-opt ${form.avatar === a ? "on" : ""}" data-act="pick-avatar" data-v="${a}">${avatarHtml(a)}</button>`,
  ).join("");
  return `<div class="auth-wrap">
    <div class="brand big">
      <span class="codename">codinome</span>
      <b>ILHAS DO CÉU</b>
      <span class="tag">protótipo · v${APP_VERSION}</span>
    </div>
    <div class="auth-cols">
      <div class="panel auth-card">
        <div class="tabs">
          <button type="button" class="tab ${authMode === "criar" ? "on" : ""}" data-act="auth-mode" data-v="criar">Criar conta</button>
          <button type="button" class="tab ${authMode === "entrar" ? "on" : ""}" data-act="auth-mode" data-v="entrar">Entrar</button>
        </div>
        <div class="field"><label for="f-username">Nome de usuário</label>
          <input id="f-username" maxlength="16" autocomplete="username" placeholder="ex: coruja_azul" value="${esc(form.username)}">
        </div>
        ${isCreate ? `<div class="field"><label for="f-nickname">Apelido (nickname)</label>
          <input id="f-nickname" maxlength="16" placeholder="ex: Mestre das Nuvens" value="${esc(form.nickname)}">
        </div>
        <div class="field"><label>Avatar</label><div class="avatar-grid">${avatars}</div></div>` : ""}
        <div class="field"><label for="f-pin">PIN (4 números)</label>
          <input id="f-pin" maxlength="4" inputmode="numeric" type="password" placeholder="••••" value="${esc(form.pin)}">
        </div>
        ${authMsg ? `<div class="msg err">${esc(authMsg)}</div>` : ""}
        <div class="actions">
          <button class="btn primary bigbtn" data-act="auth-submit" ${busy ? "disabled" : ""}>${busy ? "Aguarde…" : isCreate ? "Criar conta" : "Entrar"}</button>
        </div>
        <p class="muted">${isCreate ? "O PIN de 4 números protege a conta neste computador." : "Digite seu usuário e PIN para voltar."}</p>
      </div>
      <div class="panel auth-card">
        ${rulesHtml()}
      </div>
    </div>
  </div>`;
}

function rulesHtml(): string {
  return `<h2>Como é o torneio</h2>
    <ol>
      <li><b>16 jogadores</b>: Grupo A e Grupo B, com 8 em cada grupo.</li>
      <li>Fase de grupos: todos lutam contra todos do mesmo grupo (7 rodadas). <b>Vitória = 3 pontos</b>, <b>empate = 1 ponto</b>, <b>derrota = 0</b>.</li>
      <li>Os <b>4 melhores de cada grupo</b> passam para a <b>fase de vidas</b>.</li>
      <li>Na fase de vidas cada um começa com <b>3 vidas</b>. Quem perde uma luta perde 1 vida.</li>
      <li>O último com vidas é o <b>campeão</b>. Você ganha XP e <b>moedas</b> e sobe o nível da conta.</li>
      <li>Antes da partida, o jogo sorteia <b>3 classes</b>, <b>3 raças</b> e <b>1 carta neutra</b>. A loja da partida vende só cartas do seu <b>deck</b> que obedecem a essas regras.</li>
      <li>Use as <b>moedas</b> na loja para abrir <b>boosters de ${BOOSTER_SIZE} cartas</b> e monte seu <b>deck</b> com ${DECK_SIZE} cartas.</li>
      <li>Cartas repetidas (além das ${MAX_DECK_COPIES} cópias do deck) viram <b>fragmentos</b>: ${FRAGMENTS_TEXT}. Na loja da coleção você troca fragmentos por cartas: ${FRAGMENT_COST_TEXT}.</li>
      <li><b>Partidas assíncronas</b>: ao lutar, seu time fica salvo. Outros jogadores podem enfrentar esse time depois, e você pode enfrentar o time salvo deles. Se não houver time salvo para a rodada, você luta contra um robô.</li>
    </ol>`;
}

function totalFragments(a: Account): number {
  return RARITY_ORDER.reduce((s, r) => s + (a.fragments?.[r] ?? 0), 0);
}

function fragmentsHtml(a: Account): string {
  return RARITY_ORDER.map((r) => {
    return `<div class="frag-chip rar-${r}" title="Cada cópia repetida desta raridade vira ${FRAGMENTS_PER_RARITY[r]} fragmentos">
      <span class="rar rar-${r}">${RARITY_NAME[r]}</span>
      <b>💎 ${a.fragments?.[r] ?? 0}</b>
      <small>+${FRAGMENTS_PER_RARITY[r]} por repetida</small>
    </div>`;
  }).join("");
}

function historyHtml(history: HistoryEntry[]): string {
  if (!history || history.length === 0) {
    return `<p class="muted">Você ainda não jogou nenhum torneio. Aperte “Jogar” para começar.</p>`;
  }
  const rows = history
    .map((h) => {
      const d = new Date(h.at);
      const date = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      const place = h.champion ? `${iconHtml("trofeu")} #1` : `#${h.placement}`;
      const phase = h.qualified ? `Fase de vidas${h.livesWins ? ` · ${h.livesWins}V` : ""}` : "Saiu nos grupos";
      return `<tr class="${h.champion ? "me" : ""}">
        <td>${esc(date)}</td><td><b>${esc(place)}</b></td><td>${h.groupWins}V ${h.groupDraws}E</td>
        <td>${esc(phase)}</td><td>+${h.xp} XP</td><td>+${h.coins} ${iconHtml("ouro")}</td></tr>`;
    })
    .join("");
  return `<div class="hist-wrap"><table class="tb"><thead><tr><th>Data</th><th>Colocação</th><th>Grupos</th><th>Fase</th><th>XP</th><th>Moedas</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function brandHtml(): string {
  return `<div class="brand">
    <span class="codename">codinome</span>
    <b>ILHAS DO CÉU</b>
    <span class="tag">protótipo · v${APP_VERSION}</span>
  </div>`;
}

function homeHtml(): string {
  const a = account!;
  const prog = levelProgress(a.xp);
  const hasSaved = !!(savedRun && savedRun.state);
  const confirmOverwrite = confirmPlay
    ? `<div class="overlay"><div class="overlay-card item-modal confirm-modal">
        <h2>Começar um torneio novo?</h2>
        <p>${hasSaved ? "Você tem um torneio salvo. Jogar agora apaga o torneio salvo e começa outro." : "Ainda estou verificando se existe um torneio salvo no servidor. Jogar agora pode apagar esse torneio."}</p>
        <div class="actions">
          <button class="btn primary" data-act="confirm-play">Sobrescrever e jogar</button>
          <button class="btn" data-act="cancel-play">Cancelar</button>
        </div>
      </div></div>`
    : "";
  const draft = profileDraft ?? { nickname: a.nickname, avatar: a.avatar };
  const avatars = avatarChoices().map(
    (av) => `<button type="button" class="avatar-opt ${draft.avatar === av ? "on" : ""}" data-act="pick-profile-avatar" data-v="${av}">${avatarHtml(av)}</button>`,
  ).join("");
  const deckErr = validateDeck(a.deck, a.collection);
  const canContinue = !!savedRun && !!savedRun.state;
  return `<header>
    ${brandHtml()}
    <div class="hstats">
      <span class="pill pill-user">${avatarHtml(a.avatar)} <b>${esc(a.nickname)}</b> · Nv ${a.level}</span>
      <span class="pill" title="MMR: sobe ou cai pela colocação no torneio">⚔ MMR <b>${normalizeMmr(a.mmr)}</b></span>
      <span class="pill pill-coin">${iconHtml("ouro")} <b>${a.coins}</b> moedas</span>
      <span class="pill pill-frag">💎 <b>${totalFragments(a)}</b> fragmentos</span>
    </div>
  </header>
  <div class="home-wrap">
    <section class="panel profile-card">
      <div class="big-avatar">${avatarHtml(a.avatar)}</div>
      <div class="profile-info">
        <h1>${esc(a.nickname)}</h1>
        <div class="uname">@${esc(a.username)}</div>
        <div class="lvl-row"><span class="lvl-badge">Nível ${prog.level}</span><span class="muted">${a.xp} XP</span></div>
        <div class="xpbar"><i style="width:${Math.min(100, (prog.cur / prog.need) * 100)}%"></i></div>
        <div class="muted">${prog.cur} / ${prog.need} XP para o nível ${prog.level + 1}</div>
        <div class="stats-row">
          <div class="stat"><b>${a.wins}</b><span>vitórias (top 4)</span></div>
          <div class="stat"><b>${a.tournaments}</b><span>torneios</span></div>
          <div class="stat"><b>${a.coins}</b><span>moedas</span></div>
        </div>
      </div>
    </section>
    <section class="panel play-panel">
      <button class="btn primary bigbtn" data-act="play" ${deckErr ? "disabled" : ""}>▶ Jogar</button>
      ${canContinue ? `<div class="actions">
        <button class="btn primary bigbtn" data-act="continue-run">▶ Continuar torneio</button>
        <button class="btn" data-act="abandon-run">Abandonar torneio</button>
      </div>
      <p class="muted">${esc(runLabel(savedRun!.state))}</p>` : ""}
      <p class="muted">Torneio com 16 jogadores: Grupos A e B (8 cada) → fase de vidas (3 ${iconHtml("vida")}).</p>
      <div class="home-menu">
        <button class="btn" data-act="open-coll" data-v="loja">${iconHtml("loja")} Loja de boosters</button>
        <button class="btn" data-act="open-coll" data-v="deck">${iconHtml("colecao")} Editar deck (${a.deck.length}/${DECK_SIZE})</button>
      </div>
      ${deckErr ? `<div class="msg err">Deck inválido: ${esc(deckErr)}</div>` : ""}
      ${homeMsg ? `<div class="msg ${homeMsg.startsWith("ok:") ? "ok" : "err"}">${esc(homeMsg.replace(/^(ok|err):/, ""))}</div>` : ""}
    </section>
    <section class="panel">
      <h2>Editar perfil</h2>
      <div class="field"><label for="p-nickname">Apelido</label>
        <input id="p-nickname" maxlength="16" value="${esc(draft.nickname)}">
      </div>
      <div class="field"><label>Avatar</label><div class="avatar-grid">${avatars}</div></div>
      ${profileMsg ? `<div class="msg ${profileMsg.startsWith("ok:") ? "ok" : "err"}">${esc(profileMsg.replace(/^(ok|err):/, ""))}</div>` : ""}
      <div class="actions">
        <button class="btn" data-act="save-profile" ${busy ? "disabled" : ""}>Salvar perfil</button>
        <button class="btn" data-act="logout">Sair</button>
      </div>
    </section>
    <section class="panel">
      <h2>Fragmentos <small>cópias repetidas viram fragmentos</small></h2>
      <p class="muted">Você guarda até ${MAX_DECK_COPIES} cópias de cada carta para o deck. A cópia repetida vira fragmentos da raridade dela. Na loja da coleção você troca fragmentos por cartas.</p>
      <div class="frag-row">${fragmentsHtml(a)}</div>
    </section>
    <section class="panel">
      <h2>Histórico de partidas <small>últimas ${a.history.length} partidas</small></h2>
      ${historyHtml(a.history)}
    </section>
    <section class="panel">
      ${rulesHtml()}
    </section>
  </div>${confirmOverwrite}`;
}

function enterAccount(acc: Account, pin: string): void {
  account = acc;
  sessionPin = pin;
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ username: acc.username, pin }));
  } catch {
    // sem localStorage: a sessão só dura esta página
  }
  form = { username: "", nickname: "", pin: "", avatar: AVATARS[0] };
  authMsg = "";
  profileMsg = "";
  profileDraft = null;
  homeMsg = "";
  collMsg = "";
  boosterReveal = null;
  deckDraft = null;
  confirmPlay = false;
  savedRun = readCachedRun(acc.username);
  runLoadDone = false;
  runSynced = false;
  screen = "home";
  render();
  void loadSavedRun();
}

async function submitAuth(): Promise<void> {
  if (busy) return;
  const username = form.username.trim();
  const pin = form.pin.trim();
  if (authMode === "criar") {
    const nickname = form.nickname.trim();
    const err = validateUsername(username) ?? validateNickname(nickname) ?? validatePin(pin);
    if (err) {
      authMsg = err;
      render();
      return;
    }
    busy = true;
    authMsg = "";
    render();
    const res = await api("/api/account", { username, nickname, avatar: form.avatar, pin });
    busy = false;
    if (!res.ok) {
      authMsg = String(res.data.error ?? "Não deu para criar a conta.");
      render();
      return;
    }
    enterAccount(res.data as unknown as Account, pin);
  } else {
    if (!username || !pin) {
      authMsg = "Digite o usuário e o PIN.";
      render();
      return;
    }
    busy = true;
    authMsg = "";
    render();
    const res = await api("/api/login", { username, pin });
    busy = false;
    if (!res.ok) {
      authMsg = String(res.data.error ?? "Usuário ou PIN errado.");
      render();
      return;
    }
    enterAccount(res.data as unknown as Account, pin);
  }
}

async function saveProfile(): Promise<void> {
  if (!account || busy) return;
  const draft = profileDraft ?? { nickname: account.nickname, avatar: account.avatar };
  const err = validateNickname(draft.nickname);
  if (err) {
    profileMsg = "err:" + err;
    render();
    return;
  }
  busy = true;
  render();
  const res = await api("/api/account/profile", {
    username: account.username,
    pin: sessionPin,
    nickname: draft.nickname.trim(),
    avatar: draft.avatar,
  });
  busy = false;
  if (!res.ok) {
    profileMsg = "err:" + String(res.data.error ?? "Não deu para salvar.");
    render();
    return;
  }
  account = res.data as unknown as Account;
  profileDraft = null;
  profileMsg = "ok:Perfil salvo.";
  render();
}

function logout(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignora
  }
  account = null;
  sessionPin = "";
  tour = null;
  savedRun = null;
  runLoadDone = false;
  runSynced = false;
  runToken++;
  runSave = "idle";
  savePending = false;
  fighting = false;
  battle = null;
  boosterReveal = null;
  deckDraft = null;
  homeMsg = "";
  collMsg = "";
  screen = "auth";
  authMode = "entrar";
  authMsg = "";
  profileMsg = "";
  render();
}

function play(): void {
  if (!account) return;
  const err = validateDeck(account.deck, account.collection);
  if (err) {
    homeMsg = "err:" + err;
    screen = "home";
    render();
    return;
  }
  // Pede confirmação com torneio salvo em cache OU enquanto o load do servidor
  // ainda não terminou (pode existir save no servidor).
  if (playNeedsConfirm(!!(savedRun && savedRun.state)) || !runLoadDone) {
    confirmPlay = true;
    screen = "home";
    render();
    return;
  }
  startNewRun();
}

function startNewRun(): void {
  if (!account) return;
  confirmPlay = false;
  stopTimer();
  if (loadTimer !== null) {
    clearTimeout(loadTimer);
    loadTimer = null;
  }
  runToken++;
  savePending = false;
  savedRun = null;
  runLoadDone = true;
  runSynced = false;
  // Limpa o cache local na hora: um reload não mostra "Continuar" antigo.
  cacheSavedRun(account.username, null);
  // Novo torneio apaga o torneio salvo anterior. A limpeza entra na fila de
  // saves para nunca chegar depois do primeiro save do torneio novo.
  const clearUser = account.username;
  const clearPin = sessionPin;
  saveChain = saveChain
    .then(() => api("/api/tournament/save", { username: clearUser, pin: clearPin, state: null }))
    .then(() => undefined)
    .catch(() => undefined);
  homeMsg = "";
  tour = new Tournament(
    (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0,
    {
      nickname: account.nickname,
      avatar: account.avatar,
      level: account.level,
    },
    account.deck,
  );
  match = tour.match;
  diary = [];
  battle = null;
  sel = null;
  gameMsg = "";
  drag = null;
  xpGained = 0;
  coinsGained = 0;
  levelUp = null;
  saveState = "idle";
  runSave = "idle";
  fighting = false;
  ghostLoading = false;
  screen = "game";
  if (tour.veilDraftPending()) {
    // Torneio novo: inicia a rodada 1 e persiste o estado pendente antes do
    // draft 1-de-3 de Veils (determinístico pelo seed). F5 não perde o torneio.
    tour.startNextRound();
    match = tour.match;
    view = "veil";
    render();
    void persistRun();
    return;
  }
  view = "tload";
  loadStage = "loading";
  render();
  loadTimer = window.setTimeout(() => {
    loadTimer = null;
    loadStage = "ready";
    if (screen === "game" && view === "tload") render();
  }, 1700);
}

// Escolha do Veil no draft: fixa o Veil e entra em recrutar. A rodada 1 já
// foi iniciada ao abrir o draft; não chama startNextRound() de novo.
function chooseVeil(id: string): void {
  if (!tour || screen !== "game" || view !== "veil") return;
  if (!tour.chooseVeil(id)) return;
  stopTimer();
  if (loadTimer !== null) {
    clearTimeout(loadTimer);
    loadTimer = null;
  }
  match = tour.match;
  diary = [];
  battle = null;
  sel = null;
  gameMsg = "";
  view = "tload";
  loadStage = "loading";
  render();
  void persistRun();
  loadTimer = window.setTimeout(() => {
    loadTimer = null;
    loadStage = "ready";
    if (screen === "game" && view === "tload") render();
  }, 1700);
}

function enterTournament(): void {
  if (!tour || view !== "tload" || loadStage !== "ready") return;
  // A rodada 1 já foi iniciada no draft; guarda só evita iniciar duas vezes.
  if (tour.groupRound === 0 && tour.livesRound === 0) tour.startNextRound();
  view = "recruit";
  render();
  void persistRun();
  void loadGhost();
}

// ---------- torneio em andamento: salvar e continuar ----------

function runLabel(state: SavedTournamentState): string {
  const round = state?.match?.round ?? 1;
  const phase = state?.phase === "vidas" ? "Fase de vidas" : "Fase de grupos";
  return `Torneio salvo: ${phase} · rodada ${round}.`;
}

async function loadSavedRun(): Promise<void> {
  if (!account) return;
  const acc = account;
  const res = await api("/api/tournament/load", { username: acc.username, pin: sessionPin });
  if (account !== acc) return;
  if (!res.ok) {
    // Falha de rede/servidor: mantém o cache e o save local sem apagar nada.
    console.error(
      `[torneio] não foi possível carregar o save (status ${res.status}): ${String(res.data.error ?? "sem resposta do servidor")}`,
    );
    return;
  }
  const run = res.data.run as { v?: string; at?: number; state?: SavedTournamentState } | null;
  if (run && run.state && run.v && run.v !== APP_VERSION) {
    console.warn(`[torneio] save da versão ${run.v} será migrado para ${APP_VERSION}`);
  }
  // Aceita save de qualquer versão: restoreTournamentState migra campos ausentes.
  savedRun = run && run.state ? { v: run.v ?? "?", at: run.at ?? 0, state: run.state } : null;
  cacheSavedRun(acc.username, savedRun);
  runLoadDone = true;
  runSynced = true;
  if (screen === "home") render();
}

function clearSavedRun(): void {
  savedRun = null;
  runSynced = false;
  if (!account) return;
  const acc = account;
  const pin = sessionPin;
  cacheSavedRun(acc.username, null);
  void api("/api/tournament/save", { username: acc.username, pin, state: null });
}

// Indicador curto de save e trava dos botões Lutar/Continuar.
function savePillText(): string {
  if (runSave === "saving") return "💾 salvando…";
  if (runSave === "error") return "⚠️ não salvou — tente de novo";
  if (runSave === "saved") return "💾 salvo";
  return "";
}

function updateSavePill(): void {
  const pill = document.getElementById("save-pill");
  if (pill) pill.textContent = savePillText();
  const btn = document.getElementById("fight-btn") as HTMLButtonElement | null;
  if (btn) btn.disabled = fighting || ghostLoading || runSave === "saving";
  const cont = document.getElementById("continue-btn") as HTMLButtonElement | null;
  if (cont) cont.disabled = runSave === "saving";
}

// Salva o torneio atual no servidor agora (sem atraso). Em fila: se já houver
// um save em andamento, salva o estado mais recente logo depois dele.
function persistRun(): Promise<void> {
  if (!account || !tour || tour.finished) return Promise.resolve();
  const token = runToken;
  savePending = true;
  runSave = "saving";
  updateSavePill();
  saveChain = saveChain
    .then(async () => {
      if (!savePending) return;
      savePending = false;
      if (token !== runToken || !account || !tour || tour.finished) return;
      const state = saveTournamentState(tour);
      const res = await api("/api/tournament/save", {
        username: account.username,
        pin: sessionPin,
        v: APP_VERSION,
        state,
      });
      if (token !== runToken) return;
      if (res.ok) {
        savedRun = { v: APP_VERSION, at: Date.now(), state };
        cacheSavedRun(account.username, savedRun);
        runSynced = true;
        runSave = savePending ? "saving" : "saved";
      } else {
        savedRun = null;
        runSave = "error";
      }
      updateSavePill();
    })
    .catch(() => {
      if (token === runToken) {
        runSave = "error";
        updateSavePill();
      }
    });
  return saveChain;
}

// Renderiza e já dispara o save (para toda mudança de estado do torneio).
function commit(): void {
  render();
  void persistRun();
}

// Compra da loja: com mão cheia sem fusão, avisa e não gasta ouro.
function tryBuy(i: number): void {
  if (match.buy(i)) {
    gameMsg = match.lastMergeBlockedReason;
    sel = null;
    commit();
    return;
  }
  gameMsg = match.buyBlockerReason(i) ?? "";
  render();
}

// Volta para o início a partir do recrutar: salva o torneio antes de sair.
async function backToHome(): Promise<void> {
  if (!account || busy) return;
  const t = tour;
  const token = runToken;
  if (t && !t.finished) {
    busy = true;
    await persistRun();
    busy = false;
    if (runToken !== token) return;
  }
  stopTimer();
  battle = null;
  ghostLoading = false;
  tour = null;
  homeMsg = runSave === "error" || !savedRun
    ? "err:Não deu para salvar o torneio. Tente de novo."
    : "ok:Torneio salvo. Use Continuar torneio para voltar.";
  screen = "home";
  render();
}

// Abandona o torneio atual e apaga o torneio salvo no servidor e na tela.
function abandonRun(): void {
  if (!window.confirm("Abandonar o torneio? O torneio salvo será apagado.")) return;
  runToken++;
  savePending = false;
  runSave = "idle";
  fighting = false;
  stopTimer();
  battle = null;
  ghostLoading = false;
  tour = null;
  clearSavedRun();
  homeMsg = "ok:Torneio abandonado.";
  screen = "home";
  render();
}

async function continueTournament(): Promise<void> {
  if (!account) return;
  const acc = account;
  // Save só em cache: confirma com o servidor antes de continuar e nunca
  // regrava o cache antigo por cima do servidor sem confirmação.
  if (savedRun && !runSynced) {
    const res = await api("/api/tournament/load", { username: acc.username, pin: sessionPin });
    if (account !== acc) return;
    if (res.ok) {
      const serverRun = res.data.run as { v?: string; at?: number; state?: SavedTournamentState } | null;
      if (serverRun && serverRun.state) {
        savedRun = { v: serverRun.v ?? "?", at: serverRun.at ?? 0, state: serverRun.state };
        cacheSavedRun(acc.username, savedRun);
        runSynced = true;
      } else {
        // Servidor sem save: usa o cache só nesta sessão; não sobrescreve o servidor.
        runSynced = false;
      }
      runLoadDone = true;
    } else {
      // Rede falhou: continua com o cache local, sem gravar por cima do servidor.
      console.error(`[torneio] não foi possível confirmar o save (status ${res.status}); usando cache local sem sobrescrever`);
    }
    if (screen === "home") render();
  }
  const run = savedRun && savedRun.state ? savedRun : null;
  const t = run ? restoreTournamentState(run.state) : null;
  if (!t || t.finished) {
    // Não apaga o save: o jogador pode tentar de novo ou pedir ajuda com o log.
    console.error("[torneio] não foi possível continuar o save; motivo acima", run?.v ?? "sem save");
    homeMsg = "err:O torneio salvo não pôde ser continuado. O save foi mantido.";
    render();
    return;
  }
  stopTimer();
  if (loadTimer !== null) {
    clearTimeout(loadTimer);
    loadTimer = null;
  }
  homeMsg = "";
  tour = t;
  match = t.match;
  diary = t.resolved ? [...t.resolved.notes].reverse().slice(0, 16) : [];
  battle = null;
  sel = null;
  gameMsg = "";
  drag = null;
  xpGained = 0;
  coinsGained = 0;
  levelUp = null;
  saveState = "idle";
  runSave = "idle";
  savePending = false;
  fighting = false;
  ghostLoading = false;
  // Rodada já resolvida: cai na tela de resultado gravada, nunca na preparação dela.
  // Draft de Veils pendente (save novo sem escolha) volta para o draft.
  view = t.resolved ? "result" : t.veilDraftPending() ? "veil" : "recruit";
  screen = "game";
  render();
  // Só regrava no servidor se o estado veio confirmado do servidor.
  if (runSynced) void persistRun();
  // Ghost só no recrutamento: draft e resultado não buscam adversário.
  if (view === "recruit") void loadGhost();
}

// Busca o time salvo de outro jogador para a rodada atual. Se não existir,
// o adversário robô continua. O botão de lutar fica travado até a resposta.
async function loadGhost(): Promise<void> {
  if (!account || !tour) return;
  const t = tour;
  // Ghost da rodada já salvo no save: reutiliza direto, sem chamar o servidor.
  if (t.humanGhost()) {
    ghostLoading = false;
    if (screen === "game" && view === "recruit") render();
    return;
  }
  ghostLoading = true;
  render();
  const res = await api("/api/teams/opponent", {
    username: account.username,
    pin: sessionPin,
    round: t.match.round,
    classes: t.match.rules.classes,
    races: t.match.rules.races,
    neutralId: t.match.rules.neutralId,
    lastOpponent: t.lastOpponentId,
  });
  if (tour !== t) return;
  const applied = res.ok && res.data.team ? t.applyGhost(res.data.team as unknown as GhostTeam) : false;
  ghostLoading = false;
  // Guarda o ghost aplicado no save para o reload não trocar de adversário.
  if (applied) void persistRun();
  if (screen === "game" && view === "recruit") render();
}

// Salva o time atual no servidor para outros jogadores enfrentarem depois.
async function submitTeam(): Promise<void> {
  if (!account || !tour) return;
  const team = tour.match.human.field;
  if (!team || team.length === 0) return;
  await api("/api/teams/submit", {
    username: account.username,
    pin: sessionPin,
    round: tour.match.round,
    team,
    veilId: tour.human.veilId,
  });
}

async function saveResult(): Promise<boolean> {
  if (!account || !tour) return false;
  const t = tour;
  const acc = account;
  const gained = t.humanXp();
  const coins = t.humanCoins();
  xpGained = gained;
  coinsGained = coins;
  saveState = "saving";
  if (screen === "game" && view === "end") render();
  const before = acc.level;
  // Mesmo tournamentId em todo retry: o servidor não aplica XP, moedas ou MMR duas vezes.
  const res = await api("/api/account/result", {
    username: acc.username,
    pin: sessionPin,
    tournamentId: `t${t.seed}`,
    summary: t.humanSummary(),
    placement: t.placement,
  });
  const saved = res.data.account as unknown as Account | undefined;
  if (res.ok && saved && saved.username) {
    account = saved;
    levelUp = account.level > before ? account.level : null;
    saveState = "saved";
  } else {
    saveState = "error";
  }
  if (screen === "game" && view === "end") render();
  return saveState === "saved";
}

// Envia o resultado final. O save só é apagado quando o servidor confirma (200 OK).
function submitFinalResult(): void {
  if (saveState === "saving") return;
  saveState = "saving";
  if (screen === "game" && view === "end") render();
  void saveResult().then((ok) => {
    if (ok) clearSavedRun();
    if (screen === "game" && view === "end") render();
  });
}

// ---------- jogo: cabeçalho e torneio ----------

function headerHtml(): string {
  const t = tour!;
  const h = t.human;
  const acc = account;
  let phasePill: string;
  if (t.phase === "grupos") {
    phasePill = `<span class="pill">Grupo ${h.group} · R${t.groupRound}/${GROUP_ROUNDS}</span><span class="pill pill-pts">🏅 <b>${h.points}</b> pts</span>`;
  } else if (t.phase === "vidas") {
    phasePill = `<span class="pill">Fase de vidas · R${t.livesRound}</span><span class="pill pill-heart">${iconHtml("vida")} <b>${h.lives}</b> vidas</span>`;
  } else {
    phasePill = `<span class="pill">Torneio encerrado</span>`;
  }
  return `<header>
    ${brandHtml()}
    <div class="hstats">
      ${acc ? `<span class="pill pill-user">${avatarHtml(acc.avatar)} <b>${esc(acc.nickname)}</b> · Nv ${acc.level}</span>` : ""}
      ${acc ? `<span class="pill" title="MMR: sobe ou cai pela colocação no torneio">⚔ MMR <b>${normalizeMmr(acc.mmr)}</b></span>` : ""}
      ${phasePill}
      <span class="pill">Rodada <b>${match.round}</b></span>
      <span class="pill">Loja Nv <b>${match.shopLevel()}</b></span>
      <span class="pill pill-gold">${iconHtml("ouro")} <b>${match.gold}</b></span>
    </div>
  </header>${veilHudHtml()}`;
}

// HUD do Veil: estático (sem sticky), retrato 44-48px e o placar da fase
// (pontos nos grupos, vidas na fase de vidas). Sem repetir o ouro.
function veilHudHtml(): string {
  const t = tour;
  const veil = t ? veilById(t.human.veilId) : null;
  if (!t || !veil) return "";
  const stat =
    t.phase === "grupos"
      ? `🏅 <b>${t.human.points}</b> pts`
      : t.phase === "vidas"
        ? `${iconHtml("vida")} <b>${t.human.lives}</b> vidas`
        : "";
  return `<div class="veil-hud">
    <span class="veil-portrait">${avatarHtml(veil.avatar)}</span>
    <div class="veil-info">
      <span class="veil-name">Veil · <b>${esc(veil.name)}</b></span>
      ${stat ? `<span class="veil-stat">${stat}</span>` : ""}
    </div>
  </div>`;
}

function veilDraftHtml(): string {
  const t = tour;
  if (!t) return "";
  const groupNames = new Map<string, string>([
    ...CLASSES.map((c) => [c.id, c.name] as [string, string]),
    ...DRAFT_RACES.map((r) => [r.id, r.name] as [string, string]),
  ]);
  const cards = t.veilDraft
    .map((id) => {
      const veil = VEIL_BY_ID[id];
      if (!veil) return "";
      const groups = veil.groups
        .map((g) => `<span class="veil-group">${esc(groupNames.get(g) ?? g)}</span>`)
        .join("");
      return `<button type="button" class="veil-card" data-act="pick-veil" data-v="${esc(veil.id)}">
        ${avatarHtml(veil.avatar)}
        <b class="veil-card-name">${esc(veil.name)}</b>
        <span class="veil-card-groups">${groups}</span>
      </button>`;
    })
    .join("");
  return `<header>${brandHtml()}<div class="hstats"><span class="pill">${iconHtml("luta")} Draft de Veils</span></div></header>
  <div class="overlay"><div class="overlay-card veil-draft">
    <h1>Escolha seu Veil</h1>
    <p class="muted">Você leva 1 Veil para este torneio. A oferta é fixa pelo torneio e não muda ao recarregar a página.</p>
    <div class="veil-draft-row">${cards}</div>
  </div></div>`;
}

function opponentBarHtml(): string {
  const t = tour!;
  const h = t.human;
  const opp = t.humanOpponent();
  const ghost = t.humanGhost();
  const phaseTxt =
    t.phase === "grupos"
      ? `Grupo ${h.group} · Rodada ${t.groupRound} de ${GROUP_ROUNDS}`
      : `Fase de vidas · Rodada ${t.livesRound}`;
  const myTxt =
    t.phase === "grupos"
      ? `${h.points} pts · ${h.wins}V ${h.draws}E ${h.losses}D`
      : `${h.lives} ${iconHtml("vida")} de ${LIVES}`;
  const oppTxt = opp
    ? t.phase === "grupos"
      ? `${opp.points} pts`
      : `${opp.lives} ${iconHtml("vida")}`
    : "";
  return `<div class="opp-bar">
    <span class="pill">${phaseTxt}</span>
    <span class="pill pill-me">${avatarHtml(account?.avatar ?? "🙂")} <b>${esc(h.name)}</b> · ${myTxt}</span>
    ${ghostLoading ? `<span class="pill pill-foe">🌐 Buscando adversário…</span>` : ghost ? `<span class="pill pill-foe">vs ${avatarHtml(ghost.avatar)} <b>${esc(ghost.nickname)}</b> · 🌐 time de jogador</span>` : opp ? `<span class="pill pill-foe">vs ${avatarHtml(opp.avatar)} <b>${esc(opp.name)}</b>${oppTxt ? ` · ${oppTxt}` : ""}</span>` : `<span class="pill">Você descansa nesta rodada</span>`}
  </div>`;
}

function tournamentHtml(): string {
  const t = tour;
  if (!t) return "";
  if (t.phase === "grupos") {
    const table = (g: "A" | "B") => {
      const rank = t.standing(g);
      const rows = rank
        .map(
          (e, i) => `<tr class="${e.human ? "me" : ""} ${i < QUALIFY_PER_GROUP ? "qual" : ""}">
            <td>${i + 1}</td><td class="tn">${avatarHtml(e.avatar)} ${esc(e.name)}</td><td>${e.wins}</td><td>${e.draws}</td><td>${e.losses}</td><td><b>${e.points}</b></td></tr>`,
        )
        .join("");
      return `<div class="grp"><h3 class="syn-sub">Grupo ${g} <small>top ${QUALIFY_PER_GROUP} passam</small></h3>
        <table class="tb"><thead><tr><th>#</th><th>Participante</th><th>V</th><th>E</th><th>D</th><th>Pts</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    };
    return `<section class="panel">
      <h2>Torneio <small>vitória 3 pts · empate 1 pt · derrota 0</small></h2>
      ${table("A")}${table("B")}
    </section>`;
  }
  if (t.phase === "vidas") {
    const alive = t.livesStanding();
    const rows = alive
      .map(
        (e, i) => `<tr class="${e.human ? "me" : ""}">
          <td>${i + 1}</td><td class="tn">${avatarHtml(e.avatar)} ${esc(e.name)}</td><td>${Array.from({ length: e.lives }, () => iconHtml("vida")).join("")}</td></tr>`,
      )
      .join("");
    const out = t.entrants
      .filter((e) => !e.alive && e.placement >= 2 && e.placement <= QUALIFY_PER_GROUP * 2)
      .sort((a, b) => b.placement - a.placement);
    const outRows = out
      .map((e) => `<tr class="out"><td>#${e.placement}</td><td class="tn">${avatarHtml(e.avatar)} ${esc(e.name)}</td></tr>`)
      .join("");
    return `<section class="panel">
      <h2>Fase de vidas <small>${LIVES} vidas cada · quem perde perde 1 vida</small></h2>
      <table class="tb"><thead><tr><th>#</th><th>Participante</th><th>Vidas</th></tr></thead><tbody>${rows}</tbody></table>
      ${outRows ? `<h3 class="syn-sub">Eliminados</h3><table class="tb"><tbody>${outRows}</tbody></table>` : ""}
    </section>`;
  }
  return "";
}

// ---------- recrutar ----------

function shopCardHtml(i: number): string {
  const id = match.shop[i];
  const frozen = !!match.frozen[i];
  const freezeBtn = `<button class="btn tiny" data-act="freeze" data-i="${i}">${frozen ? "🔥 Descongelar" : `${iconHtml("congelar")} Congelar`}</button>`;
  if (!id) {
    return `<div class="card empty${frozen ? " frozen" : ""}">
      <span class="empty-txt">${frozen ? "vendido · congelado" : "vendido"}</span>
      ${freezeBtn}
    </div>`;
  }
  const def = UNIT_BY_ID[id];
  const canAfford = match.gold >= SHOP_CARD_COST;
  return `<div class="card draggable rar-${def.rarity}${frozen ? " frozen" : ""}" draggable="true" data-drag="shop" data-i="${i}">
    ${artHtml(id, def.icon, def.art)}
    <div class="cname">${def.name}${frozen ? ` ${iconHtml("congelar")}` : ""}</div>
    <div class="meta"><span class="lvl">Nv ${def.cost}</span>${rarityChip(def)}${classChip(def.cls)}${raceChip(def.race)}</div>
    <div class="cstats"><span class="atk">⚔ ${def.atk}</span><span class="hp">❤ ${def.hp}</span></div>
    ${keywordsHtml(def.keywords)}
    ${abilityHtml(def)}
    ${abilityDescHtml(def)}
    <button class="btn buy" data-act="buy" data-i="${i}" ${canAfford ? "" : "disabled"}>Comprar ${iconHtml("ouro")}${SHOP_CARD_COST}</button>
    ${freezeBtn}
  </div>`;
}

function fieldHtml(): string {
  const cards: string[] = [];
  const field = match.human.field;
  for (let i = 0; i < FIELD_SIZE; i++) {
    const inst = field[i];
    const selCls = sel?.kind === "field" && sel.index === i ? " selected" : "";
    if (!inst) {
      cards.push(`<div class="card empty slot${selCls}" data-act="slot" data-drop="field" data-i="${i}">
        <span class="pos">${i + 1}</span><span class="empty-txt">vazio</span>
      </div>`);
      continue;
    }
    const def = UNIT_BY_ID[inst.unitId];
    const f = makeFighter(inst);
    const sb = synergyBonusFor(field, inst);
    const ownItems = inst.items ?? [];
    const itemsHtml = ownItems.length
      ? `<div class="item-chips">${ownItems
          .map((id, k) => {
            const it = ITEM_BY_ID[id];
            return `<button type="button" class="btn tiny item-chip-btn" draggable="false" data-act="unequip-item" data-i="${i}" data-k="${k}" title="Desequipar ${esc(it.name)} e devolver para a bandeja" ${fighting ? "disabled" : ""}>${it.icon}<span class="item-x">×</span></button>`;
          })
          .join("")}</div>`
      : "";
    cards.push(`<div class="card onfield draggable rar-${def.rarity}${selCls}" draggable="true" data-drag="field" data-drop="field" data-i="${i}" data-act="pick-field">
      <span class="pos">${i + 1}</span>
      ${artHtml(inst.unitId, def.icon, def.art)}
      <div class="cname">${def.name}${inst.stars > 1 ? ` <span class="stars">${"★".repeat(inst.stars)}</span>` : ""}</div>
      <div class="meta"><span class="lvl">Nv ${def.cost}</span>${rarityChip(def)}${classChip(f.cls)}${raceChip(f.race)}</div>
      <div class="cstats"><span class="atk">⚔ ${f.atk + sb.atk}${sb.atk ? `<span class="delta"> (+${sb.atk})</span>` : ""}</span><span class="hp">❤ ${f.hp + sb.hp}${sb.hp ? `<span class="delta"> (+${sb.hp})</span>` : ""}</span></div>
      ${keywordsHtml(f.keywords)}
      ${abilityHtml(def)}
      ${abilityDescHtml(def)}
      ${itemsHtml}
      <div class="move-btns">
        <button class="btn tiny" data-act="field-left" data-i="${i}" ${i === 0 ? "disabled" : ""} title="Mover para a esquerda">◀</button>
        <button class="btn tiny" data-act="field-right" data-i="${i}" ${i >= field.length - 1 ? "disabled" : ""} title="Mover para a direita">▶</button>
      </div>
      <button class="btn tiny" data-act="sell-field" data-i="${i}">Vender ${iconHtml("ouro")}${sellGoldFor(inst.stars)}</button>
    </div>`);
  }
  return cards.join("");
}

function handCardHtml(inst: UnitInst, i: number): string {
  if (inst.unitId === PORTAL_ID) {
    return `<div class="card onhand portal-card">
      <div class="art no-art"><span class="emoji">${iconHtml("portal")}</span></div>
      <div class="cname">Portal</div>
      <div class="meta"><span class="lvl">Especial</span></div>
      <div class="item-desc">Use para escolher 1 entre 3 cartas elegíveis da partida.</div>
      <button class="btn tiny" data-act="use-portal" data-i="${i}">Usar Portal</button>
      <button class="btn tiny" data-act="discard-portal" data-i="${i}" ${fighting ? "disabled" : ""} title="Descarta o Portal e soma 1 de ouro nesta rodada">Descartar por 1 de ouro</button>
    </div>`;
  }
  const def = UNIT_BY_ID[inst.unitId];
  const f = makeFighter(inst);
  const selCls = sel?.kind === "hand" && sel.index === i ? " selected" : "";
  const handSyn = synergyBonusFor([...match.human.field, inst], inst);
  return `<div class="card onhand draggable rar-${def.rarity}${selCls}" draggable="true" data-drag="hand" data-i="${i}" data-act="pick-hand">
    ${artHtml(inst.unitId, def.icon, def.art)}
    <div class="cname">${def.name}${inst.stars > 1 ? ` <span class="stars">${"★".repeat(inst.stars)}</span>` : ""}</div>
    <div class="meta"><span class="lvl">Nv ${def.cost}</span>${rarityChip(def)}${classChip(f.cls)}${raceChip(f.race)}</div>
    <div class="cstats"><span class="atk">⚔ ${f.atk}${handSyn.atk ? `<span class="delta"> (+${handSyn.atk})</span>` : ""}</span><span class="hp">❤ ${f.hp}${handSyn.hp ? `<span class="delta"> (+${handSyn.hp})</span>` : ""}</span></div>
    ${keywordsHtml(f.keywords)}
    ${abilityHtml(def)}
    ${abilityDescHtml(def)}
    ${f.items.length ? `<div class="item-chips">${itemChips(f.items)}</div>` : ""}
    <button class="btn tiny" data-act="sell-hand" data-i="${i}">Vender ${iconHtml("ouro")}${sellGoldFor(inst.stars)}</button>
  </div>`;
}

function handHtml(): string {
  const cards: string[] = [];
  for (let i = 0; i < HAND_SIZE; i++) {
    const inst = match.hand[i];
    if (inst) cards.push(handCardHtml(inst, i));
    else cards.push(`<div class="card empty"><span class="empty-txt">mão vazia</span></div>`);
  }
  return cards.join("");
}

// Bandeja de itens: barra fixa no topo da preparação, visível sem rolar.
function itemsTrayHtml(): string {
  if (match.items.length === 0) {
    return `<section class="panel items-tray empty-tray">
      <span class="tray-title">Itens</span>
      <span class="muted">Sem itens. Funda 3 cópias ★★★ e ganhe uma Máscara (Sombra) ou um Bônus.</span>
    </section>`;
  }
  const chips = match.items
    .map((id, i) => {
      const it = ITEM_BY_ID[id];
      const selCls = sel?.kind === "item" && sel.index === i ? " selected" : "";
      return `<button type="button" class="btn tray-item draggable${selCls}" draggable="true" data-drag="item" data-i="${i}" data-act="pick-item">
        <span class="item-icon">${it.icon}</span>${esc(it.name)}
      </button>`;
    })
    .join("");
  return `<section class="panel items-tray">
    <span class="tray-title">Itens (${match.items.length}) — toque para ver e equipar</span>
    <div class="tray-items">${chips}</div>
  </section>`;
}

// Modal de item: texto claro sobre fundo escuro, botões grandes (toque 32px+).
function itemModalHtml(): string {
  const i = itemOpenIdx;
  if (i === null) return "";
  const id = match.items[i];
  const it = id ? ITEM_BY_ID[id] : null;
  if (!it) return "";
  const options = match.human.field
    .map((inst, fi) => {
      const def = UNIT_BY_ID[inst.unitId];
      const blocked = match.equipBlockerReason(i, fi);
      const meta = `${def.name}${(inst.items ?? []).length ? ` · ${itemChips(inst.items ?? [])}` : ""}`;
      return `<div class="modal-equip-option">
        <button type="button" class="btn modal-equip-btn" data-act="equip-modal-item" data-i="${fi}" ${blocked ? "disabled" : ""}>
          Equipar em ${esc(def.name)} <span class="muted">${blocked ? "Indisponível" : meta}</span>
        </button>
        ${blocked ? `<div class="msg err item-block-reason" role="alert">${esc(blocked)}</div>` : ""}
      </div>`;
    })
    .join("");
  return `<div class="overlay"><div class="overlay-card item-modal">
    <h2><span class="item-icon">${it.icon}</span> ${esc(it.name)}</h2>
    <p class="item-modal-desc">${esc(it.desc)}</p>
    <p class="item-modal-hint">Escolha a unidade do campo. Também dá para arrastar o item direto para a carta.</p>
    ${itemMsg ? `<div class="msg err item-modal-msg">${esc(itemMsg)}</div>` : ""}
    ${match.human.field.length ? `<div class="modal-equip-list">${options}</div>` : `<p class="muted">Coloque uma unidade no campo para equipar este item.</p>`}
    <div class="actions"><button class="btn" data-act="close-item-modal">Fechar</button></div>
  </div></div>`;
}

// Lembrete ao clicar Lutar com item sem equipar.
function fightReminderHtml(): string {
  const n = match.items.length;
  const names = match.items.map((id) => ITEM_BY_ID[id]?.name ?? id).join(", ");
  const plan = match.autoEquipPlan();
  const planHtml = plan.length
    ? `<ul class="item-plan">${plan
        .map((step) => {
          const it = ITEM_BY_ID[step.itemId];
          const inst = match.human.field[step.fieldIdx];
          const def = inst ? UNIT_BY_ID[inst.unitId] : null;
          return `<li>${it?.icon ?? ""} <b>${esc(it?.name ?? step.itemId)}</b> → ${esc(def?.name ?? "unidade")} (espaço ${step.fieldIdx + 1})</li>`;
        })
        .join("")}</ul>`
    : `<p class="muted">Nenhum item tem unidade compatível agora; eles continuarão na bandeja.</p>`;
  const left = n - plan.length;
  return `<div class="overlay"><div class="overlay-card item-modal confirm-modal">
    <h2>Você tem ${n} ${n === 1 ? "item" : "itens"} sem equipar</h2>
    <p>Itens na bandeja: <b>${esc(names)}</b>. Itens não equipados não ajudam no combate.</p>
    <p><b>Equipar agora vai equipar:</b></p>
    ${planHtml}
    ${left > 0 ? `<p class="muted">${left} ${left === 1 ? "item ficará" : "itens ficarão"} na bandeja (sem unidade compatível ou sem espaço).</p>` : ""}
    <div class="actions">
      <button class="btn primary" data-act="reminder-equip">Equipar agora${plan.length ? ` (${plan.length})` : ""}</button>
      <button class="btn" data-act="reminder-fight">Lutar mesmo assim</button>
      <button class="btn" data-act="reminder-cancel">Voltar</button>
    </div>
  </div></div>`;
}

function synergyHtml(): string {
  const syn = synergyPanelFor(match.human.field, match.rules);
  const row = (s: SynergyInfo) => {
    const tiers = s.tiers
      .map((t, k) => `<div class="syn-tier ${s.tier >= k ? "on" : ""}"><b>${t.need}</b> — ${t.text}</div>`)
      .join("");
    const goal = s.tier >= 0 ? s.tiers[1].need : s.tiers[0].need;
    return `<div class="syn ${s.tier >= 0 ? "on" : ""}">
      <div class="syn-head"><span class="cls cls-${s.id}" title="${s.kind === "classe" ? "Classe" : "Raça"} ${s.name}">${s.icon} ${s.name}</span><span class="syn-count">${s.count}/${goal}</span></div>
      ${tiers}
    </div>`;
  };
  const classes = syn.filter((s) => s.kind === "classe").map(row).join("");
  const races = syn.filter((s) => s.kind === "raca").map(row).join("");
  return `<section class="panel">
    <h2>Sinergias <small>unidades no campo</small></h2>
    <h3 class="syn-sub">Classes</h3>
    <div class="syn-list">${classes}</div>
    <h3 class="syn-sub">Raças</h3>
    <div class="syn-list">${races}</div>
  </section>`;
}

function helperHtml(): string {
  const artNames = UNITS.map((u) => u.name).join(", ");
  const kws = [
    ...(Object.keys(KEYWORD_TEXT) as Keyword[])
      .map((k) => `<li><b>${KEYWORD_NAME[k]}</b> — ${KEYWORD_TEXT[k].split("—")[1].trim()}</li>`),
    ...Object.values(ABILITY_TEXT).map((t) => {
      const [name, ...rest] = t.split("—");
      return `<li><b>${name.trim()}</b> — ${rest.join("—").trim()}</li>`;
    }),
  ].join("");
  const r = match.rules;
  const ruleCls = CLASSES.filter((c) => r.classes.includes(c.id))
    .map((c) => `<span class="cls cls-${c.id}">${c.icon} ${c.name}</span>`)
    .join("");
  const ruleRaces = DRAFT_RACES.filter((x) => r.races.includes(x.id))
    .map((x) => `<span class="cls cls-${x.id}">${x.icon} ${x.name}</span>`)
    .join("");
  const ndef = UNIT_BY_ID[r.neutralId];
  const rulesPanel = `<section class="panel">
    <h2>Regras da partida <small>3 classes · 3 raças · 1 neutra</small></h2>
    <div class="chips-line">${ruleCls}</div>
    <div class="chips-line">${ruleRaces}</div>
    <div class="chips-line"><span class="cls cls-neutro">${ndef.icon} ${ndef.name}</span></div>
    <p class="muted">A loja vende cartas do seu deck que obedecem a estas regras. A partir do nível da carta, heróis neutros também aparecem na loja.</p>
  </section>`;
  const heroRows = HEROES.map(
    (h) => `<li><b>${h.icon} ${h.name}</b> (Nv ${h.cost} · ${RARITY_NAME[h.rarity]}) — ${esc(h.hero!.text)}</li>`,
  ).join("");
  const heroesPanel = `<section class="panel">
    <h2>Heróis <small>1 habilidade por herói</small></h2>
    <ul>${heroRows}</ul>
  </section>`;
  return `<aside class="side">
    ${tournamentHtml()}
    ${rulesPanel}
    ${heroesPanel}
    ${synergyHtml()}
    <section class="panel">
      <h2>Como jogar</h2>
      <ol>
        <li>Você começa a rodada 1 com 🪙${goldForRound(1)}. O ouro é da rodada: a rodada 1 dá 🪙3, cada rodada seguinte dá +🪙1 até o teto de 🪙10, e a sobra <b>não acumula</b> para a próxima. Vendas e bônus da rodada somam normalmente. Compre cartas na loja (só aparecem cartas do seu deck liberadas pelas regras da partida). A carta vai para a <b>mão</b>.</li>
        <li>Toda carta da loja custa 🪙${SHOP_CARD_COST}, qualquer que seja o nível da carta. A loja <b>não sobe sozinha</b>: use o botão <b>Subir loja</b> (Nv 2 = 🪙4, Nv 3 = 🪙6, Nv 4 = 🪙8, Nv 5 = 🪙10). A cada rodada sem subir, o custo do próximo upgrade cai 🪙1, até 🪙0; ao subir, o desconto zera para o próximo nível. <b>Loja Nv 1</b> só tem cartas Nv 1; <b>Nv 2</b> mistura Nv 1 e Nv 2; assim até o Nv 5. Ao subir de nível, você escolhe 1 entre 3 itens.</li>
        <li>O botão <b>Atualizar loja</b> troca as 5 cartas por outras, custa 🪙${REFRESH_COST} e não tem limite por rodada. Ele também descongela a loja. Use <b>Congelar</b> em um espaço da loja para guardar a carta (ou o espaço vendido/vazio) para a próxima rodada; slots congelados descongelam sozinhos no início da rodada seguinte.</li>
        <li>Arraste cartas da mão para o <b>campo</b> (6 espaços). Use ◀ ▶ ou arraste para reordenar os espaços. Atacam da esquerda para a direita.</li>
        <li>3 cópias iguais viram uma unidade com +1★. Fusão para ★★ dá um <b>Portal</b>; fusão para ★★★ dá um item: 🎭 <b>Máscara</b> (para Sombra) ou um <b>Bônus</b>.</li>
        <li>Use o <b>Portal</b> para escolher 1 entre 3 cartas elegíveis da partida. A carta entra na mão e funde na hora se completar trio. Fechar a escolha não consome o Portal. As 3 opções ficam travadas ao gerar o Portal: fechar, reabrir ou recarregar a página mostra as mesmas opções. Dá para descartar o Portal por 🪙1 de ouro, menos durante o combate. Sem espaço na mão, o Portal fica pendente e entra sozinho quando abrir espaço.</li>
        <li>Arraste o item para uma unidade do campo para equipar.</li>
        <li>Venda cartas por 🪙${sellGoldFor(1)} (★), 🪙${sellGoldFor(2)} (★★) ou 🪙${sellGoldFor(3)} (★★★).</li>
        <li><b>Sinergias</b>: cada carta tem <b>classe</b> e <b>raça</b>. 2 ou 4 unidades da mesma classe ou da mesma raça no campo dão bônus. O painel mostra só as classes e raças das regras da partida. As cartas no campo mostram o valor final com sinergia e o bônus em verde, ex.: ⚔ 9 (+4); o log de combate registra cada sinergia ativada dos dois lados. A <b>Lâmina de Aluguel</b> é neutra: não conta para sinergia.</li>
        <li>Aperte <b>Pronto — Lutar!</b>. Na fase de grupos: vitória = 3 pts, empate = 1 pt, derrota = 0. Os 4 melhores de cada grupo vão para a fase de vidas (3 ❤). Na fase de vidas, quem perde perde 1 vida.</li>
        <li><b>Partidas assíncronas</b>: quando você luta, seu time fica salvo no servidor. Outros jogadores podem enfrentar esse time depois (aparece “🌐 time de jogador”). Você também enfrenta times salvos de outros jogadores; sem time salvo na rodada, o adversário é um robô.</li>
      </ol>
      <h2>Palavras-chave</h2>
      <ul>${kws}</ul>
    </section>
    <section class="panel">
      <h2>Diário</h2>
      <div class="diary">${diary.length ? diary.map((n) => `<div>${n}</div>`).join("") : '<div class="muted">As lutas dos robôs aparecem aqui.</div>'}</div>
    </section>
    <section class="panel">
      <h2>Suas artes</h2>
      <p class="muted">Suas imagens em <code>public/assets/units/</code> aparecem nas cartas. A carta usa a arte da própria carta, ou a arte de outra carta do mesmo tema (PNG, JPG ou WebP, 3:4). Sem arte, aparece o emoji.</p>
      <p class="ids">${esc(artNames)}</p>
    </section>
  </aside>`;
}

function levelDraftHtml(): string {
  const draft = match.levelDraft;
  if (!draft) return "";
  const cards = draft
    .map((id) => {
      const it = ITEM_BY_ID[id];
      return `<button type="button" class="item-card" data-act="pick-level-item" data-v="${it.id}">
        <div class="item-top"><span class="item-icon">${it.icon}</span><b>${it.name}</b></div>
        <div class="item-desc">${it.desc}</div>
      </button>`;
    })
    .join("");
  return `<div class="overlay"><div class="overlay-card level-draft">
    <h1>Loja subiu para o nível ${match.shopLevel()}!</h1>
    <p>Escolha 1 item para guardar.</p>
    <div class="draft-row">${cards}</div>
  </div></div>`;
}

function portalOfferHtml(): string {
  const offer = match.portalOffer;
  if (!offer) return "";
  const cards = offer.choices
    .map((id) => {
      const def = UNIT_BY_ID[id];
      const f = makeFighter({ uid: 0, unitId: id, stars: 1 });
      return `<button type="button" class="card pick-card rar-${def.rarity}" data-act="pick-portal-card" data-v="${id}">
        ${artHtml(id, def.icon, def.art)}
        <div class="cname">${def.name}</div>
        <div class="meta"><span class="lvl">Nv ${def.cost}</span>${rarityChip(def)}${classChip(f.cls)}${raceChip(f.race)}</div>
        <div class="cstats"><span class="atk">⚔ ${f.atk}</span><span class="hp">❤ ${f.hp}</span></div>
        ${keywordsHtml(f.keywords)}
        ${abilityDescHtml(def)}
      </button>`;
    })
    .join("");
  return `<div class="overlay"><div class="overlay-card level-draft portal-modal">
    <h1>${iconHtml("portal")} Portal</h1>
    <p>Escolha 1 entre 3 cartas elegíveis da partida. A carta entra na mão e funde na hora se completar trio.</p>
    <div class="draft-row portal-row">${cards}</div>
    <div class="actions"><button class="btn" data-act="cancel-portal">Fechar sem usar</button></div>
  </div></div>`;
}

function recruitHtml(): string {
  const canRefresh = match.canRefresh();
  const upgCost = match.upgradeCost();
  const maxLvl = match.shopLevel() >= 5;
  const canUpg = match.canUpgrade();
  const upgTxt = maxLvl
    ? "Loja no nível máximo"
    : `Subir loja ${iconHtml("ouro")}${upgCost}${match.upgradeDiscount > 0 ? ` (base ${iconHtml("ouro")}${UPGRADE_BASE_COST[match.shopLevel() + 1]} - desconto ${iconHtml("ouro")}${match.upgradeDiscount})` : ""}`;
  return `${headerHtml()}
  ${match.portalOffer ? portalOfferHtml() : match.levelDraft ? levelDraftHtml() : ""}
  ${itemOpenIdx !== null ? itemModalHtml() : ""}
  ${remindItems ? fightReminderHtml() : ""}
  <div class="layout">
    <main>
      ${itemsTrayHtml()}
      <section class="panel">
        ${opponentBarHtml()}
        <h2>Loja <small>Loja Nv ${match.shopLevel()} · cartas até Nv ${match.shopLevel()} · cada carta custa ${iconHtml("ouro")}${SHOP_CARD_COST} · comprar manda a carta para a MÃO (${match.hand.length}/${HAND_SIZE})</small></h2>
        <div class="shop-x">
          <span class="pill pill-gold shop-gold">${iconHtml("ouro")} <b>${match.gold}</b> ouro da rodada</span>
          <button class="btn" data-act="upgrade-shop" ${canUpg ? "" : "disabled"} title="Sobe a loja 1 nível. O custo cai 1 de ouro a cada rodada sem subir (mínimo 0) e zera o desconto ao subir.">${upgTxt}</button>
          <button class="btn" data-act="refresh" ${canRefresh ? "" : "disabled"} title="Troca as 5 cartas da loja por outras e descongela a loja. Custa ${match.refreshCost()} de ouro.">${iconHtml("reroll")} Atualizar loja ${iconHtml("ouro")}${match.refreshCost()}</button>
        </div>
        ${gameMsg ? `<div class="msg err">${esc(gameMsg)}</div>` : ""}
        ${match.gold < SHOP_CARD_COST && match.shop.some((id) => !!id) ? `<div class="msg err">Ouro insuficiente: cada carta custa ${SHOP_CARD_COST} de ouro.</div>` : ""}
        <div class="shop-row">${[0, 1, 2, 3, 4].map(shopCardHtml).join("")}</div>
      </section>
      <section class="panel">
        <h2>Seu campo <small>6 espaços · atacam da esquerda para a direita (1 → 6)</small></h2>
        <div class="field-row" data-drop="field" data-i="${FIELD_SIZE}">${fieldHtml()}</div>
        <div class="actions">
          <button class="btn primary" id="fight-btn" data-act="fight" ${fighting || ghostLoading || runSave === "saving" ? "disabled" : ""}>${fighting ? "Lutando…" : `${iconHtml("luta")} Pronto — Lutar!`}</button>
          <span class="pill" id="save-pill">${savePillText()}</span>
          <button class="btn" data-act="back-home" ${busy ? "disabled" : ""}>${iconHtml("home")} Voltar ao início</button>
          <button class="btn" data-act="abandon-run" ${busy ? "disabled" : ""}>Abandonar torneio</button>
        </div>
      </section>
      <section class="panel">
        <h2>Sua mão <small>${HAND_SIZE} espaços · arraste para o campo, ou toque na carta e depois no espaço</small>${match.portalPending > 0 ? ` <span class="pill pill-coin">${iconHtml("portal")} Portal pendente x${match.portalPending} — libere espaço</span>` : ""}</h2>
        <div class="hand-row" data-drop="hand">${handHtml()}</div>
      </section>
    </main>
    ${helperHtml()}
  </div>`;
}

// ---------- batalha ----------

function hpPct(f: Fighter): number {
  if (f.maxHp <= 0) return 0;
  return Math.max(0, Math.min(100, (Math.max(0, f.hp) / f.maxHp) * 100));
}

// Card de lutador com id fixo; a animação só atualiza estes nós (sem recriar a tela).
function fighterHtml(side: "a" | "b", f: Fighter): string {
  const dead = f.hp <= 0;
  const status = dead ? "" : f.escudo ? `<span class="kw kw-escudo">${iconHtml("escudo")}${KEYWORD_NAME.escudo}</span>` : "";
  return `<div class="bfighter ${dead ? "dead" : ""}" id="bf-${side}-${f.uid}">
    ${artHtml(f.unitId, f.icon, f.art)}
    <div class="hpbar"><i style="width:${hpPct(f)}%"></i></div>
    <div class="cname">${f.name}${f.stars > 1 ? ` <span class="stars">${"★".repeat(f.stars)}</span>` : ""}</div>
    <div class="cmeta">${classChip(f.cls)}${raceChip(f.race)}${itemChips(f.items)}</div>
    <div class="cstats"><span class="atk">⚔ ${f.atk}</span><span class="hp">❤ <span class="hp-val">${Math.max(0, f.hp)}</span></span></div>
    <div class="escudo-slot">${status}</div>
  </div>`;
}

// Badge de batalha do jogador: mostra o Veil escolhido no draft.
function myVeilBadgeHtml(): string {
  const veil = tour ? veilById(tour.human.veilId) : null;
  return veil ? ` <span class="veil-badge">${esc(veil.name)}</span>` : "";
}

// Badge do oponente: só aparece quando o ghost da rodada tem veilId válido.
function foeVeilBadgeHtml(): string {
  const g = tour ? tour.humanGhost() : null;
  const veil = g ? veilById(g.veilId) : null;
  return veil ? ` <span class="veil-badge">${esc(veil.name)}</span>` : "";
}

function battleHtml(): string {
  if (!battle) return "";
  const b = battle;
  const listA = b.result.startA;
  const listB = b.result.startB;
  const empty = `<div class="bfighter empty"><span class="empty-txt">sem unidades</span></div>`;
  return `${headerHtml()}
  <div class="overlay">
    <div class="overlay-card">
      <div class="bhead">
        <span class="side-name foe-name">${b.opponent}${foeVeilBadgeHtml()}</span>
        <span class="vs">vs</span>
        <span class="side-name you-name">${avatarHtml(account?.avatar ?? "")} ${esc(tour?.human.name ?? "Você")}${myVeilBadgeHtml()}</span>
      </div>
      <div class="bteam" id="team-b">${listB.length ? listB.map((f) => fighterHtml("b", f)).join("") : empty}</div>
      <div class="log" id="battle-log"><div class="muted">A luta começa…</div></div>
      <div class="bteam" id="team-a">${listA.length ? listA.map((f) => fighterHtml("a", f)).join("") : empty}</div>
      <div class="bresult-slot" id="battle-result"></div>
      <div class="actions" id="battle-actions">
        <button class="btn" data-act="skip">Pular animação</button>
      </div>
    </div>
  </div>`;
}

function statusesHtml(f: Fighter): string {
  // Unidade caída não mostra ícones soltos (ex.: Escudo).
  if (f.hp <= 0) return "";
  return f.escudo ? `<span class="kw kw-escudo">${iconHtml("escudo")}${KEYWORD_NAME.escudo}</span>` : "";
}

function updateFighter(side: "a" | "b", f: Fighter): void {
  const el = document.getElementById(`bf-${side}-${f.uid}`);
  if (!el) return;
  el.classList.toggle("dead", f.hp <= 0);
  const val = el.querySelector<HTMLElement>(".hp-val");
  if (val) val.textContent = String(Math.max(0, f.hp));
  const bar = el.querySelector<HTMLElement>(".hpbar i");
  if (bar) bar.style.width = `${hpPct(f)}%`;
  const slot = el.querySelector<HTMLElement>(".escudo-slot");
  if (slot) slot.innerHTML = statusesHtml(f);
}

// Reinicia uma animação CSS no elemento.
function pulse(el: HTMLElement, cls: string, ms: number): void {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  window.setTimeout(() => el.classList.remove(cls), ms);
}

// Número que sobe e some (−dano, +cura, escudo!).
function floatText(el: HTMLElement, text: string, cls: string): void {
  el.querySelectorAll(".float").forEach((n) => n.remove());
  const s = document.createElement("span");
  s.className = `float ${cls}`;
  s.textContent = text;
  el.appendChild(s);
  window.setTimeout(() => s.remove(), 720);
}

function updateLog(): void {
  if (!battle) return;
  const el = document.getElementById("battle-log");
  if (!el) return;
  const lines = battle.result.steps
    .slice(Math.max(0, battle.step - 5), battle.step + 1)
    .map((s) => `<div>${s.text}</div>`)
    .join("");
  el.innerHTML = lines || '<div class="muted">A luta começa…</div>';
  if (battle.done) el.classList.add("done");
}

function applyStep(idx: number): void {
  if (!battle) return;
  const st = battle.result.steps[idx];
  if (!st) return;
  for (const f of st.a) updateFighter("a", f);
  for (const f of st.b) updateFighter("b", f);

  const h = st.hit;
  const atkEl = document.getElementById(`bf-${h.side}-${h.attacker}`);
  const tgtSide = h.side === "a" ? "b" : "a";
  const tgtEl = document.getElementById(`bf-${tgtSide}-${h.target}`);
  if (atkEl) {
    pulse(atkEl, h.side === "a" ? "lunge-a" : "lunge-b", 340);
    if (h.healed > 0) floatText(atkEl, `+${h.healed}`, "heal");
  }
  if (tgtEl) {
    tgtEl.classList.remove("blocked");
    if (h.blocked) tgtEl.classList.add("blocked");
    pulse(tgtEl, "hit", 340);
    if (h.blocked) {
      floatText(tgtEl, "escudo!", "block");
      window.setTimeout(() => tgtEl.classList.remove("blocked"), 340);
    } else {
      floatText(tgtEl, `-${h.damage}`, "dmg");
    }
  }
  updateLog();
}

// Painel final: separa sobreviventes (hp > 0) de baixas (hp <= 0).
function finalTeamHtml(side: "a" | "b", list: Fighter[]): string {
  const aliveList = list.filter((f) => f.hp > 0);
  const fallen = list.filter((f) => f.hp <= 0);
  const aliveTxt = aliveList.length ? aliveList.map((f) => `${f.name} ❤ ${f.hp}`).join(" · ") : "nenhum";
  const fallenTxt = fallen.length ? fallen.map((f) => f.name).join(" · ") : "nenhuma";
  const label = side === "a" ? "Você" : "Inimigo";
  return `<div class="bresult-side"><b>${label} — sobreviventes:</b> ${esc(aliveTxt)}<br><b>Baixas:</b> ${esc(fallenTxt)}</div>`;
}

function showResult(): void {
  if (!battle) return;
  const resEl = document.getElementById("battle-result");
  if (resEl) {
    const cls = battle.result.winner === "a" ? "win" : battle.result.winner === "b" ? "lose" : "drawres";
    resEl.innerHTML = `<h2 class="result ${cls}">${battle.label}</h2>
      <div class="bresult-sides">${finalTeamHtml("a", battle.result.endA)}${finalTeamHtml("b", battle.result.endB)}</div>`;
  }
  const actEl = document.getElementById("battle-actions");
  if (actEl) actEl.innerHTML = `<button class="btn primary" id="continue-btn" data-act="continue" ${runSave === "saving" ? "disabled" : ""}>Continuar</button>`;
}

// Texto do resultado já gravado (tela de resultado ao retomar um save resolvido).
function resultLabel(rv: ResolvedRound): string {
  if (rv.phase === "grupos") {
    return rv.winner === "a"
      ? `Vitória! +${rv.pointsGained} pontos`
      : rv.winner === "draw"
        ? `Empate — +${rv.pointsGained} ponto`
        : "Derrota — +0 pontos";
  }
  return rv.winner === "a"
    ? `Vitória! ${rv.opponentName} perdeu 1 vida`
    : rv.winner === "draw"
      ? "Empate — ninguém perdeu vida"
      : `Derrota — você perdeu 1 vida (${rv.humanLives} ❤ restantes)`;
}

// Tela de resultado gravada: mostra só o que já está salvo no servidor.
function resultHtml(): string {
  const t = tour;
  const rv = t?.resolved;
  if (!t || !rv) return recruitHtml();
  const cls = rv.winner === "a" ? "win" : rv.winner === "b" ? "lose" : "drawres";
  return `${headerHtml()}
  <div class="overlay">
    <div class="overlay-card">
      <div class="bhead">
        <span class="side-name foe-name">${avatarHtml(rv.opponentAvatar ?? "")} ${esc(rv.opponentName)}</span>
        <span class="vs">vs</span>
        <span class="side-name you-name">${avatarHtml(account?.avatar ?? "")} ${esc(t.human.name)}</span>
      </div>
      <div class="bresult-slot"><h2 class="result ${cls}">${esc(resultLabel(rv))}</h2></div>
      <p class="muted">Resultado já gravado. A próxima rodada começa ao continuar.</p>
      <div class="actions">
        <button class="btn primary" id="continue-btn" data-act="continue" ${runSave === "saving" ? "disabled" : ""}>Continuar</button>
      </div>
    </div>
  </div>`;
}

function endHtml(): string {
  const t = tour!;
  const place = t.placement;
  const champion = t.champion;
  const title = place === 1 ? `Campeão do torneio! ${iconHtml("trofeu")}` : `Você ficou em #${place} de 16`;
  const sub =
    place === 1
      ? `Você foi o último de pé na fase de vidas. Grupo: ${t.humanGroupWins}V ${t.humanGroupDraws}E. Fase de vidas: ${t.humanLivesWins} vitórias.`
      : t.humanQualified
        ? `Você passou pela fase de grupos (${t.humanGroupWins}V ${t.humanGroupDraws}E, ${t.human.points} pts) e caiu na fase de vidas.`
        : `Você não passou da fase de grupos (${t.humanGroupWins}V ${t.humanGroupDraws}E, ${t.human.points} pts, #${t.humanGroupPos} do Grupo ${t.human.group}).`;
  const xpText =
    saveState === "saved"
      ? `+${xpGained} XP${levelUp ? ` · Subiu para o nível ${levelUp}!` : ""}`
      : saveState === "saving"
        ? `+${xpGained} XP (salvando…)`
        : saveState === "error"
          ? `+${xpGained} XP (não deu para salvar no servidor)`
          : "";
  const summary = diary.map((n) => `<div>${n}</div>`).join("");
  return `${headerHtml()}
  <div class="overlay">
    <div class="overlay-card end-card">
      <h1>${title}</h1>
      <p>${sub}</p>
      ${champion && !champion.human ? `<p>Campeão: ${avatarHtml(champion.avatar)} <b>${esc(champion.name)}</b></p>` : ""}
      ${!champion && place <= 4 ? `<p class="xp-gain">Top 4 do torneio: conta como vitória no seu perfil.</p>` : ""}
      ${xpText ? `<p class="xp-gain">${xpText}</p>` : ""}
      ${saveState === "saved" && coinsGained > 0 ? `<p class="xp-gain">${iconHtml("ouro")} +${coinsGained} moedas para a loja de boosters</p>` : ""}
      <div class="diary">${summary}</div>
      <div class="actions">
        ${saveState === "error" ? `<button class="btn primary" data-act="retry-save">Tentar salvar novamente</button>` : ""}
        <button class="btn primary" data-act="play">Jogar de novo</button>
        <button class="btn" data-act="home">${iconHtml("home")} Voltar ao início</button>
      </div>
    </div>
  </div>`;
}

// ---------- loja de boosters, coleção e deck ----------

function collectionCardHtml(def: UnitDef, owned: number): string {
  return `<div class="card coll-card rar-${def.rarity} ${owned > 0 ? "owned" : "missing"}">
    ${artHtml(def.id, def.icon, def.art)}
    <div class="cname">${def.name}</div>
    <div class="meta">${rarityChip(def)}<span class="lvl">Nv ${def.cost}</span></div>
    <div class="meta">${classChip(def.cls)}${raceChip(def.race)}</div>
    <div class="cstats"><span class="atk">⚔ ${def.atk}</span><span class="hp">❤ ${def.hp}</span></div>
    ${abilityDescHtml(def)}
    <div class="own-count">${owned > 0 ? `x${owned} na coleção` : "não tem"}</div>
  </div>`;
}

function deckPickerHtml(a: Account, draft: string[]): string {
  const owned = UNITS.filter((u) => !isProvisionalCard(u.race) && (a.collection[u.id] ?? 0) > 0).sort(
    (x, y) => x.cost - y.cost || x.name.localeCompare(y.name),
  );
  return owned
    .map((def) => {
      const inDeck = draft.filter((id) => id === def.id).length;
      const have = a.collection[def.id] ?? 0;
      const max = Math.min(have, MAX_DECK_COPIES);
      const addOff = inDeck >= max || draft.length >= DECK_SIZE;
      return `<div class="card coll-card rar-${def.rarity} owned">
        ${artHtml(def.id, def.icon, def.art)}
        <div class="cname">${def.name}</div>
        <div class="meta">${rarityChip(def)}<span class="lvl">Nv ${def.cost}</span></div>
        <div class="meta">${classChip(def.cls)}${raceChip(def.race)}</div>
        <div class="cstats"><span class="atk">⚔ ${def.atk}</span><span class="hp">❤ ${def.hp}</span></div>
        ${abilityDescHtml(def)}
        <div class="own-count">tem ${have} · no deck <b>${inDeck}</b></div>
        <div class="deck-btns">
          <button class="btn tiny" data-act="deck-remove" data-v="${def.id}" ${inDeck <= 0 ? "disabled" : ""}>−</button>
          <button class="btn tiny" data-act="deck-add" data-v="${def.id}" ${addOff ? "disabled" : ""}>+</button>
        </div>
      </div>`;
    })
    .join("");
}

function deckSlotsHtml(draft: string[]): string {
  const parts: string[] = [];
  for (let i = 0; i < DECK_SIZE; i++) {
    const id = draft[i];
    if (!id) {
      parts.push(`<div class="deck-slot empty">vazio</div>`);
      continue;
    }
    const def = UNIT_BY_ID[id];
    parts.push(`<div class="deck-slot rar-${def.rarity}" title="${def.name}">${def.icon} ${def.name}</div>`);
  }
  return parts.join("");
}

function boosterRevealHtml(a: Account): string {
  const rv = boosterReveal!;
  const cards = rv.cards
    .map((id, i) => {
      const def = UNIT_BY_ID[id];
      const frag = rv.fragmentsGained[i] ?? 0;
      return `<div class="card rar-${def.rarity} reveal-card ${frag > 0 ? "to-frag" : ""}">
        ${rv.isNew[i] ? `<span class="new-badge">NOVA!</span>` : frag > 0 ? `<span class="new-badge frag-badge">💎 +${frag}</span>` : ""}
        ${artHtml(id, def.icon, def.art)}
        <div class="cname">${def.name}</div>
        <div class="meta">${rarityChip(def)}</div>
        <div class="meta">${classChip(def.cls)}${raceChip(def.race)}</div>
        <div class="cstats"><span class="atk">⚔ ${def.atk}</span><span class="hp">❤ ${def.hp}</span></div>
        ${keywordsHtml(def.keywords)}
        ${abilityDescHtml(def)}
        ${frag > 0 ? `<div class="frag-note">💎 repetida: +${frag} fragmentos</div>` : ""}
      </div>`;
    })
    .join("");
  return `<header>
    ${brandHtml()}
    <div class="hstats"><span class="pill pill-coin">${iconHtml("ouro")} <b>${a.coins}</b> moedas</span></div>
  </header>
  <div class="overlay">
    <div class="overlay-card booster-reveal">
      <h1>${iconHtml("booster")} Booster aberto!</h1>
      <div class="reveal-row">${cards}</div>
      ${collMsg ? `<div class="msg err">${esc(collMsg.replace(/^err:/, ""))}</div>` : ""}
      <div class="actions">
        <button class="btn primary" data-act="open-booster" ${busy || a.coins < BOOSTER_COST ? "disabled" : ""}>${iconHtml("booster")} Abrir outro · ${iconHtml("ouro")}${BOOSTER_COST}</button>
        <button class="btn" data-act="close-booster">Fechar</button>
      </div>
    </div>
  </div>`;
}

// Loja de fragmentos: troca fragmentos da raridade por 1 cópia de uma carta.
function fragmentShopHtml(a: Account): string {
  const order = (u: UnitDef) => RARITY_ORDER.indexOf(u.rarity);
  const cards = UNITS.filter((u) => !u.hero && !isProvisionalCard(u.race)).sort((x, y) => order(x) - order(y) || x.cost - y.cost || x.name.localeCompare(y.name));
  const costLine = RARITY_ORDER.map(
    (r) => `<div class="frag-chip rar-${r}"><span class="rar rar-${r}">${RARITY_NAME[r]}</span><b>💎 ${FRAGMENT_CARD_COST[r]}</b><small>por carta</small></div>`,
  ).join("");
  const rows = cards
    .map((def) => {
      const have = a.collection[def.id] ?? 0;
      const frags = a.fragments?.[def.rarity] ?? 0;
      const cost = FRAGMENT_CARD_COST[def.rarity];
      const full = have >= MAX_DECK_COPIES;
      const can = !full && frags >= cost && !busy;
      const why = full
        ? `Máximo de ${MAX_DECK_COPIES} cópias`
        : frags < cost
          ? `Faltam 💎 ${cost - frags}`
          : `Trocar · 💎 ${cost}`;
      return `<div class="card coll-card rar-${def.rarity} ${have > 0 ? "owned" : "missing"}">
        ${artHtml(def.id, def.icon, def.art)}
        <div class="cname">${def.name}</div>
        <div class="meta">${rarityChip(def)}<span class="lvl">Nv ${def.cost}</span></div>
        <div class="meta">${classChip(def.cls)}${raceChip(def.race)}</div>
        ${abilityDescHtml(def)}
        <div class="own-count">tem ${have} de ${MAX_DECK_COPIES}</div>
        <button class="btn tiny" data-act="frag-buy" data-v="${def.id}" ${can ? "" : "disabled"} title="${esc(why)}">${esc(why)}</button>
      </div>`;
    })
    .join("");
  return `<section class="panel">
    <h2>Trocar fragmentos por cartas <small>débito na hora · até ${MAX_DECK_COPIES} cópias</small></h2>
    <p class="muted">Use fragmentos da mesma raridade da carta. Custa: ${FRAGMENT_COST_TEXT}.</p>
    <div class="frag-row">${costLine}</div>
    ${collMsg ? `<div class="msg ${collMsg.startsWith("ok:") ? "ok" : "err"}">${esc(collMsg.replace(/^(ok|err):/, ""))}</div>` : ""}
    <div class="coll-grid">${rows}</div>
  </section>`;
}

function collectionHtml(): string {
  const a = account!;
  if (boosterReveal) return boosterRevealHtml(a);
  const header = `<header>
    ${brandHtml()}
    <div class="hstats">
                  <span class="pill pill-user">${avatarHtml(a.avatar)} <b>${esc(a.nickname)}</b> · Nv ${a.level}</span>
      <span class="pill" title="MMR: sobe ou cai pela colocação no torneio">⚔ MMR <b>${normalizeMmr(a.mmr)}</b></span>
      <span class="pill pill-coin">${iconHtml("ouro")} <b>${a.coins}</b> moedas</span>
      <span class="pill pill-frag">💎 <b>${totalFragments(a)}</b> fragmentos</span>
    </div>
  </header>`;
  const tabs = `<div class="tabs">
    <button class="tab ${collTab === "loja" ? "on" : ""}" data-act="coll-tab" data-v="loja">${iconHtml("loja")} Loja de boosters</button>
    <button class="tab ${collTab === "deck" ? "on" : ""}" data-act="coll-tab" data-v="deck">${iconHtml("colecao")} Meu deck (${a.deck.length}/${DECK_SIZE})</button>
    <button class="tab" data-act="home">${iconHtml("home")} Início</button>
  </div>`;
  let body: string;
  if (collTab === "loja") {
    const total = UNITS.filter((u) => !u.hero && (a.collection[u.id] ?? 0) > 0).length;
    body = `<section class="panel">
      <h2>Loja de boosters <small>cada booster tem ${BOOSTER_SIZE} cartas</small></h2>
      <div class="booster-panel">
        <div class="booster-visual">${iconHtml("booster")}<span>${BOOSTER_SIZE} cartas</span></div>
        <div class="booster-info">
          <p>${BOOSTER_ODDS_TEXT}.</p>
          <p class="muted">Você guarda até ${MAX_DECK_COPIES} cópias de cada carta. Cópias repetidas viram <b>fragmentos</b> (${FRAGMENTS_TEXT}) para trocar por cartas mais abaixo.</p>
          <div class="frag-row">${fragmentsHtml(a)}</div>
          <button class="btn primary" data-act="open-booster" ${busy || a.coins < BOOSTER_COST ? "disabled" : ""}>${iconHtml("booster")} Abrir booster · ${iconHtml("ouro")}${BOOSTER_COST}</button>
          ${a.coins < BOOSTER_COST ? `<p class="muted">Faltam ${BOOSTER_COST - a.coins} moedas. Jogue um torneio para ganhar mais.</p>` : ""}
        </div>
      </div>
      ${collMsg ? `<div class="msg ${collMsg.startsWith("ok:") ? "ok" : "err"}">${esc(collMsg.replace(/^(ok|err):/, ""))}</div>` : ""}
    </section>
    <section class="panel">
      <h2>Sua coleção <small>${total} de ${UNITS.filter((u) => !u.hero).length} cartas</small></h2>
      <div class="coll-grid">${UNITS.filter((u) => !u.hero).map((u) => collectionCardHtml(u, a.collection[u.id] ?? 0)).join("")}</div>
    </section>
    ${fragmentShopHtml(a)}`;
  } else {
    const draft = deckDraft ?? [...a.deck];
    const err = validateDeck(draft, a.collection);
    body = `<section class="panel">
      <h2>Editar deck <small>${draft.length}/${DECK_SIZE} cartas · até ${MAX_DECK_COPIES} cópias de cada carta</small></h2>
      <div class="deck-slots">${deckSlotsHtml(draft)}</div>
      <div class="actions">
        <button class="btn primary" data-act="deck-save" ${busy || err ? "disabled" : ""}>Salvar deck</button>
        <button class="btn" data-act="deck-starter">Usar deck inicial</button>
        <button class="btn" data-act="deck-clear">Limpar deck</button>
      </div>
      ${err ? `<div class="msg err">${esc(err)}</div>` : `<div class="msg ok">Deck válido: ${draft.length}/${DECK_SIZE} cartas.</div>`}
      ${collMsg ? `<div class="msg ${collMsg.startsWith("ok:") ? "ok" : "err"}">${esc(collMsg.replace(/^(ok|err):/, ""))}</div>` : ""}
    </section>
    <section class="panel">
      <h2>Cartas da sua coleção <small>use − e + para mudar o deck</small></h2>
      <div class="coll-grid">${deckPickerHtml(a, draft)}</div>
    </section>`;
  }
  return `${header}
  <div class="home-wrap coll-wrap">
    ${tabs}
    ${body}
  </div>`;
}

// ---------- carregamento antes da partida: classes e raças ----------

function loadHtml(): string {
  const t = tour!;
  const r = t.match.rules;
  const ready = loadStage === "ready";
  const clsChips = CLASSES.map((c) => {
    const on = r.classes.includes(c.id);
    return `<div class="rule-chip cls-${c.id} ${ready ? (on ? "on" : "off") : ""}">
      <span class="rule-icon">${c.icon}</span><b>${c.name}</b>
      <small>${ready ? (on ? "ativa nesta partida" : "fora desta partida") : "classe"}</small>
    </div>`;
  }).join("");
  const raceChips = DRAFT_RACES.map((rc) => {
    const on = r.races.includes(rc.id);
    return `<div class="rule-chip cls-${rc.id} ${ready ? (on ? "on" : "off") : ""}">
      <span class="rule-icon">${rc.icon}</span><b>${rc.name}</b>
      <small>${ready ? (on ? "ativa nesta partida" : "fora desta partida") : "raça"}</small>
    </div>`;
  }).join("");
  const ndef = UNIT_BY_ID[r.neutralId];
  const neutralOn = ready && isAvailable(ndef, r);
  return `<header>${brandHtml()}</header>
  <div class="home-wrap">
    <section class="panel load-panel">
      <h1>${ready ? "Regras desta partida" : "Carregando classes e raças…"}</h1>
      <p class="muted">Todas as classes e raças do jogo:</p>
      <h2>Classes <small>4 no jogo · 3 entram na partida</small></h2>
      <div class="rule-grid">${clsChips}</div>
      <h2>Raças <small>${DRAFT_RACES.length} no jogo · 3 entram na partida</small></h2>
      <div class="rule-grid">${raceChips}</div>
      <h2>Neutra <small>1 carta neutra por partida</small></h2>
      <div class="rule-neutral ${neutralOn ? "on" : ""}">
        ${artHtml(ndef.id, ndef.icon, ndef.art)}
        <div>
          <b>${ndef.name}</b> <span class="rar rar-${ndef.rarity}">${RARITY_NAME[ndef.rarity]}</span>
          <div class="cstats"><span class="atk">⚔ ${ndef.atk}</span><span class="hp">❤ ${ndef.hp}</span></div>
          <small>${ready ? "carta neutra desta partida" : "…"}</small>
        </div>
      </div>
      ${ready
        ? `<p class="load-ready">Nesta partida: <b>${r.classes.length} classes</b>, <b>${r.races.length} raças</b> e <b>1 neutra</b>. A loja só vende cartas do seu deck que obedecem a estas regras.</p>
        <div class="actions"><button class="btn primary bigbtn" data-act="enter-tournament">Entrar no torneio ▶</button></div>`
        : `<div class="load-bar"><i></i></div><p class="muted">Sorteando 3 classes, 3 raças e 1 carta neutra…</p>
        <p class="muted">Se o servidor estiver acordando, pode levar até ~1 min. Aguarde.</p>`}
    </section>
  </div>`;
}

async function buyBooster(): Promise<void> {
  if (!account || busy) return;
  if (account.coins < BOOSTER_COST) {
    collMsg = "err:Moedas insuficientes.";
    render();
    return;
  }
  busy = true;
  collMsg = "";
  render();
  const res = await api("/api/shop/booster", { username: account.username, pin: sessionPin });
  busy = false;
  if (!res.ok) {
    collMsg = "err:" + String(res.data.error ?? "Não deu para abrir o booster.");
    render();
    return;
  }
  account = res.data.account as unknown as Account;
  boosterReveal = {
    cards: (res.data.cards as string[]) ?? [],
    isNew: (res.data.isNew as boolean[]) ?? [],
    fragmentsGained: (res.data.fragmentsGained as number[]) ?? [],
  };
  render();
}

async function saveDeck(): Promise<void> {
  if (!account || busy) return;
  const draft = deckDraft ?? [...account.deck];
  const err = validateDeck(draft, account.collection);
  if (err) {
    collMsg = "err:" + err;
    render();
    return;
  }
  busy = true;
  collMsg = "";
  render();
  const res = await api("/api/deck", {
    username: account.username,
    pin: sessionPin,
    deck: draft,
  });
  busy = false;
  if (!res.ok) {
    collMsg = "err:" + String(res.data.error ?? "Não deu para salvar o deck.");
    render();
    return;
  }
  account = res.data as unknown as Account;
  deckDraft = [...account.deck];
  collMsg = "ok:Deck salvo.";
  render();
}

async function exchangeFragments(cardId: string): Promise<void> {
  if (!account || busy) return;
  const def = UNIT_BY_ID[cardId];
  if (!def) return;
  busy = true;
  collMsg = "";
  render();
  const res = await api("/api/fragments/exchange", {
    username: account.username,
    pin: sessionPin,
    cardId,
  });
  busy = false;
  if (!res.ok) {
    collMsg = "err:" + String(res.data.error ?? "Não deu para trocar os fragmentos.");
    render();
    return;
  }
  account = res.data.account as unknown as Account;
  collMsg = `ok:Você trocou ${FRAGMENT_CARD_COST[def.rarity]} 💎 ${RARITY_NAME[def.rarity]} por ${def.name}.`;
  render();
}

function render(): void {
  if (screen === "loading") {
    root.innerHTML = `<div class="auth-wrap"><h1>Ilhas do Céu</h1><p class="muted">Carregando… · versão v${APP_VERSION}</p><p class="muted">Se o servidor estiver acordando, pode levar até ~1 min.</p></div>`;
  } else if (screen === "auth") {
    root.innerHTML = authHtml();
  } else if (screen === "home") {
    root.innerHTML = homeHtml();
  } else if (screen === "collection") {
    root.innerHTML = collectionHtml();
  } else if (view === "veil") {
    root.innerHTML = veilDraftHtml();
  } else if (view === "tload") {
    root.innerHTML = loadHtml();
  } else if (view === "battle") {
    root.innerHTML = battleHtml();
  } else if (view === "result") {
    root.innerHTML = resultHtml();
  } else if (view === "end") {
    root.innerHTML = endHtml();
  } else {
    root.innerHTML = recruitHtml();
  }
}

function stopTimer(): void {
  if (battle?.timer) {
    clearInterval(battle.timer);
    battle.timer = null;
  }
}

function finishBattle(): void {
  if (!battle || battle.done) return;
  stopTimer();
  const res = battle.result;
  const last = res.steps.length - 1;
  if (battle.step < last) {
    battle.step = last;
    const sa = last >= 0 ? res.steps[last].a : res.endA;
    const sb = last >= 0 ? res.steps[last].b : res.endB;
    for (const f of sa) updateFighter("a", f);
    for (const f of sb) updateFighter("b", f);
    updateLog();
  }
  battle.done = true;
  root.querySelectorAll(".float").forEach((n) => n.remove());
  root.querySelectorAll(".lunge-a, .lunge-b, .hit, .blocked").forEach((n) => {
    n.classList.remove("lunge-a", "lunge-b", "hit", "blocked");
  });
  const logEl = document.getElementById("battle-log");
  if (logEl) logEl.classList.add("done");
  showResult();
}

// Clique em Lutar: com item sem equipar, abre o lembrete antes de lutar.
function tryFight(): void {
  if (view !== "recruit" || !tour || tour.finished || ghostLoading || fighting) return;
  if (match.levelDraft || match.portalOffer) return;
  if (fightNeedsItemReminder(match)) {
    remindItems = true;
    render();
    return;
  }
  void startFight();
}

// Clicar em Lutar: trava o botão, resolve o combate e grava o estado JÁ COM o
// resultado aplicado no servidor. Só depois mostra a animação/tela de resultado.
async function startFight(): Promise<void> {
  if (view !== "recruit" || !tour || tour.finished || ghostLoading || fighting) return;
  if (match.levelDraft) return; // escolha de item pendente ao subir o nível da loja
  if (match.portalOffer) return; // escolha do Portal aberta
  const t = tour;
  const token = runToken;
  fighting = true;
  sel = null;
  render(); // trava o botão (sem clique duplo)
  void submitTeam();
  // Idempotente: se a rodada já foi resolvida, devolve o mesmo resultado.
  const out: FightOutcome = t.resolveHumanFight();
  await persistRun();
  if (tour !== t || runToken !== token) {
    fighting = false;
    return;
  }
  if (runSave === "error") {
    // Não gravou: não mostra resultado. O botão volta para tentar de novo.
    fighting = false;
    render();
    return;
  }
  fighting = false;
  diary = [...out.notes.slice().reverse(), ...diary].slice(0, 16);
  if (out.finished) {
    // O save só é apagado depois que saveResult() retorna 200 OK.
    submitFinalResult();
  }
  const res = out.result;
  const rv = t.resolved;
  if (!res || !rv) {
    // Sem animação disponível: mostra a tela de resultado gravada.
    view = t.finished ? "end" : "result";
    render();
    return;
  }
  battle = {
    opponent: `${esc(rv.opponentAvatar)} ${esc(rv.opponentName)}`,
    result: res,
    step: -1,
    done: false,
    timer: null,
    damage: 0,
    label: resultLabel(rv),
  };
  view = "battle";
  render();
  const total = res.steps.length;
  if (total === 0) {
    finishBattle();
    return;
  }
  const tick = total <= 18 ? 480 : total <= 40 ? 300 : 160;
  battle.timer = window.setInterval(() => {
    if (!battle) return;
    const last = battle.result.steps.length - 1;
    if (battle.step >= last) {
      finishBattle();
      return;
    }
    battle.step++;
    applyStep(battle.step);
  }, tick);
}

function continueAfterBattle(): void {
  if (!tour || runSave === "saving") return;
  if (view !== "battle" && view !== "result") return;
  stopTimer();
  battle = null;
  sel = null;
  if (tour.finished) {
    // Se o resultado ainda não foi gravado, mantém o save intacto para o retry.
    view = "end";
    render();
    return;
  }
  tour.startNextRound();
  view = "recruit";
  render();
  void persistRun();
  void loadGhost();
}

// ---------- cliques (selecionar e mover) ----------

document.addEventListener("click", (ev) => {
  const el = (ev.target as HTMLElement | null)?.closest("[data-act]") as HTMLElement | null;
  if (!el) return;
  const act = el.dataset.act;
  const i = Number(el.dataset.i);
  switch (act) {
    case "auth-mode":
      authMode = el.dataset.v === "entrar" ? "entrar" : "criar";
      authMsg = "";
      render();
      break;
    case "pick-avatar":
      form.avatar = el.dataset.v ?? form.avatar;
      render();
      break;
    case "pick-profile-avatar":
      if (account) {
        const base = profileDraft ?? { nickname: account.nickname, avatar: account.avatar };
        profileDraft = { nickname: base.nickname, avatar: el.dataset.v ?? base.avatar };
        profileMsg = "";
        render();
      }
      break;
    case "auth-submit":
      void submitAuth();
      break;
    case "save-profile":
      void saveProfile();
      break;
    case "logout":
      logout();
      break;
    case "play":
      play();
      break;
    case "confirm-play":
      startNewRun();
      break;
    case "pick-veil":
      chooseVeil(el.dataset.v ?? "");
      break;
    case "cancel-play":
      confirmPlay = false;
      render();
      break;
    case "close-item-modal":
      itemOpenIdx = null;
      itemMsg = "";
      sel = null;
      render();
      break;
    case "unequip-item": {
      if (fighting || view !== "recruit") {
        render();
        break;
      }
      const k = Number(el.dataset.k);
      const blocked = match.unequipBlockerReason(i, k);
      if (!blocked && match.unequipItem(i, k)) {
        gameMsg = "";
        sel = null;
        commit();
      } else {
        gameMsg = blocked ?? "Não foi possível desequipar o item.";
        render();
      }
      break;
    }
    case "equip-modal-item": {
      if (itemOpenIdx === null) break;
      const blocked = match.items[itemOpenIdx] ? match.equipBlockerReason(itemOpenIdx, i) : "Esse item não está mais na bandeja.";
      if (!blocked && match.equipItem(itemOpenIdx, i)) {
        itemOpenIdx = null;
        itemMsg = "";
        sel = null;
        gameMsg = "";
        commit();
      } else {
        itemMsg = blocked ?? "Não foi possível equipar o item.";
        render();
      }
      break;
    }
    case "reminder-equip": {
      remindItems = false;
      const n = match.autoEquipItems();
      if (match.items.length > 0) {
        const left = match.items.length;
        gameMsg = `Equipei ${n} ${n === 1 ? "item" : "itens"}. Sobraram ${left} ${left === 1 ? "item sem unidade compatível ou sem espaço" : "itens sem unidade compatível ou sem espaço"} na bandeja: ${match.items.map((id) => ITEM_BY_ID[id]?.name ?? id).join(", ")}.`;
        commit();
        break;
      }
      gameMsg = "";
      commit();
      void startFight();
      break;
    }
    case "reminder-fight":
      remindItems = false;
      void startFight();
      break;
    case "reminder-cancel":
      remindItems = false;
      render();
      break;
    case "continue-run":
      void continueTournament();
      break;
    case "back-home":
      void backToHome();
      break;
    case "abandon-run":
      abandonRun();
      break;
    case "home":
      stopTimer();
      battle = null;
      ghostLoading = false;
      tour = null;
      boosterReveal = null;
      deckDraft = null;
      collMsg = "";
      screen = "home";
      render();
      break;
    case "open-coll":
      if (account) {
        collTab = el.dataset.v === "deck" ? "deck" : "loja";
        collMsg = "";
        boosterReveal = null;
        deckDraft = collTab === "deck" ? [...account.deck] : null;
        screen = "collection";
        render();
      }
      break;
    case "coll-tab":
      if (account) {
        collTab = el.dataset.v === "deck" ? "deck" : "loja";
        collMsg = "";
        boosterReveal = null;
        if (collTab === "deck") deckDraft = [...account.deck];
        render();
      }
      break;
    case "open-booster":
      void buyBooster();
      break;
    case "frag-buy":
      void exchangeFragments(el.dataset.v ?? "");
      break;
    case "close-booster":
      boosterReveal = null;
      collMsg = "";
      render();
      break;
    case "deck-add": {
      if (!account) break;
      const draft = deckDraft ?? [...account.deck];
      const id = el.dataset.v ?? "";
      const inDeck = draft.filter((c) => c === id).length;
      const max = Math.min(account.collection[id] ?? 0, MAX_DECK_COPIES);
      if (UNIT_BY_ID[id] && inDeck < max && draft.length < DECK_SIZE) {
        draft.push(id);
        deckDraft = draft;
        collMsg = "";
      }
      render();
      break;
    }
    case "deck-remove": {
      if (!account) break;
      const draft = deckDraft ?? [...account.deck];
      const id = el.dataset.v ?? "";
      const at = draft.lastIndexOf(id);
      if (at >= 0) draft.splice(at, 1);
      deckDraft = draft;
      collMsg = "";
      render();
      break;
    }
    case "deck-clear":
      if (account) {
        deckDraft = [];
        collMsg = "";
        render();
      }
      break;
    case "deck-starter":
      if (account) {
        deckDraft = starterDeck().filter((id) => (account!.collection[id] ?? 0) > 0);
        collMsg = "";
        render();
      }
      break;
    case "deck-save":
      void saveDeck();
      break;
    case "enter-tournament":
      enterTournament();
      break;
    case "buy":
      tryBuy(i);
      break;
    case "use-portal":
      if (match.openPortal(i)) {
        gameMsg = "";
        sel = null;
        commit();
      } else render();
      break;
    case "pick-portal-card":
      if (match.choosePortal(el.dataset.v ?? "")) {
        gameMsg = match.lastMergeBlockedReason;
        sel = null;
        commit();
      } else render();
      break;
    case "cancel-portal":
      match.cancelPortal();
      gameMsg = "";
      sel = null;
      commit();
      break;
    case "discard-portal":
      if (fighting || view !== "recruit") {
        render();
        break;
      }
      if (match.discardPortal(i)) {
        gameMsg = "";
        sel = null;
        commit();
      } else render();
      break;
    case "sell-hand":
      if (match.sell("hand", i)) {
        gameMsg = "";
        sel = null;
        commit();
      } else {
        gameMsg = match.sellBlockerReason("hand", i) ?? "";
        render();
      }
      break;
    case "sell-field":
      if (match.sell("field", i)) {
        gameMsg = "";
        sel = null;
        commit();
      } else {
        gameMsg = match.sellBlockerReason("field", i) ?? "";
        render();
      }
      break;
    case "refresh":
      if (match.refresh()) {
        gameMsg = "";
        sel = null;
        commit();
      } else render();
      break;
    case "upgrade-shop":
      if (match.upgradeShop()) {
        gameMsg = "";
        sel = null;
        commit();
      } else {
        gameMsg = match.shopLevel() >= 5 ? "Loja já está no nível máximo" : "Ouro insuficiente para subir a loja";
        render();
      }
      break;
    case "freeze":
      if (match.toggleFreeze(i)) gameMsg = "";
      commit();
      break;
    case "pick-level-item":
      if (match.chooseLevelItem(el.dataset.v ?? "")) {
        sel = null;
        commit();
      }
      break;
    case "field-left":
      if (i > 0) {
        match.moveFieldToSlot(i, i - 1);
        sel = null;
        commit();
      }
      break;
    case "field-right":
      if (i < match.human.field.length - 1) {
        match.moveFieldToSlot(i, i + 1);
        sel = null;
        commit();
      }
      break;
    case "pick-hand": {
      let changed = false;
      if (sel?.kind === "field") {
        changed = match.moveFieldToHand(sel.index);
        sel = null;
      } else if (sel?.kind === "hand" && sel.index === i) {
        sel = null;
      } else {
        sel = { kind: "hand", index: i };
      }
      if (changed) commit();
      else render();
      break;
    }
    case "pick-field": {
      let changed = false;
      if (sel?.kind === "hand") {
        changed = match.moveHandToField(sel.index, i);
        sel = null;
      } else if (sel?.kind === "field") {
        if (sel.index !== i) changed = match.moveFieldToSlot(sel.index, i);
        sel = null;
      } else if (sel?.kind === "item") {
        const blocked = match.items[sel.index] ? match.equipBlockerReason(sel.index, i) : "Esse item não está mais na bandeja.";
        if (!blocked && match.equipItem(sel.index, i)) {
          gameMsg = "";
          sel = null;
          changed = true;
        } else {
          gameMsg = blocked ?? "Não foi possível equipar o item.";
        }
      } else {
        sel = { kind: "field", index: i };
      }
      if (changed) commit();
      else render();
      break;
    }
    case "slot": {
      let changed = false;
      if (sel?.kind === "hand") {
        changed = match.moveHandToField(sel.index, i);
        sel = null;
      } else if (sel?.kind === "field") {
        changed = match.moveFieldToSlot(sel.index, i);
        sel = null;
      }
      if (changed) commit();
      else render();
      break;
    }
    case "pick-item": {
      if (itemOpenIdx === i) {
        itemOpenIdx = null;
        itemMsg = "";
        sel = null;
      } else if (match.items[i]) {
        itemOpenIdx = i;
        itemMsg = "";
        sel = { kind: "item", index: i };
      } else {
        itemOpenIdx = null;
        sel = null;
      }
      render();
      break;
    }
    case "fight":
      tryFight();
      break;
    case "retry-save":
      if (saveState === "error") submitFinalResult();
      break;
    case "skip":
      finishBattle();
      break;
    case "continue":
      sel = null;
      continueAfterBattle();
      break;
  }
});

document.addEventListener("input", (ev) => {
  const el = ev.target as HTMLInputElement | null;
  if (!el || !el.id) return;
  switch (el.id) {
    case "f-username":
      form.username = el.value;
      break;
    case "f-nickname":
      form.nickname = el.value;
      break;
    case "f-pin": {
      const clean = el.value.replace(/\D/g, "").slice(0, 4);
      form.pin = clean;
      if (el.value !== clean) el.value = clean;
      break;
    }
    case "p-nickname":
      if (account) {
        const base = profileDraft ?? { nickname: account.nickname, avatar: account.avatar };
        profileDraft = { nickname: el.value, avatar: base.avatar };
      }
      break;
  }
});

document.addEventListener("keydown", (ev) => {
  if (ev.key !== "Enter") return;
  const el = ev.target as HTMLInputElement | null;
  if (!el) return;
  if (el.id === "f-username" || el.id === "f-nickname" || el.id === "f-pin") {
    ev.preventDefault();
    void submitAuth();
  } else if (el.id === "p-nickname") {
    ev.preventDefault();
    void saveProfile();
  }
});

// ---------- arrastar e soltar ----------

function canDrop(d: { kind: DragKind; index: number }, drop: string | undefined): boolean {
  if (drop === "field") return d.kind === "hand" || d.kind === "field" || d.kind === "item";
  if (drop === "hand") return d.kind === "field" || d.kind === "shop";
  return false;
}

function clearDragMarks(): void {
  root.querySelectorAll(".dragging, .drop-hover").forEach((n) => n.classList.remove("dragging", "drop-hover"));
}

document.addEventListener("dragstart", (ev) => {
  const el = (ev.target as HTMLElement | null)?.closest("[data-drag]") as HTMLElement | null;
  if (!el) return;
  const kind = el.dataset.drag as DragKind;
  const index = Number(el.dataset.i);
  drag = { kind, index };
  el.classList.add("dragging");
  if (ev.dataTransfer) {
    ev.dataTransfer.effectAllowed = "move";
    ev.dataTransfer.setData("text/plain", `${kind}:${index}`);
  }
});

document.addEventListener("dragover", (ev) => {
  if (!drag) return;
  const zone = (ev.target as HTMLElement | null)?.closest("[data-drop]") as HTMLElement | null;
  if (!zone || !canDrop(drag, zone.dataset.drop)) return;
  ev.preventDefault();
  if (ev.dataTransfer) ev.dataTransfer.dropEffect = "move";
  root.querySelectorAll(".drop-hover").forEach((n) => {
    if (n !== zone) n.classList.remove("drop-hover");
  });
  zone.classList.add("drop-hover");
});

document.addEventListener("drop", (ev) => {
  const zone = (ev.target as HTMLElement | null)?.closest("[data-drop]") as HTMLElement | null;
  if (!zone || !drag || screen !== "game") return;
  const d = drag;
  drag = null;
  if (!canDrop(d, zone.dataset.drop)) return;
  ev.preventDefault();
  const index = Number(zone.dataset.i);
  if (zone.dataset.drop === "hand" && d.kind === "shop") {
    clearDragMarks();
    tryBuy(d.index);
    return;
  }
  if (zone.dataset.drop === "field") {
    if (d.kind === "hand") match.moveHandToField(d.index, index);
    else if (d.kind === "field") match.moveFieldToSlot(d.index, index);
    else if (d.kind === "item") {
      const blocked = match.items[d.index] ? match.equipBlockerReason(d.index, index) : "Esse item não está mais na bandeja.";
      if (!blocked && match.equipItem(d.index, index)) gameMsg = "";
      else gameMsg = blocked ?? "Não foi possível equipar o item.";
    }
  } else if (zone.dataset.drop === "hand") {
    if (d.kind === "field") match.moveFieldToHand(d.index);
  }
  sel = null;
  clearDragMarks();
  commit();
});

document.addEventListener("dragend", () => {
  drag = null;
  clearDragMarks();
});

// Ao abrir: tenta entrar com a conta guardada neste navegador.
async function boot(): Promise<void> {
  render();
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as { username?: string; pin?: string };
      if (saved.username && saved.pin) {
        const res = await api("/api/login", { username: saved.username, pin: saved.pin });
        if (res.ok) {
          account = res.data as unknown as Account;
          sessionPin = saved.pin;
          savedRun = readCachedRun(account.username);
          runLoadDone = false;
          runSynced = false;
          screen = "home";
          render();
          void loadSavedRun();
          return;
        }
      }
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // sessão inválida: mostra a tela de entrar
  }
  screen = "auth";
  render();
}

void boot();
