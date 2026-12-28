// Partida: jogador humano, 7 robôs, loja, mão, campo, itens, ouro, corações e rodadas.

import { TOKEN_IDS, UNITS, UNIT_BY_ID } from "./catalog";
import {
  CLASSES,
  ITEMS,
  canEquip,
  itemRewardFor,
  makeFighter,
  makeRules,
  mergeTeam,
  rng,
  shuffle,
  simulate,
  statsFor,
  unitsForRules,
  type BattleResult,
  type ClassId,
  type ItemId,
  type MatchRules,
  type UnitDef,
  type UnitInst,
} from "./core";

export interface Player {
  id: string;
  name: string;
  human: boolean;
  hearts: number;
  alive: boolean;
  placement: number;
  field: UnitInst[];
  favClass?: ClassId; // classe que o robô tenta juntar
}

export interface RoundOutcome {
  human: { opponent: string; result: BattleResult; damageTaken: number } | null;
  notes: string[];
  eliminated: string[];
  finished: boolean;
  placement: number;
}

const START_HEARTS = 25;
export const FIELD_SIZE = 6;
export const HAND_SIZE = 7;
export const SHOP_SIZE = 5;
export const SELL_GOLD = 1;
export const REFRESH_COST = 1;
// Carta especial de fusão: não está no catálogo e só existe na mão.
export const PORTAL_ID = "portal";

// Ouro ao vender uma carta: ★ = 1, ★★ = 3, ★★★ = 9.
export function sellGoldFor(stars: number): number {
  return stars >= 3 ? 9 : stars === 2 ? 3 : SELL_GOLD;
}

// Ouro por rodada: rodada 1 = 5 🪙, depois sobe 1 por rodada até 12.
export function goldForRound(round: number): number {
  if (round <= 1) return 5;
  return Math.min(12, 2 + round);
}

// Custo do botão Atualizar: sempre 🪙1 em todas as rodadas.
export function refreshCostFor(_round: number): number {
  return REFRESH_COST;
}

// Limite de atualizações por rodada: na rodada 1 são 2, para o jogador
// montar o time e não torrar o ouro todo em atualizações. Depois, sem limite.
export function maxRefreshesFor(round: number): number {
  return round <= 1 ? 2 : Infinity;
}

// Nível da loja conforme a rodada (1 a 5).
export function shopLevel(round: number): number {
  if (round <= 1) return 1;
  if (round <= 3) return 2;
  if (round <= 5) return 3;
  if (round <= 7) return 4;
  return 5;
}

// Chance de cada nível de carta na loja, por nível da loja.
// Nv 1: só cartas Nv 1. Nv 2: Nv 1 e 2. ... Nv 5: Nv 1 a 5.
// Quanto maior o nível da loja, maior a chance de cada nível de carta.
export const SHOP_WEIGHTS: Record<number, number[]> = {
  1: [1],
  2: [0.75, 0.25],
  3: [0.55, 0.3, 0.15],
  4: [0.4, 0.31, 0.18, 0.11],
  5: [0.28, 0.32, 0.21, 0.12, 0.07],
};

export class Match {
  round = 0;
  gold = 0;
  shop: (string | null)[] = [];
  hand: UnitInst[] = [];
  items: ItemId[] = [];
  players: Player[];
  human: Player;
  nextUid = 1;
  seed: number;
  rand: () => number;
  finished = false;
  placement = 0;
  rules: MatchRules; // 3 classes, 3 raças e 1 neutra desta partida
  deck: string[] | null; // deck do jogador (fonte da loja); null = todas as cartas liberadas
  refreshesThisRound = 0; // atualizações feitas nesta rodada (ver maxRefreshesFor)
  playedThisRound = new Set<number>(); // uids que já dispararam Ao Jogar nesta rodada
  levelDraft: ItemId[] | null = null; // escolha de item pendente ao subir o nível da loja
  portalPending = 0; // Portais esperando espaço na mão
  portalOffer: { uid: number; choices: string[] } | null = null; // escolha do Portal aberta
  portalChoices = new Map<number, string[]>(); // opções sorteadas por Portal (não muda ao fechar/abrir)

  constructor(
    seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0,
    deck: string[] | null = null,
  ) {
    this.seed = seed >>> 0;
    this.rand = rng(this.seed);
    this.rules = makeRules(this.seed);
    this.deck = deck ? [...deck] : null;
    this.human = {
      id: "voce",
      name: "Você",
      human: true,
      hearts: START_HEARTS,
      alive: true,
      placement: 0,
      field: [],
    };
    this.players = [this.human];
    const names = ["Nina", "Téo", "Kaio", "Lia", "Rui", "Bia", "Davi"];
    for (let i = 0; i < names.length; i++) {
      this.players.push({
        id: "bot" + i,
        name: `${names[i]} (robô)`,
        human: false,
        hearts: START_HEARTS,
        alive: true,
        placement: 0,
        field: [],
        favClass: CLASSES[Math.floor(this.rand() * CLASSES.length)].id,
      });
    }
  }

  // Rodada 1 = 4 🪙, depois sobe 1 por rodada até 12.
  goldForRound(round: number): number {
    return goldForRound(round);
  }

  refreshCost(): number {
    return refreshCostFor(this.round);
  }

  // Pode atualizar a loja? Precisa de ouro e estar dentro do limite da rodada.
  canRefresh(): boolean {
    return this.gold >= this.refreshCost() && this.refreshesThisRound < maxRefreshesFor(this.round);
  }

  maxRefreshes(): number {
    return maxRefreshesFor(this.round);
  }

  // Escolhe 1 entre 3 itens ao subir o nível da loja.
  chooseLevelItem(itemId: string): boolean {
    if (!this.levelDraft) return false;
    const idx = this.levelDraft.indexOf(itemId as ItemId);
    if (idx < 0) return false;
    this.items.push(itemId as ItemId);
    this.levelDraft = null;
    return true;
  }

  // Nível da loja nesta rodada (1 a 5).
  shopLevel(): number {
    return shopLevel(this.round);
  }

  allowedCosts(round: number): number[] {
    const max = shopLevel(round);
    return Array.from({ length: max }, (_, i) => i + 1);
  }

  // Cartas liberadas nesta partida: as do deck (se houver) que respeitam as
  // regras da partida. Sem deck, ou se o deck não tiver nenhuma carta liberada,
  // usa todas as cartas liberadas.
  shopPool(): UnitDef[] {
    const avail = unitsForRules(this.rules);
    let base = avail;
    if (this.deck) {
      const inDeck = new Set(this.deck);
      const fromDeck = avail.filter((u) => inDeck.has(u.id));
      if (fromDeck.length > 0) base = fromDeck;
    }
    // Heróis neutros entram pela loja a partir do nível da carta (nunca no T1).
    const lvl = shopLevel(this.round);
    const heroes = UNITS.filter((u) => !!u.hero && u.cost <= lvl);
    const ids = new Set(base.map((u) => u.id));
    return [...base, ...heroes.filter((h) => !ids.has(h.id))];
  }

  rollShop(): (string | null)[] {
    const weights = SHOP_WEIGHTS[shopLevel(this.round)] ?? [1];
    const pool = this.shopPool();
    const out: (string | null)[] = [];
    for (let n = 0; n < SHOP_SIZE; n++) {
      let roll = this.rand();
      let cost = weights.length; // se sobrar, pega o nível mais alto liberado
      for (let k = 0; k < weights.length; k++) {
        if (roll < weights[k]) {
          cost = k + 1;
          break;
        }
        roll -= weights[k];
      }
      let candidates = pool.filter((u) => u.cost === cost);
      // o deck pode não ter cartas desse nível: desce até achar um nível com carta
      for (let c = cost - 1; c >= 1 && candidates.length === 0; c--) {
        candidates = pool.filter((u) => u.cost === c);
      }
      if (candidates.length === 0) candidates = pool;
      out.push(candidates[Math.floor(this.rand() * candidates.length)].id);
    }
    return out;
  }

  // Começa a próxima rodada: dá o ouro, sorteia a loja e monta os times dos robôs.
  // Ao subir o nível da loja, oferece 3 itens para escolher 1.
  startRound(): void {
    const prevLevel = shopLevel(this.round);
    this.round++;
    const newLevel = shopLevel(this.round);
    this.gold = this.goldForRound(this.round);
    this.refreshesThisRound = 0;
    this.playedThisRound.clear();
    this.shop = this.rollShop();
    if (newLevel > prevLevel) {
      // Máscara só entra na escolha se a classe Ladina estiver ativa na partida.
      const pool: ItemId[] = ITEMS
        .filter((it) => it.id !== "mascara" || this.rules.classes.includes("ladina"))
        .map((it) => it.id);
      shuffle(pool, this.rand);
      this.levelDraft = pool.slice(0, 3);
    } else {
      this.levelDraft = null;
    }
    this.portalOffer = null;
    this.flushPortals();
    for (const p of this.players) {
      if (!p.human && p.alive) p.field = this.botTeam(p.favClass, p.field);
    }
  }

  // Botão Atualizar: troca as cartas da loja por outras. Custa refreshCost().
  refresh(): boolean {
    if (!this.canRefresh()) return false;
    const cost = this.refreshCost();
    this.gold -= cost;
    this.refreshesThisRound++;
    this.shop = this.rollShop();
    return true;
  }

  private copiesOf(unitId: string, stars: number): number {
    return [...this.human.field, ...this.hand].filter((u) => u.unitId === unitId && u.stars === stars).length;
  }

  // Comprar manda a carta para a mão. Com a mão cheia, só cabe se a compra
  // completa uma fusão imediata (★ -> ★★ ou ★★ -> ★★★, mão + campo).
  private wouldFuseOnBuy(unitId: string): boolean {
    const copies1 = this.copiesOf(unitId, 1) + 1;
    if (copies1 >= 3) return true;
    return this.copiesOf(unitId, 2) + Math.floor(copies1 / 3) >= 3;
  }

  canBuy(index: number): boolean {
    const id = this.shop[index];
    if (!id) return false;
    const def = UNIT_BY_ID[id];
    if (def.cost > this.gold) return false;
    if (this.hand.length < HAND_SIZE) return true;
    return this.wouldFuseOnBuy(id);
  }

  buy(index: number): boolean {
    if (!this.canBuy(index)) return false;
    const id = this.shop[index]!;
    const def = UNIT_BY_ID[id];
    this.gold -= def.cost;
    this.shop[index] = null;
    this.hand.push({ uid: this.nextUid++, unitId: id, stars: 1 });
    this.mergeHuman();
    return true;
  }

  // Portal pendente entra na mão assim que houver espaço. Nunca é perdido.
  flushPortals(): void {
    while (this.portalPending > 0 && this.hand.length < HAND_SIZE) {
      this.portalPending--;
      this.hand.push({ uid: this.nextUid++, unitId: PORTAL_ID, stars: 1 });
    }
  }

  private grantPortal(): void {
    if (this.hand.length < HAND_SIZE) this.hand.push({ uid: this.nextUid++, unitId: PORTAL_ID, stars: 1 });
    else this.portalPending++;
  }

  // Junta 3 cópias iguais (mão + campo). A unidade mantida prefere estar no campo.
  // Cada evolução de estrela dá um item: Máscara (Ladina) ou Bônus.
  mergeHuman(): void {
    let changed = true;
    while (changed) {
      changed = false;
      const entries = [
        ...this.human.field.map((inst, idx) => ({ inst, where: "field" as const, idx })),
        ...this.hand.map((inst, idx) => ({ inst, where: "hand" as const, idx })),
      ];
      const groups = new Map<string, typeof entries>();
      for (const e of entries) {
        if (e.inst.stars >= 3) continue;
        if (e.inst.unitId === PORTAL_ID) continue; // Portal nunca funde nem vira estrela
        if (TOKEN_IDS.has(e.inst.unitId)) continue; // ficha invocada nunca funde
        const key = `${e.inst.unitId}:${e.inst.stars}`;
        const list = groups.get(key) ?? [];
        list.push(e);
        groups.set(key, list);
      }
      for (const list of groups.values()) {
        if (list.length < 3) continue;
        const sorted = [...list].sort((a, b) =>
          a.where === b.where ? a.idx - b.idx : a.where === "field" ? -1 : 1,
        );
        const keep = sorted[0];
        const remove = sorted.slice(1, 3);
        const rmField = new Set(remove.filter((r) => r.where === "field").map((r) => r.idx));
        const rmHand = new Set(remove.filter((r) => r.where === "hand").map((r) => r.idx));
        this.human.field = this.human.field.filter((_, i) => !rmField.has(i));
        this.hand = this.hand.filter((_, i) => !rmHand.has(i));
        keep.inst.stars = (keep.inst.stars + 1) as 2 | 3;
        // Fusão para ★★ dá um Portal no lugar do item; para ★★★ dá o item normal.
        if (keep.inst.stars === 2) this.grantPortal();
        else this.items.push(itemRewardFor(keep.inst.unitId, this.rand));
        changed = true;
        break;
      }
    }
    this.flushPortals();
  }

  // Vender carta da mão ou do campo: ★ = 1, ★★ = 3, ★★★ = 9. Portal não vende.
  sell(where: "hand" | "field", index: number): boolean {
    const arr = where === "hand" ? this.hand : this.human.field;
    const inst = arr[index];
    if (!inst || inst.unitId === PORTAL_ID || TOKEN_IDS.has(inst.unitId)) return false;
    arr.splice(index, 1);
    this.gold += sellGoldFor(inst.stars);
    this.flushPortals();
    return true;
  }

  // Abre a escolha do Portal: 1 entre 3 cartas elegíveis da partida.
  // Fechar e abrir de novo mostra as mesmas 3 cartas, em outra ordem (sem reroll).
  openPortal(handIndex: number): boolean {
    if (this.portalOffer) return false;
    const inst = this.hand[handIndex];
    if (!inst || inst.unitId !== PORTAL_ID) return false;
    // limpa escolhas de Portais que já saíram da mão
    for (const uid of [...this.portalChoices.keys()]) {
      if (!this.hand.some((u) => u.uid === uid && u.unitId === PORTAL_ID)) this.portalChoices.delete(uid);
    }
    let choices = this.portalChoices.get(inst.uid);
    if (!choices || choices.length === 0) {
      choices = this.rollPortalChoices();
      if (choices.length === 0) return false;
      this.portalChoices.set(inst.uid, [...choices]);
    } else {
      // mesma oferta, outra ordem
      const reordered = [...choices];
      shuffle(reordered, this.rand);
      if (reordered.join(",") === choices.join(",")) reordered.push(reordered.shift()!);
      choices = reordered;
    }
    this.portalOffer = { uid: inst.uid, choices: [...choices] };
    return true;
  }

  private rollPortalChoices(): string[] {
    const level = shopLevel(this.round);
    const weights = SHOP_WEIGHTS[level] ?? [1];
    const pool = this.shopPool().filter((u) => u.cost <= level);
    const choices: string[] = [];
    for (let n = 0; n < 3; n++) {
      const avail = pool.filter((u) => !choices.includes(u.id));
      if (avail.length === 0) break;
      let roll = this.rand();
      let cost = weights.length;
      for (let k = 0; k < weights.length; k++) {
        if (roll < weights[k]) {
          cost = k + 1;
          break;
        }
        roll -= weights[k];
      }
      let cands = avail.filter((u) => u.cost === cost);
      for (let c = cost - 1; c >= 1 && cands.length === 0; c--) {
        cands = avail.filter((u) => u.cost === c);
      }
      if (cands.length === 0) cands = avail;
      choices.push(cands[Math.floor(this.rand() * cands.length)].id);
    }
    return choices;
  }

  // Escolher a carta: o Portal é consumido; a carta entra na mão e funde na hora.
  choosePortal(cardId: string): boolean {
    if (!this.portalOffer || !this.portalOffer.choices.includes(cardId) || !UNIT_BY_ID[cardId]) return false;
    const uid = this.portalOffer.uid;
    const idx = this.hand.findIndex((u) => u.uid === uid && u.unitId === PORTAL_ID);
    if (idx < 0) {
      this.portalOffer = null;
      return false;
    }
    this.portalOffer = null;
    this.portalChoices.delete(uid);
    this.hand.splice(idx, 1);
    this.hand.push({ uid: this.nextUid++, unitId: cardId, stars: 1 });
    this.mergeHuman();
    return true;
  }

  // Fechar a escolha não consome o Portal.
  cancelPortal(): void {
    this.portalOffer = null;
  }

  // Arrastar da mão para um espaço do campo. Com campo cheio, troca com a carta do espaço.
  moveHandToField(handIdx: number, slot: number): boolean {
    const inst = this.hand[handIdx];
    if (!inst || inst.unitId === PORTAL_ID) return false;
    if (this.human.field.length >= FIELD_SIZE) {
      const other = this.human.field[slot];
      if (!other) return false;
      this.human.field[slot] = inst;
      this.hand[handIdx] = other;
      this.triggerOnPlay(inst);
      return true;
    }
    this.hand.splice(handIdx, 1);
    const at = Math.max(0, Math.min(slot, this.human.field.length));
    this.human.field.splice(at, 0, inst);
    this.flushPortals();
    this.triggerOnPlay(inst);
    return true;
  }

  // Aliado do campo com menor HP atual (para o Ao Jogar do Escudeiro).
  private lowestHpAlly(): UnitInst | null {
    let best: UnitInst | null = null;
    let bestHp = Infinity;
    for (const u of this.human.field) {
      const f = makeFighter(u);
      if (f.hp < bestHp) {
        bestHp = f.hp;
        best = u;
      }
    }
    return best;
  }

  // Ao Jogar: só dispara quando a carta sai da mão para o campo na preparação,
  // uma vez por rodada por carta. Tirar e pôr de novo não redispara.
  private triggerOnPlay(inst: UnitInst): void {
    if (this.playedThisRound.has(inst.uid)) return;
    const def = UNIT_BY_ID[inst.unitId];
    if (!def) return;
    const invocaJogando = !!def.invocar && def.invocar.trigger === "jogar";
    if (!def.aoJogar && !invocaJogando) return;
    this.playedThisRound.add(inst.uid);
    if (def.aoJogar === "gatuno") {
      inst.atkBuff = (inst.atkBuff ?? 0) + 1;
    } else if (def.aoJogar === "escudeiro") {
      const ally = this.lowestHpAlly();
      if (ally) {
        const items = ally.items ?? [];
        if (!items.includes("escudo")) ally.items = [...items, "escudo"];
      }
    } else if (def.aoJogar === "faisca") {
      inst.startDamage = 1;
    }
    if (invocaJogando && def.invocar) {
      if (this.human.field.length < FIELD_SIZE) {
        this.human.field.push({ uid: this.nextUid++, unitId: def.invocar.unitId, stars: inst.stars });
      }
    }
  }

  // Arrastar uma carta do campo para outro espaço: muda a ordem de ataque.
  moveFieldToSlot(from: number, slot: number): boolean {
    const inst = this.human.field[from];
    if (!inst) return false;
    this.human.field.splice(from, 1);
    const at = Math.max(0, Math.min(slot, this.human.field.length));
    this.human.field.splice(at, 0, inst);
    return true;
  }

  // Arrastar do campo de volta para a mão.
  moveFieldToHand(from: number): boolean {
    if (this.hand.length >= HAND_SIZE) return false;
    const inst = this.human.field[from];
    if (!inst || TOKEN_IDS.has(inst.unitId)) return false; // ficha não vai para a mão
    this.human.field.splice(from, 1);
    this.hand.push(inst);
    return true;
  }

  // Equipar item em uma unidade do campo. Máscara só serve em Ladina.
  equipItem(itemIdx: number, fieldIdx: number): boolean {
    const itemId = this.items[itemIdx];
    const inst = this.human.field[fieldIdx];
    if (!itemId || !inst) return false;
    if (!canEquip(itemId, inst.unitId)) return false;
    const owned = inst.items ?? [];
    if (owned.includes(itemId)) return false;
    inst.items = [...owned, itemId];
    this.items.splice(itemIdx, 1);
    return true;
  }

  // Time de robô: guarda o time das rodadas anteriores, gasta o ouro do round
  // comprando unidades (prefere cópias para evoluir estrela e a classe favorita).
  botTeam(fav?: ClassId, base: UnitInst[] = []): UnitInst[] {
    return botTeamFor(this.round, fav, base, this.rand, () => this.nextUid++, this.rules);
  }

  private applyDamage(p: Player, dmg: number): void {
    if (dmg <= 0) return;
    p.hearts = Math.max(0, p.hearts - dmg);
    if (p.hearts <= 0) p.alive = false;
  }

  // Emparelha os vivos, roda as lutas e devolve o que aconteceu.
  resolveRound(): RoundOutcome {
    const alive = this.players.filter((p) => p.alive);
    const order = [...alive];
    shuffle(order, this.rand);

    const pairs: { a: Player; b: Player; ghost: boolean }[] = [];
    let i = 0;
    for (; i + 1 < order.length; i += 2) {
      pairs.push({ a: order[i], b: order[i + 1], ghost: false });
    }
    if (i < order.length) {
      // número ímpar de vivos: o último luta contra uma cópia de outro time
      const solo = order[i];
      const others = alive.filter((p) => p !== solo);
      const ghostOf = others.length > 0 ? others[Math.floor(this.rand() * others.length)] : solo;
      pairs.push({ a: solo, b: ghostOf, ghost: true });
    }
    // o time do humano entra sempre como lado "a"
    for (const pr of pairs) {
      if (pr.b === this.human && !pr.ghost) {
        const t = pr.a;
        pr.a = pr.b;
        pr.b = t;
      }
    }

    const notes: string[] = [];
    let humanOut: RoundOutcome["human"] = null;
    const beforeAlive = new Set(alive);

    for (const pr of pairs) {
      const battleSeed = Math.floor(this.rand() * 0xffffffff) >>> 0;
      const res = simulate(pr.a.field, pr.b.field, battleSeed, this.round);
      if (pr.a === this.human) {
        for (const u of this.human.field) if (u.startDamage) u.startDamage = 0;
      }

      if (pr.a === this.human) {
        const label = pr.ghost ? `${pr.b.name} (cópia)` : pr.b.name;
        humanOut = {
          opponent: label,
          result: res,
          damageTaken: res.winner === "b" ? res.damage : 0,
        };
      }

      if (pr.ghost) {
        // cópia venceu: só quem lutou contra ela perde corações
        if (res.winner === "b") this.applyDamage(pr.a, res.damage);
        if (pr.a !== this.human && res.winner === "b") {
          notes.push(`R${this.round} · ${pr.a.name} perdeu para a cópia de ${pr.b.name} (-${res.damage} ❤)`);
        } else if (pr.a !== this.human && res.winner === "a") {
          notes.push(`R${this.round} · ${pr.a.name} venceu a cópia de ${pr.b.name}`);
        }
      } else {
        const loser = res.winner === "a" ? pr.b : res.winner === "b" ? pr.a : null;
        if (loser) this.applyDamage(loser, res.damage);
        if (pr.a !== this.human && pr.b !== this.human) {
          if (loser) {
            const winnerName = res.winner === "a" ? pr.a.name : pr.b.name;
            notes.push(`R${this.round} · ${winnerName} venceu ${loser.name} (-${res.damage} ❤)`);
          } else {
            notes.push(`R${this.round} · ${pr.a.name} e ${pr.b.name} empataram`);
          }
        }
      }
    }

    const aliveAfter = this.players.filter((p) => p.alive);
    const eliminated = [...beforeAlive].filter((p) => !p.alive);
    const place = aliveAfter.length + 1;
    for (const p of eliminated) {
      p.placement = place;
      notes.push(`R${this.round} · ${p.name} ficou sem corações e saiu (#${place})`);
    }

    if (!this.human.alive) {
      this.placement = place;
      this.finished = true;
    } else if (aliveAfter.length === 1) {
      this.placement = 1;
      this.finished = true;
    }

    return {
      human: humanOut,
      notes,
      eliminated: eliminated.map((p) => p.name),
      finished: this.finished,
      placement: this.placement,
    };
  }
}

// Poder simples de uma unidade (para escolhas do robô e para desempate no torneio).
export function unitPower(inst: UnitInst): number {
  const def = UNIT_BY_ID[inst.unitId];
  const s = statsFor(def, inst.stars);
  const kw = def.keywords.reduce((n, k) => n + (k === "provocar" ? 1 : 2), 0);
  return s.atk + s.hp + kw + inst.stars;
}

// Monta o time de um robô para a rodada: guarda as 4 unidades mais fortes do time
// anterior e gasta o ouro do round comprando unidades (prefere cópias para evoluir
// estrela e a classe favorita).
// Deck de um robô: 10 cartas liberadas pelas regras (3 de Nv 1, 3 de Nv 2,
// 2 de Nv 3, 1 de Nv 4 e 1 de Nv 5), metade delas da classe favorita quando dá.
export function botDeckFor(rules: MatchRules, fav: ClassId | undefined, rand: () => number): string[] {
  const avail = unitsForRules(rules);
  const deck: string[] = [];
  const want: [number, number][] = [[1, 3], [2, 3], [3, 2], [4, 1], [5, 1]];
  for (const [cost, n] of want) {
    const pool = avail.filter((u) => u.cost === cost);
    if (pool.length === 0) continue;
    const favPool = fav ? pool.filter((u) => u.cls === fav) : [];
    for (let i = 0; i < n; i++) {
      const src = favPool.length > 0 && rand() < 0.5 ? favPool : pool;
      deck.push(src[Math.floor(rand() * src.length)].id);
    }
  }
  return deck;
}

export function botTeamFor(
  round: number,
  fav: ClassId | undefined,
  base: UnitInst[],
  rand: () => number,
  nextUid: () => number,
  rules?: MatchRules,
  deck?: string[] | null,
): UnitInst[] {
  let budget = goldForRound(round);
  const maxCost = shopLevel(round);
  const allowed = rules ? unitsForRules(rules) : UNITS;
  const deckSet = deck && deck.length > 0 ? new Set(deck) : null;
  const fromDeck = deckSet ? allowed.filter((u) => deckSet.has(u.id)) : allowed;
  const poolAll = (fromDeck.length > 0 ? fromDeck : allowed).filter((u) => u.cost <= maxCost);
  // Rodadas 1 a 3: robô não evolui estrela e o time fica no tamanho do ouro.
  // Assim a força dele acompanha o nível da loja e a do jogador no começo.
  const early = round <= 3;
  let team: UnitInst[] = [...base].sort((a, b) => unitPower(b) - unitPower(a)).slice(0, 4);
  let guard = 0;
  let buys = 0;
  while (budget > 0 && guard++ < 40 && buys < 8) {
    const affordable = poolAll.filter((u) => u.cost <= budget);
    if (affordable.length === 0) break;
    const dupPool = affordable.filter((u) => team.some((t) => t.unitId === u.id && t.stars < 3));
    const favPool = fav ? affordable.filter((u) => u.cls === fav) : [];
    const roll = rand();
    let pool = affordable;
    if (!early && dupPool.length > 0 && roll < 0.35) pool = dupPool;
    else if (favPool.length > 0 && roll < 0.75) pool = favPool;
    const topCost = Math.max(...pool.map((u) => u.cost));
    const preferStrong = rand() < 0.65;
    const tier = preferStrong ? pool.filter((u) => u.cost === topCost) : pool;
    const pick = tier[Math.floor(rand() * tier.length)];
    team.push({ uid: nextUid(), unitId: pick.id, stars: 1 });
    if (!early) team = mergeTeam(team);
    budget -= pick.cost;
    buys++;
  }
  if (!early) team = mergeTeam(team);
  const maxUnits = early ? Math.min(FIELD_SIZE, 3 + round) : FIELD_SIZE;
  while (team.length > maxUnits) {
    let wi = 0;
    for (let k = 1; k < team.length; k++) {
      if (unitPower(team[k]) < unitPower(team[wi])) wi = k;
    }
    team.splice(wi, 1);
  }
  return team;
}
