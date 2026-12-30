// Verificação rápida do núcleo do jogo, sem navegador.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { CATALOG, TOKEN_UNITS, UNITS, UNIT_BY_ID } from "../src/catalog";
import {
  ABILITY_TEXT,
  CLASSES,
  CLASS_BY_ID,
  DRAFT_RACES,
  ITEM_BY_ID,
  RACE_BY_ID,
  RACES,
  RARITY_ORDER,
  adjacentSlots,
  fieldAdjacencies,
  isAvailable,
  makeFighter,
  makeRules,
  mergeTeam,
  pickHealTarget,
  simulate,
  statsFor,
  synergiesFor,
  synergyBonusFor,
  synergyPanelFor,
  unitsForRules,
  type ClassId,
  type ItemId,
  type RaceId,
  type UnitInst,
} from "../src/core";
import { AVATAR_ART_IDS, AVATAR_ART_PREFIX, NAV_ICONS, UNIT_ART, avatarArtFile, avatarArtValue } from "../src/art";
import { BOT_GOLD_CAP, BOT_GOLD_CAP_FROM_ROUND, FIELD_SIZE, HAND_SIZE, ITEM_TRAY_CAP, Match, PORTAL_DISCARD_GOLD, PORTAL_ID, REFRESH_COST, SELL_GOLD, SHOP_CARD_COST, SHOP_WEIGHTS, UNIT_ITEMS_CAP, UPGRADE_BASE_COST, botTeamFor, fightNeedsItemReminder, goldForRound, playNeedsConfirm, sellGoldFor, upgradeCostFor } from "../src/game";
import {
  GROUP_ROUNDS,
  GROUP_SIZE,
  LIVES,
  POINTS_DRAW,
  POINTS_WIN,
  QUALIFY_PER_GROUP,
  Tournament,
  restoreTournamentState,
  saveTournamentState,
} from "../src/tournament";
import {
  BOOSTER_COST,
  START_COINS,
  DEFAULT_MMR,
  MIN_MMR,
  applyMmrOnce,
  applyResultOnce,
  coinReward,
  isTop4Placement,
  levelForXp,
  mmrDeltaForPlacement,
  normalizeMmr,
  levelProgress,
  validAvatar,
  validateNickname,
  validatePin,
  validateUsername,
  xpForLevel,
  xpReward,
} from "../src/account";
import {
  RULES_VERSION,
  capGhostTeam,
  ghostCopies,
  ghostPortalFreeCopies,
  isGhostEligible,
  isGhostTeamAllowed,
  maxGhostCopiesForRound,
  maxGhostCopiesForTeam,
  maxGhostStarsForRound,
  maxGhostUnitsForRound,
  pickGhostCandidate,
  sanitizeTeam,
  type GhostCandidate,
  type GhostDrawContext,
} from "../src/ghosts";
import {
  VEILS,
  VEIL_BY_ID,
  VEIL_DRAFT_SIZE,
  isVeilId,
  veilDraftForSeed,
  validateVeils,
} from "../src/veils";
import {
  BOOSTER_SIZE,
  DECK_SIZE,
  FRAGMENTS_PER_RARITY,
  MAX_DECK_COPIES,
  emptyFragments,
  isProvisionalCard,
  normalizeCollection,
  normalizeFragments,
  openBooster,
  ownedCount,
  starterCollection,
  starterDeck,
  validateDeck,
} from "../src/collection";

function assert(cond: unknown, msg: string): void {
  if (!cond) {
    console.error("FALHOU:", msg);
    process.exit(1);
  }
}

// 1) fusão de 3 iguais e de 9 iguais; item da unidade mantida continua
let team: UnitInst[] = [
  { uid: 1, unitId: "broto", stars: 1, items: ["forca"] },
  { uid: 2, unitId: "broto", stars: 1 },
  { uid: 3, unitId: "broto", stars: 1 },
  { uid: 4, unitId: "lobo", stars: 1 },
];
team = mergeTeam(team);
assert(team.length === 2, "3 copias viram 1");
const mergedBroto = team.find((u) => u.unitId === "broto")!;
assert(mergedBroto.stars === 2, "sobe para 2 estrelas");
assert((mergedBroto.items ?? []).includes("forca"), "item da unidade mantida continua");
assert(statsFor(UNIT_BY_ID["broto"], 2).atk === UNIT_BY_ID["broto"].atk * 2, "atk dobra com 2 estrelas");
assert(statsFor(UNIT_BY_ID["broto"], 3).hp === UNIT_BY_ID["broto"].hp * 4, "hp quadruplica com 3 estrelas");

let nine: UnitInst[] = Array.from({ length: 9 }, (_, i) => ({ uid: i + 1, unitId: "broto", stars: 1 as const }));
const merged = mergeTeam(nine);
assert(merged.length === 1 && merged[0].stars === 3, "9 copias viram 1 de 3 estrelas");

// 2) níveis 1..5 e sinergias
assert([1, 2, 3, 4, 5].every((l) => UNITS.some((u) => u.cost === l)), "ha unidades de nivel 1 a 5");

// Faísca (ladina/elfo) + Gatuno (ladina/humano): ativa só a classe Ladina.
const twoLadinas: UnitInst[] = [
  { uid: 1, unitId: "faisca", stars: 1 },
  { uid: 2, unitId: "gatuno", stars: 1 },
];
assert(
  synergiesFor(twoLadinas).find((s) => s.kind === "classe" && s.id === "ladina")!.tier === 0,
  "2 ladinas ativam sinergia",
);
const rSyn = simulate(twoLadinas, [{ uid: 9, unitId: "tartaruga", stars: 1 }], 5, 1);
assert(rSyn.startA[0].atk === UNIT_BY_ID["faisca"].atk + 2, "sinergia ladina soma +2 atk");
const rSolo = simulate([{ uid: 1, unitId: "faisca", stars: 1 }], [{ uid: 9, unitId: "tartaruga", stars: 1 }], 5, 1);
assert(rSolo.startA[0].atk === UNIT_BY_ID["faisca"].atk, "1 ladina nao ativa sinergia");

// raças, mercenário neutro
assert(
  UNITS.every((u) =>
    u.id === "mercenario" || u.hero ? u.cls === null && u.race === null : u.cls !== null && u.race !== null,
  ),
  "toda carta tem classe e raca, menos o mercenario e os herois",
);
assert(UNITS.filter((u) => !u.hero && u.cls === null).length === 1, "so 1 carta neutra comum (mercenario)");
const twoElfos: UnitInst[] = [
  { uid: 1, unitId: "faisca", stars: 1 }, // ladina/elfo
  { uid: 2, unitId: "broto", stars: 1 }, // feiticeira/elfo
];
const synElf = synergiesFor(twoElfos);
assert(synElf.find((s) => s.kind === "raca" && s.id === "elfo")!.tier === 0, "2 elfos ativam sinergia de raca");
assert(synElf.find((s) => s.kind === "classe" && s.id === "ladina")!.tier === -1, "classes diferentes nao ativam classe");
const rElf = simulate(twoElfos, [{ uid: 9, unitId: "tartaruga", stars: 1 }], 5, 1);
assert(
  rElf.startA[0].atk === UNIT_BY_ID["faisca"].atk + 1 && rElf.startA[0].hp === UNIT_BY_ID["faisca"].hp + 2,
  "sinergia elfo soma +1 atk e +2 hp",
);
const mercs: UnitInst[] = [
  { uid: 1, unitId: "mercenario", stars: 1 },
  { uid: 2, unitId: "mercenario", stars: 1 },
];
assert(synergiesFor(mercs).every((s) => s.count === 0), "mercenario neutro nao conta para sinergia");

// loja por nível: Nv 1 só Nv 1; Nv 2 mistura Nv 1 e 2; ... Nv 5 mistura Nv 1 a 5
const costsByLevel: Record<number, Set<number>> = {};
for (const lvl of [1, 2, 3, 4, 5]) {
  const g = new Match(77 + lvl);
  g.shopLvl = lvl; // v1.3.9: o nivel da loja e manual
  for (let n = 0; n < 80; n++) {
    for (const id of g.rollShop()) {
      const cost = UNIT_BY_ID[id!].cost;
      assert(cost <= lvl, `loja Nv ${lvl} nao vende carta Nv ${cost}`);
      let set = costsByLevel[lvl];
      if (!set) {
        set = new Set();
        costsByLevel[lvl] = set;
      }
      set.add(cost);
    }
  }
}
assert([...costsByLevel[1]].join(",") === "1", "loja Nv 1 so vende cartas Nv 1");
for (const lvl of [2, 3, 4, 5]) {
  assert(costsByLevel[lvl].has(lvl), `loja Nv ${lvl} vende cartas Nv ${lvl}`);
  assert(costsByLevel[lvl].size === lvl, `loja Nv ${lvl} mistura cartas Nv 1 a ${lvl}`);
}
assert(
  SHOP_WEIGHTS[5][4] < SHOP_WEIGHTS[5][3] &&
    SHOP_WEIGHTS[5][3] < SHOP_WEIGHTS[5][2] &&
    SHOP_WEIGHTS[5][4] < SHOP_WEIGHTS[5][0],
  "Nv 5 e o mais raro na loja Nv 5",
);
assert(SHOP_WEIGHTS[3][1] > SHOP_WEIGHTS[2][1] && SHOP_WEIGHTS[4][1] > SHOP_WEIGHTS[3][1], "chance do Nv 2 sobe com o nivel da loja");
assert(SHOP_WEIGHTS[4][2] > SHOP_WEIGHTS[3][2] && SHOP_WEIGHTS[5][2] > SHOP_WEIGHTS[4][2], "chance do Nv 3 sobe com o nivel da loja");

// botão Atualizar custa sempre 1; rodada 1 com 3 de ouro e sem limite por rodada
const gShop = new Match(9);
gShop.startRound();
assert(REFRESH_COST === 1 && gShop.gold === 3 && gShop.refreshCost() === 1, "atualizar custa 1 e a rodada 1 comeca com 3");
assert(
  gShop.refresh() && gShop.gold === 2 && gShop.shop.every((id) => id !== null && UNIT_BY_ID[id].cost === 1),
  "atualizar troca a loja e gasta 1 na rodada 1",
);
assert(gShop.canRefresh() && gShop.refresh() && gShop.gold === 1, "segunda atualizacao na rodada 1");
assert(gShop.canRefresh() && gShop.refresh() && gShop.gold === 0, "terceira atualizacao na rodada 1 sem limite");
assert(!gShop.canRefresh() && !gShop.refresh() && gShop.gold === 0, "sem ouro nao atualiza");

// artes do usuário usadas pelas cartas: só as duas novas dos ursos
const artIds = new Set(UNITS.filter((u) => u.art).map((u) => u.art!));
assert(artIds.size === 2 && artIds.has("urso") && artIds.has("ursozinho"), "so as artes novas dos ursos aparecem em cartas");
for (const art of artIds) {
  const ok = ["png", "jpg", "webp"].some((ext) => existsSync(`public/assets/units/${art}.${ext}`));
  assert(ok, `arquivo da arte ${art} existe`);
}
for (const old of ["faisca", "ladina", "lobo", "garca", "raposa"]) {
  assert(!UNITS.some((u) => u.art === old), `nenhuma carta usa a arte antiga ${old}`);
  assert(!["png", "jpg", "webp"].some((ext) => existsSync(`public/assets/units/${old}.${ext}`)), `arquivo antigo ${old} removido`);
}

const fMask = makeFighter({ uid: 1, unitId: "ladina", stars: 1, items: ["mascara"] });
assert(
  fMask.atk === UNIT_BY_ID["ladina"].atk + 2 && fMask.keywords.includes("vampiro"),
  "mascara soma +2 atk e vampiro",
);

// 3) mão, campo, ordem, venda, itens
const m = new Match(42);
m.startRound();
assert(m.round === 1 && m.gold === 3, "comeca com 3 de ouro");

m.gold = 20;
m.shop = ["faisca", "faisca", "faisca", "lobo", "lobo"];
assert(m.buy(0) && m.hand.length === 1 && m.human.field.length === 0, "compra vai para a mao");
assert(m.buy(1) && m.hand.length === 2, "segunda compra na mao");
assert(m.buy(2) && m.hand.length === 2 && m.hand[0].stars === 2, "terceira copia funde na mao");
assert(
  m.hand.some((u) => u.unitId === PORTAL_ID) && m.items.length === 0,
  "fusao para 2 estrelas cria Portal no lugar do item",
);

const goldBefore = m.gold;
const pIdx = m.hand.findIndex((u) => u.unitId === PORTAL_ID);
assert(pIdx >= 0 && m.openPortal(pIdx), "portal abre escolha");
assert(!m.sell("hand", pIdx), "portal nao vende");
const pPick = m.portalOffer!.choices[0];
assert(m.choosePortal(pPick), "escolhe carta do portal");
const pCardIdx = m.hand.findIndex((u) => u.unitId === pPick);
assert(
  pCardIdx >= 0 && m.sell("hand", pCardIdx) && m.gold === goldBefore + SELL_GOLD && SELL_GOLD === 1,
  "vender carta da 1 de ouro",
);
const fIdx = m.hand.findIndex((u) => u.unitId === "faisca" && u.stars === 2);
assert(fIdx >= 0 && m.sell("hand", fIdx) && m.gold === goldBefore + 4, "vender carta de 2 estrelas da 3 de ouro");

m.gold = 20;
m.shop = ["lobo", "broto", "pedrinha", null, null];
m.buy(0);
m.buy(1);
m.buy(2);
assert(m.moveHandToField(2, 0), "move para o campo");
assert(m.moveHandToField(0, 0), "move para antes");
assert(m.moveHandToField(0, 5), "move para o fim");
assert(
  m.human.field.map((u) => u.unitId).join(",") === "lobo,pedrinha,broto",
  "ordem do campo escolhida",
);
assert(m.moveFieldToSlot(2, 0) && m.human.field.map((u) => u.unitId).join(",") === "broto,lobo,pedrinha", "reordena campo");
assert(m.moveFieldToHand(1) && m.human.field.length === 2 && m.hand[0].unitId === "lobo", "carta volta para a mao");

// itens: Máscara só em Ladina; Bônus em qualquer uma
m.items.push("mascara");
m.items.push("forca");
const forcaIdx = m.items.indexOf("forca");
assert(m.equipItem(forcaIdx, 0), "bonus equipa em qualquer unidade");
const brotoF = makeFighter(m.human.field[0]);
assert(brotoF.atk === UNIT_BY_ID["broto"].atk + 3, "bonus de forca soma +3 atk");
const maskIdx = m.items.indexOf("mascara");
assert(!m.equipItem(maskIdx, 0), "mascara nao equipa em feiticeira");
m.shop = ["faisca", null, null, null, null];
m.buy(0);
const faiscaHand = m.hand.findIndex((u) => u.unitId === "faisca");
assert(m.moveHandToField(faiscaHand, 0), "poe ladina no campo");
const maskIdx2 = m.items.indexOf("mascara");
assert(m.equipItem(maskIdx2, 0), "mascara equipa em ladina");
const faiscaF = makeFighter(m.human.field[0]);
assert(
  faiscaF.atk === UNIT_BY_ID["faisca"].atk + 2 && faiscaF.keywords.includes("vampiro"),
  "mascara aplicada na ladina",
);
assert(ITEM_BY_ID["mascara"].onlyClass === "ladina", "mascara e item de ladina");

// mão cheia bloqueia compra; vender libera
const m2 = new Match(7);
m2.startRound();
assert(m2.gold === 3, "outra partida tambem comeca com 3");
m2.gold = 100;
const ids7 = ["broto", "pedrinha", "asa", "musgo", "faisca", "lobo", "tartaruga"];
for (let k = 0; k < HAND_SIZE; k++) {
  m2.shop = [ids7[k], null, null, null, null];
  assert(m2.buy(0), "compra cabe na mao " + k);
}
assert(m2.hand.length === HAND_SIZE, "mao cheia");
m2.shop = [ids7[6], null, null, null, null];
assert(!m2.canBuy(0) && !m2.buy(0), "mao cheia bloqueia compra");
assert(m2.sell("hand", 0) && m2.canBuy(0), "vender libera espaco na mao");

// 4) combate determinístico, ordem esquerda -> direita, sem loop infinito
const A: UnitInst[] = [
  { uid: 1, unitId: "urso", stars: 1 },
  { uid: 2, unitId: "asa", stars: 2 },
];
const B: UnitInst[] = [
  { uid: 3, unitId: "tartaruga", stars: 1 },
  { uid: 4, unitId: "faisca", stars: 1 },
];
const r1 = simulate(A, B, 12345, 3);
const r2 = simulate(A, B, 12345, 3);
assert(JSON.stringify(r1) === JSON.stringify(r2), "mesma semente gera a mesma luta");
assert(["a", "b", "draw"].includes(r1.winner), "vencedor valido");
assert(r1.steps.length > 0 && r1.steps.every((s) => !s.text.includes("NaN")), "log sem NaN");
assert(r1.startA.length === 2 && r1.startB.length === 2, "estado inicial existe");

const rOrder = simulate(
  [
    { uid: 1, unitId: "tartaruga", stars: 1 },
    { uid: 2, unitId: "tartaruga", stars: 1 },
    { uid: 3, unitId: "tartaruga", stars: 1 },
  ],
  [{ uid: 9, unitId: "baleia", stars: 1 }],
  3,
  1,
);
const aAttackers = rOrder.steps.filter((s) => s.hit.side === "a" && !s.text.startsWith("Sinergia ")).map((s) => s.hit.attacker);
assert(aAttackers[0] === 1 && aAttackers[1] === 2 && aAttackers[2] === 3, "ataque da esquerda para a direita");

// time vazio perde
const rEmpty = simulate([], [{ uid: 1, unitId: "broto", stars: 1 }], 1, 1);
assert(rEmpty.winner === "b" && rEmpty.damage >= 1, "time vazio perde e leva dano");

// vampiro x vampiro não faz loop infinito
const rMirror = simulate(
  [{ uid: 1, unitId: "musgo", stars: 1 }],
  [{ uid: 2, unitId: "musgo", stars: 1 }],
  1,
  1,
);
assert(rMirror.steps.length <= 60, "luta travada para no limite de golpes");

// 5) partidas completas com um jogador simples (compra para a mão, arruma o campo, equipa itens)
const places: number[] = [];
const rounds: number[] = [];
const TOTAL = 300;
const power = (u: UnitInst): number => {
  if (u.unitId === PORTAL_ID) return -1;
  const s = statsFor(UNIT_BY_ID[u.unitId], u.stars);
  let bonus = 0;
  for (const id of u.items ?? []) bonus += (ITEM_BY_ID[id].atk ?? 0) + (ITEM_BY_ID[id].hp ?? 0);
  return s.atk + s.hp + bonus;
};
// Usa todos os Portais da mão, escolhendo a primeira carta da oferta.
const usePortals = (g: Match): void => {
  for (let guard = 0; guard < 30; guard++) {
    const pi = g.hand.findIndex((u) => u.unitId === PORTAL_ID);
    if (pi < 0) break;
    if (!g.portalOffer && !g.openPortal(pi)) break;
    const pick = g.portalOffer?.choices[0];
    if (!pick || !g.choosePortal(pick)) {
      g.cancelPortal();
      break;
    }
  }
};
for (let n = 0; n < TOTAL; n++) {
  const g = new Match(1000 + n);
  g.startRound();
  let guard = 0;
  while (!g.finished && guard++ < 100) {
    let bought = true;
    while (bought) {
      bought = false;
      const opts = g.shop
        .map((id, i) => ({ id, i, cost: id ? UNIT_BY_ID[id].cost : 99 }))
        .filter((o) => o.id && g.canBuy(o.i))
        .sort((x, y) => y.cost - x.cost);
      if (opts.length > 0) bought = g.buy(opts[0].i);
    }
    usePortals(g);
    // põe na mão -> campo
    while (g.human.field.length < FIELD_SIZE && g.hand.some((u) => u.unitId !== PORTAL_ID)) {
      g.moveHandToField(g.hand.findIndex((u) => u.unitId !== PORTAL_ID), g.human.field.length);
    }
    // campo cheio: troca a pior do campo pela melhor da mão
    if (g.human.field.length === FIELD_SIZE && g.hand.some((u) => u.unitId !== PORTAL_ID)) {
      for (let tries = 0; tries < 3 && g.hand.some((u) => u.unitId !== PORTAL_ID); tries++) {
        let bi = g.hand.findIndex((u) => u.unitId !== PORTAL_ID);
        for (let k = 0; k < g.hand.length; k++) {
          if (g.hand[k].unitId !== PORTAL_ID && power(g.hand[k]) > power(g.hand[bi])) bi = k;
        }
        let wi = 0;
        for (let k = 1; k < g.human.field.length; k++) {
          if (power(g.human.field[k]) < power(g.human.field[wi])) wi = k;
        }
        if (power(g.hand[bi]) <= power(g.human.field[wi])) break;
        g.moveHandToField(bi, wi);
      }
    }
    const sellIdx = g.hand.findIndex((u) => u.unitId !== PORTAL_ID);
    if (g.hand.length >= HAND_SIZE && sellIdx >= 0) g.sell("hand", sellIdx);
    // equipa itens
    for (let k = g.items.length - 1; k >= 0; k--) {
      const id = g.items[k];
      const def = ITEM_BY_ID[id];
      const fi = g.human.field.findIndex((u) => {
        const c = UNIT_BY_ID[u.unitId].cls;
        return (!def.onlyClass || def.onlyClass === c) && !(u.items ?? []).includes(id);
      });
      if (fi >= 0) g.equipItem(k, fi);
    }
    const out = g.resolveRound();
    assert(out.human !== null, "o humano vivo sempre tem batalha");
    if (g.finished) break;
    g.startRound();
  }
  assert(g.finished && g.placement >= 1 && g.placement <= 8, "partida termina com colocacao valida");
  places.push(g.placement);
  rounds.push(g.round);
}

const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const wins = places.filter((p) => p === 1).length;
console.log(
  `check ok: ${TOTAL} partidas | vitorias ${wins} (${((100 * wins) / TOTAL).toFixed(1)}%) | colocacao media ${avg(places).toFixed(2)} | rodadas medias ${avg(rounds).toFixed(1)}`,
);
console.log(
  "colocacoes:",
  [1, 2, 3, 4, 5, 6, 7, 8].map((p) => `#${p}:${places.filter((x) => x === p).length}`).join(" "),
);

// 6) palavras-chave novas: Reviver e Último suspiro
{
  // Broto (1/2, Reviver) contra Gatuno (2/1): Broto sempre vence (volta com 1❤ se cair).
  let sawRevive = false;
  for (let seed = 1; seed <= 20; seed++) {
    const rRev = simulate(
      [{ uid: 1, unitId: "broto", stars: 1 }],
      [{ uid: 2, unitId: "gatuno", stars: 1 }],
      seed,
      1,
    );
    assert(rRev.winner === "a", "Reviver faz o Broto vencer o Gatuno");
    if (rRev.steps.some((s) => s.text.includes("revive"))) sawRevive = true;
  }
  assert(sawRevive, "Reviver aparece no log");
  const revBroto = makeFighter({ uid: 3, unitId: "curandeira", stars: 1 });
  assert(revBroto.keywords.includes("reviver"), "Curandeira tem Reviver");

  let sawSigh = false;
  for (let seed = 1; seed <= 40; seed++) {
    const rr = simulate(
      [{ uid: 1, unitId: "musgo", stars: 1 }],
      [{ uid: 2, unitId: "ursozinho", stars: 1 }],
      seed,
      1,
    );
    if (rr.steps.some((s) => s.text.includes("último suspiro"))) sawSigh = true;
    assert(rr.steps.length <= 60, "luta com ultimo suspiro para no limite");
  }
  assert(sawSigh, "Último suspiro aparece no log");
  const sigItem = ITEM_BY_ID["suspiro"];
  assert(!!sigItem && sigItem.keyword === "ultimo_suspiro", "item de Último suspiro existe");
  const revItem = ITEM_BY_ID["reviver"];
  assert(!!revItem && revItem.keyword === "reviver", "item de Reviver existe");
}

// 7) conta: nível por XP e XP de torneio
{
  assert(levelForXp(0) === 1, "conta comeca no nivel 1");
  assert(levelForXp(100) === 2 && levelForXp(400) === 3, "nivel sobe com XP");
  assert(xpForLevel(2) === 100 && levelProgress(150).level === 2, "progresso de nivel");
  assert(xpForLevel(1) === 0 && levelProgress(0).need === 100, "nivel 1 comeca em 0 XP e precisa de 100");
  const base = xpReward(16);
  const camp = xpReward(1);
  assert(base === 30, "16o ganha 30 XP (minimo maior que zero)");
  assert(camp === 200, "campeao ganha 200 XP");
  assert(validateUsername("ab") !== null && validateUsername("coruja_azul") === null, "validacao de usuario");
  assert(validateNickname("a") !== null && validateNickname("Mestre") === null, "validacao de apelido");
  assert(validatePin("12") !== null && validatePin("1234") === null, "validacao de PIN");
  assert(validAvatar("🦊") && !validAvatar("x"), "validacao de avatar");
}

// 8) torneio: 2 grupos de 8, pontos 3/1/0, top 4 de cada grupo, fase de vidas com 3 vidas
{
  const tt = new Tournament(123, { nickname: "Teste", avatar: "🦊", level: 1 });
  assert(tt.groups.A.length === GROUP_SIZE && tt.groups.B.length === GROUP_SIZE, "2 grupos de 8");
  assert(tt.entrants.length === 16 && tt.human.group === "A", "16 jogadores e humano no grupo A");
  assert(
    tt.schedule.A.length === GROUP_ROUNDS && tt.schedule.B.length === GROUP_ROUNDS,
    "7 rodadas em cada grupo",
  );
  const seenA = new Set<string>();
  for (const round of tt.schedule.A) {
    const players = new Set<number>();
    for (const [a, b] of round) {
      players.add(a);
      players.add(b);
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      assert(!seenA.has(key), "cada par do grupo se enfrenta so 1 vez");
      seenA.add(key);
    }
    assert(players.size === GROUP_SIZE, "todos do grupo jogam em cada rodada");
  }
  assert(seenA.size === (GROUP_SIZE * (GROUP_SIZE - 1)) / 2, "turno unico completo no grupo");
  assert(POINTS_WIN === 3 && POINTS_DRAW === 1 && LIVES === 3, "pontos 3/1/0 e 3 vidas");
  assert(QUALIFY_PER_GROUP === 4, "top 4 de cada grupo passam");

  tt.startNextRound();
  assert(tt.phase === "grupos" && tt.groupRound === 1, "torneio comeca na fase de grupos");
  assert(tt.pairings.length === 8 && tt.humanOpponent() !== null, "8 lutas por rodada e humano luta");
  const f1 = tt.resolveHumanFight();
  assert(f1.phase === "grupos" && f1.pointsGained !== 2, "vitoria 3, empate 1, derrota 0");
  assert(
    tt.groups.A.reduce((s, e) => s + e.wins + e.draws + e.losses, 0) === 8,
    "cada jogador do grupo A tem 1 luta na rodada 1",
  );

  // simula torneios completos com um jogador simples
  const tPlaces: number[] = [];
  const tRounds: number[] = [];
  const TTOTAL = 100;
  let tChamps = 0;
  for (let n = 0; n < TTOTAL; n++) {
    const t = new Tournament(7000 + n, { nickname: "Teste", avatar: "🦊", level: 1 });
    t.startNextRound();
    let guard = 0;
    let checkedLives = false;
    while (!t.finished && guard++ < 80) {
      autoPlay(t.match);
      const opp = t.humanOpponent();
      const beforePoints = t.human.points;
      const beforeLives = t.human.lives;
      const wasGroup = t.phase === "grupos";
      const out = t.resolveHumanFight();
      assert(out.opponent !== null, "humano sempre tem adversario");
      if (wasGroup && !t.finished) {
        const gained = t.human.points - beforePoints;
        assert(gained === 0 || gained === 1 || gained === 2 || gained === 3, "pontos validos");
        assert(
          out.result!.winner === "a" ? gained === POINTS_WIN : out.result!.winner === "draw" ? gained === POINTS_DRAW : gained === 0,
          "pontos batem com o resultado",
        );
      }
      if (out.phase === "vidas") {
        if (!checkedLives && t.human.alive) {
          // na primeira rodada da fase de vidas o humano ainda tem 3 vidas (ou perdeu 1)
          assert(t.human.lives >= 2, "fase de vidas comeca com 3 vidas");
          checkedLives = true;
        }
        if (out.result && out.phase === "vidas" && !t.finished) {
          const lost = out.result.winner === "b" ? 1 : 0;
          assert(beforeLives - t.human.lives === lost, "perder na fase de vidas tira 1 vida");
        }
      }
      assert(opp !== null, "adversario existe");
      if (!t.finished) t.startNextRound();
    }
    assert(t.finished, "torneio termina");
    assert(t.placement >= 1 && t.placement <= 16, "colocacao do torneio valida");
    assert(
      t.humanQualified ? t.placement <= 8 : t.placement >= 9,
      "colocacao bate com a fase (1-8 vidas, 9-16 grupos)",
    );
    if (t.humanChampion) {
      assert(t.placement === 1 && t.champion === t.human, "campeao fica em 1o");
      tChamps++;
    }
    tPlaces.push(t.placement);
    tRounds.push(t.match.round);
  }
  const avgT = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  const top8 = tPlaces.filter((p) => p <= 8).length;
  console.log(
    `torneio ok: ${TTOTAL} torneios | titulos ${tChamps} (${((100 * tChamps) / TTOTAL).toFixed(1)}%) | chegou a fase de vidas ${top8} (${((100 * top8) / TTOTAL).toFixed(1)}%) | colocacao media ${avgT(tPlaces).toFixed(2)} | rodadas medias ${avgT(tRounds).toFixed(1)}`,
  );
}

// 9) raridade, boosters de 6 cartas, coleção, deck e regras da partida (3 classes, 3 raças, 1 neutra)
{
  for (const u of UNITS) assert(RARITY_ORDER.includes(u.rarity), `raridade valida em ${u.id}`);
  assert(
    RARITY_ORDER.every((r) => UNITS.some((u) => u.rarity === r)),
    "as 4 raridades aparecem em cartas",
  );

  const col = starterCollection();
  assert(starterDeck().length === DECK_SIZE, "deck inicial tem 10 cartas");
  assert(validateDeck(starterDeck(), col) === null, "deck inicial e valido");
  assert(validateDeck(starterDeck().slice(0, 9), col) !== null, "deck com 9 cartas e invalido");
  assert(DECK_SIZE === 10 && MAX_DECK_COPIES === 3, "limites do deck");
  const overCopies = [...starterDeck().slice(0, 9), ...Array(4).fill("pica")];
  void overCopies;
  const fourFaisca = [...starterDeck().filter((id) => id !== "faisca").slice(0, 7), "faisca", "faisca", "faisca", "faisca"];
  assert(validateDeck(fourFaisca, col) !== null, "4 copias da mesma carta e invalido");
  const noOwn = [...starterDeck().slice(0, 9), "tita"];
  assert(validateDeck(noOwn, starterCollection()) !== null, "carta que nao tem na colecao nao entra no deck");

  const rngBooster = (() => {
    let a = 12345;
    return () => {
      a = (a * 1103515245 + 12345) % 2147483648;
      return a / 2147483648;
    };
  })();
  const seenRarity = new Set<string>();
  for (let n = 0; n < 200; n++) {
    const cards = openBooster(rngBooster);
    assert(cards.length === BOOSTER_SIZE && BOOSTER_SIZE === 6, "booster tem 6 cartas");
    assert(cards.every((id) => !!UNIT_BY_ID[id]), "cartas do booster existem");
    const rar = cards.map((id) => UNIT_BY_ID[id].rarity);
    assert(
      rar.slice(0, 3).every((r) => r === "comum") &&
        rar.slice(3, 5).every((r) => r === "rara") &&
        ["rara", "epica", "lendaria"].includes(rar[5]),
      "booster = 3 comuns + 2 raras + 1 especial",
    );
    for (const r of rar) seenRarity.add(r);
  }
  assert(seenRarity.has("rara") && seenRarity.has("epica") && seenRarity.has("lendaria"), "especial pode ser rara, epica ou lendaria");
  assert(BOOSTER_COST > 0 && START_COINS >= BOOSTER_COST, "conta comeca com moedas para booster");
  assert(coinReward(16) === 50, "moedas de participacao (16o)");
  assert(coinReward(1) === 300, "campeao ganha 300 moedas");

  // regras da partida: 3 das 4 classes e 3 das 5 raças com draft
  for (let s = 1; s <= 100; s++) {
    const rules = makeRules(s);
    assert(rules.classes.length === 3 && new Set(rules.classes).size === 3, "3 classes por partida");
    assert(rules.races.length === 3 && new Set(rules.races).size === 3, "3 racas por partida");
    assert(UNIT_BY_ID[rules.neutralId] && UNIT_BY_ID[rules.neutralId].cls === null, "1 carta neutra por partida");
    const pool = unitsForRules(rules);
    assert(pool.every((u) => isAvailable(u, rules)), "carta da partida respeita as regras");
    const neutrals = pool.filter((u) => u.cls === null);
    assert(neutrals.length === 1 && neutrals[0].id === rules.neutralId, "so a neutra sorteada entra");
    assert(
      pool.every((u) => u.cls === null || rules.classes.includes(u.cls)),
      "classe fora das 3 nao entra",
    );
    assert(pool.every((u) => u.race === null || rules.races.includes(u.race)), "raca fora das 3 nao entra");
    for (const cost of [1, 2, 3, 4, 5]) {
      assert(pool.some((u) => u.cost === cost), `todo custo ${cost} tem carta em qualquer combinacao de regras`);
    }
  }
  // todas as combinacoes de 3 classes (4) x 3 racas de draft (C(5,3) = 10) = 40
  const allClasses: ClassId[] = ["ladina", "guardiao", "feiticeira", "fera"];
  const allRaces: RaceId[] = DRAFT_RACES.map((r) => r.id);
  assert(allRaces.length === 5, "5 racas de draft (undead ativo)");
  assert(allRaces.includes("undead"), "undead entra no draft");
  let combos = 0;
  for (let sc = 0; sc < 4; sc++) {
    for (let r1 = 0; r1 < allRaces.length; r1++) {
      for (let r2 = r1 + 1; r2 < allRaces.length; r2++) {
        for (let r3 = r2 + 1; r3 < allRaces.length; r3++) {
          const rules = {
            classes: allClasses.filter((_, i) => i !== sc),
            races: [allRaces[r1], allRaces[r2], allRaces[r3]],
            neutralId: "mercenario",
          };
          for (const cost of [1, 2, 3, 4, 5]) {
            assert(unitsForRules(rules).some((u) => u.cost === cost), "combinacao de regras tem todos os custos");
          }
          combos++;
        }
      }
    }
  }
  assert(combos === 40, "40 combinacoes de regras (3 de 5 racas x 3 de 4 classes)");

  // loja da partida vende so cartas do deck que respeitam as regras
  const deck = starterDeck();
  const gDeck = new Match(321, deck);
  gDeck.startRound();
  assert(gDeck.shopPool().length > 0, "pool da loja nao e vazio");
  for (let r = 1; r <= 14; r++) {
    gDeck.round = r;
    for (const id of gDeck.rollShop()) {
      assert(id && (deck.includes(id) || !!UNIT_BY_ID[id].hero), "loja com deck so vende cartas do deck e herois");
      assert(isAvailable(UNIT_BY_ID[id], gDeck.rules) || !!UNIT_BY_ID[id].hero, "loja so vende carta liberada pelas regras");
    }
  }
  assert(gDeck.rules.classes.length === 3 && gDeck.rules.races.length === 3, "partida guarda as regras");

  // torneio com deck: loja, torneio e bots funcionam do inicio ao fim
  let tDeckChamps = 0;
  for (let n = 0; n < 20; n++) {
    const t = new Tournament(9000 + n, { nickname: "Deck", avatar: "🦊", level: 1 }, starterDeck());
    t.startNextRound();
    let guard = 0;
    while (!t.finished && guard++ < 80) {
      assert(
        t.match.shop.every(
          (id) =>
            id === null ||
            !!UNIT_BY_ID[id].hero ||
            (starterDeck().includes(id) && isAvailable(UNIT_BY_ID[id], t.match.rules)),
        ),
        "loja do torneio com deck so vende cartas do deck liberadas e herois",
      );
      autoPlay(t.match);
      const out = t.resolveHumanFight();
      assert(out.opponent !== null, "humano sempre tem adversario");
      if (!t.finished) t.startNextRound();
    }
    assert(t.finished && t.placement >= 1 && t.placement <= 16, "torneio com deck termina bem");
    if (t.humanChampion) tDeckChamps++;
  }
  assert(tDeckChamps >= 0, "torneios com deck simularam");

  // fragmentos: um valor por raridade, todos positivos e crescentes
  assert(RARITY_ORDER.every((r) => FRAGMENTS_PER_RARITY[r] > 0), "toda raridade tem fragmentos");
  assert(
    FRAGMENTS_PER_RARITY.comum < FRAGMENTS_PER_RARITY.rara &&
      FRAGMENTS_PER_RARITY.rara < FRAGMENTS_PER_RARITY.epica &&
      FRAGMENTS_PER_RARITY.epica < FRAGMENTS_PER_RARITY.lendaria,
    "raridade maior da mais fragmentos",
  );
  const fr0 = normalizeFragments(undefined);
  assert(RARITY_ORDER.every((r) => fr0[r] === 0), "fragmentos vazios comecam em zero");
  const fr1 = normalizeFragments({ comum: 5, rara: -3, epica: "x", lendaria: 40.9, lixo: 99 });
  assert(fr1.comum === 5 && fr1.rara === 0 && fr1.epica === 0 && fr1.lendaria === 40, "normalizeFragments limpa valores ruins");
  assert(emptyFragments().lendaria === 0, "emptyFragments zera tudo");
  // recompensa maxima com limites do servidor (7 rodadas de grupo, 40 de vidas)
  const maxXp = xpReward(1);
  const maxCoins = coinReward(1);
  assert(maxXp === 200 && maxCoins === 300, "recompensa maxima e a do 1o lugar (200 XP, 300 moedas)");

  // partidas assincronas: limpeza do time salvo e troca do adversario
  const st = sanitizeTeam([
    { unitId: "lobo", stars: 9, items: ["forca", "forca", "item_falso"] },
    { unitId: "carta_falsa", stars: 1 },
    { unitId: "urso", stars: 0, items: "x" },
    "lixo",
    { unitId: "faisca", stars: 2 },
    { unitId: "broto", stars: 1 },
    { unitId: "asa", stars: 1 },
    { unitId: "gatuno", stars: 1 },
  ]);
  assert(st.length === 6, "time salvo tem no maximo 6 unidades");
  assert(st[0].unitId === "lobo" && st[0].stars === 3 && (st[0].items ?? []).length === 1, "limpa estrelas e itens do time salvo");
  assert(st.every((u, i) => u.uid === i + 1), "uids do time salvo sao renumerados");
  assert(st[1].unitId === "urso" && st[1].stars === 1 && (st[1].items ?? []).length === 0, "stars invalidas viram 1 e itens ruins somem");
  assert(sanitizeTeam(null).length === 0 && sanitizeTeam([{ unitId: "x" }]).length === 0, "time invalido vira vazio");
  const stTok = sanitizeTeam([
    { unitId: "ficha_esqueleto", stars: 1 },
    { unitId: "ficha_broto", stars: 1 },
    { unitId: "faisca", stars: 1 },
  ]);
  assert(stTok.length === 1 && stTok[0].unitId === "faisca", "sanitizeTeam rejeita fichas invocadas (ficha_esqueleto)");
  const capTok = capGhostTeam(
    [
      { uid: 1, unitId: "ficha_esqueleto", stars: 3 },
      { uid: 2, unitId: "faisca", stars: 1 },
    ],
    10,
  );
  assert(capTok.length === 1 && capTok[0].unitId === "faisca", "capGhostTeam remove fichas invocadas");

  // torneio: applyGhost troca o time do adversario desta rodada
  const tg = new Tournament(4242, { nickname: "Teste", avatar: "🦊", level: 1 }, starterDeck());
  tg.startNextRound();
  assert(tg.humanGhost() === null, "sem time salvo o adversario e robo");
  const oppBot = tg.humanOpponent()!;
  assert(oppBot !== null && !oppBot.human, "humano tem adversario robo na rodada 1");
  const ghostTeam = sanitizeTeam([
    { unitId: "muralha", stars: 3 },
    { unitId: "paladino", stars: 3 },
    { unitId: "cometa", stars: 3 },
  ]);
  assert(!tg.applyGhost({ nickname: "X", avatar: "🦊", level: 1, round: 9, team: ghostTeam }), "ghost de outra rodada e recusado");
  assert(!tg.applyGhost({ nickname: "X", avatar: "🦊", level: 1, round: 1, team: [] }), "ghost vazio e recusado");
  assert(tg.applyGhost({ nickname: "Nina Real", avatar: "🦊", level: 7, round: 1, team: ghostTeam }), "ghost da rodada atual e aceito");
  assert(
    tg.humanGhost()?.nickname === "Nina Real" && tg.humanOpponent()!.ghost?.team.length === maxGhostUnitsForRound(1),
    "ghost fica no adversario e e limitado ao teto da rodada",
  );
  assert(
    tg.humanOpponent()!.ghost!.team.every((u) => u.stars <= maxGhostStarsForRound(1) && (u.items ?? []).length === 0),
    "ghost antigo tem estrelas e itens limitados na rodada 1",
  );
  const outGhost = tg.resolveHumanFight();
  assert(outGhost.opponent !== null, "luta contra o time salvo acontece");
  // o robo continua na tabela do grupo (o ghost so muda o time da luta)
  assert(tg.entrants.includes(outGhost.opponent!), "adversario do ghost continua sendo o robo do grupo");
  assert(outGhost.opponent!.ghost !== undefined, "adversario guarda o ghost da rodada");
  // na rodada seguinte o ghost nao vale mais
  if (!tg.finished) {
    tg.startNextRound();
    assert(tg.humanGhost() === null, "ghost vale so para a rodada em que foi aplicado");
  }
  console.log(`deck/boosters ok: ${UNITS.filter((u) => u.rarity === "comum").length} comuns, ${UNITS.filter((u) => u.rarity === "rara").length} raras, ${UNITS.filter((u) => u.rarity === "epica").length} epicas, ${UNITS.filter((u) => u.rarity === "lendaria").length} lendarias | 20 torneios com deck inicial | ${tDeckChamps} titulos`);
}

// Jogador do check: sobe loja, compra, congela cópias para trio, usa Portal,
// arruma o campo e equipa itens.
function autoPlay(g: Match): void {
  // Sobe a loja quando sobra ouro depois de guardar 3 para comprar.
  for (let n = 0; n < 2 && g.shopLevel() < 5 && g.gold >= g.upgradeCost() + SHOP_CARD_COST; n++) {
    if (!g.upgradeShop()) break;
    if (g.levelDraft && g.levelDraft.length > 0) g.chooseLevelItem(g.levelDraft[0]);
  }
  if (g.levelDraft && g.levelDraft.length > 0) g.chooseLevelItem(g.levelDraft[0]);
  let bought = true;
  while (bought) {
    bought = false;
    const opts = g.shop
      .map((id, i) => ({ id, i, cost: id ? UNIT_BY_ID[id].cost : 99 }))
      .filter((o) => o.id && g.canBuy(o.i))
      .sort((x, y) => y.cost - x.cost);
    if (opts.length > 0) bought = g.buy(opts[0].i);
  }
  usePortals(g);
  while (g.human.field.length < FIELD_SIZE && g.hand.some((u) => u.unitId !== PORTAL_ID)) {
    g.moveHandToField(g.hand.findIndex((u) => u.unitId !== PORTAL_ID), g.human.field.length);
  }
  if (g.human.field.length === FIELD_SIZE && g.hand.some((u) => u.unitId !== PORTAL_ID)) {
    for (let tries = 0; tries < 3 && g.hand.some((u) => u.unitId !== PORTAL_ID); tries++) {
      let bi = g.hand.findIndex((u) => u.unitId !== PORTAL_ID);
      for (let k = 0; k < g.hand.length; k++) {
        if (g.hand[k].unitId !== PORTAL_ID && power(g.hand[k]) > power(g.hand[bi])) bi = k;
      }
      let wi = 0;
      for (let k = 1; k < g.human.field.length; k++) {
        if (power(g.human.field[k]) < power(g.human.field[wi])) wi = k;
      }
      if (power(g.hand[bi]) <= power(g.human.field[wi])) break;
      g.moveHandToField(bi, wi);
    }
  }
  const sellIdx = g.hand.findIndex((u) => u.unitId !== PORTAL_ID);
  if (g.hand.length >= HAND_SIZE && sellIdx >= 0) g.sell("hand", sellIdx);
  for (let k = g.items.length - 1; k >= 0; k--) {
    const id = g.items[k];
    const def = ITEM_BY_ID[id];
    const fi = g.human.field.findIndex((u) => {
      const c = UNIT_BY_ID[u.unitId].cls;
      return (!def.onlyClass || def.onlyClass === c) && !(u.items ?? []).includes(id);
    });
    if (fi >= 0) g.equipItem(k, fi);
  }
  // Sem ouro para comprar agora: congela cópia da loja que forma trio (2 iguais no campo/mão).
  if (g.gold < SHOP_CARD_COST) {
    for (let i = 0; i < g.shop.length; i++) {
      const id = g.shop[i];
      if (!id || g.frozen[i]) continue;
      const have = [...g.human.field, ...g.hand].filter((u) => u.unitId === id && u.stars === 1).length;
      if (have === 2) g.toggleFreeze(i);
    }
  }
}

// 7) v1.3.0: level-up draft, heróis e adjacência
{
  const g = new Match(555);
  g.startRound();
  assert(g.levelDraft === null && g.shopLevel() === 1, "rodada 1 nao oferece item de nivel");
  g.gold = 20;
  assert(g.upgradeShop() && g.shopLevel() === 2, "Subir loja sobe para o Nv 2");
  assert(Array.isArray(g.levelDraft) && g.levelDraft.length === 3, "subir o nivel da loja oferece 3 itens");
  const pick = g.levelDraft![0];
  const itemsBefore = g.items.length;
  assert(!g.chooseLevelItem("item_falso") && g.items.length === itemsBefore, "item fora da escolha e recusado");
  assert(g.chooseLevelItem(pick) && g.items.length === itemsBefore + 1 && g.levelDraft === null, "escolhe 1 item e fecha a escolha");
  assert(!g.chooseLevelItem(pick), "sem escolha pendente nao escolhe de novo");
  assert(g.upgradeShop() && g.shopLevel() === 3 && !!g.levelDraft && g.levelDraft.length === 3, "subir para Nv 3 oferece 3 itens");

  // salvar/restaurar guarda a escolha pendente e as atualizações
  const tSave = new Tournament(4321, { nickname: "Save", avatar: "🦊", level: 1 }, starterDeck());
  tSave.startNextRound();
  tSave.match.gold = 20;
  assert(tSave.match.upgradeShop(), "torneio sobe a loja manualmente");
  assert(tSave.match.levelDraft !== null, "torneio guarda escolha pendente");
  tSave.match.refresh();
  const st = saveTournamentState(tSave);
  const tr = restoreTournamentState(JSON.parse(JSON.stringify(st)));
  assert(!!tr && tr.match.levelDraft?.length === 3 && tr.match.refreshesThisRound === 1 && tr.match.shopLevel() === 2, "restaura escolha pendente, nivel da loja e atualizacoes");
}
{
  const heroes = UNITS.filter((u) => u.hero);
  assert(heroes.length === 3 && heroes.every((h) => h.cls === null && h.race === null && !!h.hero && !!h.rarity), "3 herois neutros com rarity");
  assert(heroes.some((h) => h.hero!.role === "ativa") && heroes.some((h) => h.hero!.role === "passiva"), "herois ativos e passivos");
  const rVento = simulate([{ uid: 1, unitId: "hero_vento", stars: 1 }], [{ uid: 2, unitId: "tartaruga", stars: 1 }], 7, 3);
  assert(rVento.steps.length > 0 && rVento.steps[0].text.includes("Rajada de Vento"), "hero_vento usa a habilidade no inicio do combate");
  assert(rVento.startA[0].atk === UNIT_BY_ID["hero_vento"].atk + 1 && rVento.startA[0].hp === UNIT_BY_ID["hero_vento"].hp - 1, "hero_vento paga 1 de vida e ganha +1 atk");
  const rSombra = simulate([{ uid: 1, unitId: "hero_sombra", stars: 1 }, { uid: 2, unitId: "faisca", stars: 1 }], [{ uid: 3, unitId: "tartaruga", stars: 1 }], 7, 4);
  assert(rSombra.steps[0].text.includes("Reviver"), "hero_sombra concede Reviver");
  assert(rSombra.startA.some((f) => f.keywords.includes("reviver")), "reviver aplicado na abertura");
  const rForja = simulate([{ uid: 1, unitId: "hero_forja", stars: 1 }, { uid: 2, unitId: "faisca", stars: 1 }], [{ uid: 3, unitId: "tartaruga", stars: 1 }], 7, 3);
  assert(rForja.steps[0].text.includes("Escudo"), "hero_forja concede Escudo");
  const gh = new Match(556);
  gh.startRound();
  assert(!gh.shopPool().some((u) => !!u.hero), "sem herois no T1");
  gh.shopLvl = 4;
  assert(gh.shopPool().some((u) => u.id === "hero_vento"), "herois entram na loja a partir do Nv 3");
}
{
  const t1: UnitInst[] = [{ uid: 1, unitId: "faisca", stars: 1 }, { uid: 2, unitId: "gatuno", stars: 1 }];
  assert(fieldAdjacencies(t1).length === 0, "adjacencia nao ativa no T1");
  const alto: UnitInst[] = [{ uid: 1, unitId: "urso", stars: 1 }, { uid: 2, unitId: "garca", stars: 1 }];
  assert(fieldAdjacencies(alto).length === 1 && fieldAdjacencies(alto)[0].a === 0 && fieldAdjacencies(alto)[0].b === 1, "adjacencia pronta para Nv 3+");
  const herois: UnitInst[] = [{ uid: 1, unitId: "hero_vento", stars: 1 }, { uid: 2, unitId: "urso", stars: 1 }];
  assert(fieldAdjacencies(herois).length === 0, "heroi fica fora da adjacencia");
  assert(adjacentSlots(0).join(",") === "1" && adjacentSlots(5).join(",") === "4", "vizinhos dos espacos do campo");
}
console.log("v1.3.0 ok: level-up draft, herois e adjacencia");

// 8) v1.3.2: filtro da Mascara no draft, nerf da Forja, assassino e sinergia Feiticeira
{
  let seedNoLadina = -1;
  for (let s = 1; s < 500; s++) {
    if (!makeRules(s).classes.includes("ladina")) {
      seedNoLadina = s;
      break;
    }
  }
  assert(seedNoLadina > 0, "existe partida sem Ladina");
  const gn = new Match(seedNoLadina);
  let sawMask = false;
  for (let n = 0; n < 20; n++) {
    const g = new Match(seedNoLadina + n * 104729);
    if (makeRules(g.seed).classes.includes("ladina")) continue;
    g.startRound();
    g.gold = 20;
    g.upgradeShop();
    if (g.levelDraft?.includes("mascara")) sawMask = true;
  }
  assert(!sawMask, "mascara fora do draft sem Ladina");
  let sawMaskOn = false;
  for (let n = 0; n < 60 && !sawMaskOn; n++) {
    const gl = new Match(seedNoLadina + n * 7919);
    if (!makeRules(gl.seed).classes.includes("ladina")) continue;
    gl.startRound();
    gl.gold = 20;
    gl.upgradeShop();
    if (gl.levelDraft?.includes("mascara")) sawMaskOn = true;
  }
  assert(sawMaskOn, "mascara pode entrar no draft com Ladina ativa");
  const aDef = UNIT_BY_ID["assassino"];
  const lDef = UNIT_BY_ID["lua"];
  assert(
    aDef.atk !== lDef.atk || aDef.hp !== lDef.hp || aDef.keywords.join() !== lDef.keywords.join(),
    "assassino e lua diferentes",
  );
  const synW = synergiesFor([
    { uid: 1, unitId: "broto", stars: 1 },
    { uid: 2, unitId: "garca", stars: 1 },
  ]);
  const witch = synW.find((s) => s.kind === "classe" && s.id === "feiticeira")!;
  assert(
    witch.tier === 0 && !witch.tiers[0].grant?.includes("vampiro") && (witch.tiers[0].atk ?? 0) > 0,
    "sinergia feiticeira soma ataque em vez de vampiro",
  );
  const rForja1 = simulate(
    [
      { uid: 1, unitId: "hero_forja", stars: 1 },
      { uid: 2, unitId: "faisca", stars: 1 },
      { uid: 3, unitId: "asa", stars: 1 },
    ],
    [{ uid: 4, unitId: "tartaruga", stars: 1 }],
    11,
    3,
  );
  assert(rForja1.startA.filter((f) => f.escudo).length === 1, "forja da Escudo a 1 aliado");
}
console.log("v1.3.2 ok: mascara no draft, forja, assassino e feiticeira");

// 9) v1.3.3: resultado gravado uma vez (idempotente), loja exata no save e save antigo compatível
{
  const t = new Tournament(2468, { nickname: "Save", avatar: "🦊", level: 1 }, starterDeck());
  t.startNextRound();
  autoPlay(t.match);
  const shopBefore = [...t.match.shop];
  const st0 = saveTournamentState(t);
  const tr0 = restoreTournamentState(JSON.parse(JSON.stringify(st0)))!;
  assert(tr0.match.shop.join(",") === shopBefore.join(","), "retomar mantem a loja exata (sem rerolar)");
  const out1 = t.resolveHumanFight();
  const st1: any = JSON.parse(JSON.stringify(saveTournamentState(t)));
  assert(
    st1.resolved && st1.resolved.round === 1 && st1.resolved.winner === out1.result!.winner,
    "save guarda o resultado da rodada atual",
  );
  const raw = JSON.stringify(st1);
  for (const k of ['"rarity"', '"atk"', '"hp"', '"cls"', '"race"', '"steps"']) {
    assert(!raw.includes(k), `save nao guarda ${k}`);
  }
  const pts = t.human.points;
  const w = t.human.wins;
  const l = t.human.losses;
  const lives = t.human.lives;
  const out2 = t.resolveHumanFight();
  assert(out2.result === out1.result && out2.pointsGained === out1.pointsGained, "resolver de novo devolve o mesmo resultado");
  assert(
    t.human.points === pts && t.human.wins === w && t.human.losses === l && t.human.lives === lives,
    "resolver de novo nao conta vitoria/derrota em dobro",
  );
  const tr1 = restoreTournamentState(st1)!;
  assert(tr1.resolved && tr1.resolved.round === 1 && tr1.resolved.winner === out1.result!.winner, "restaura rodada resolvida");
  assert(tr1.match.shop.join(",") === shopBefore.join(","), "restaura loja exata da rodada resolvida");
  assert(tr1.human.points === t.human.points && tr1.human.wins === t.human.wins, "placar restaurado igual ao gravado");
  const out3 = tr1.resolveHumanFight();
  assert(out3.result === null && out3.pointsGained === out1.pointsGained, "rodada resolvida nao reluta depois de restaurar");
  assert(
    tr1.human.points === pts && tr1.human.wins === w && tr1.human.losses === l && tr1.human.lives === lives,
    "restaurar e resolver de novo nao muda o placar",
  );
  tr1.startNextRound();
  assert(tr1.resolved === null && tr1.match.round === 2, "avancar de rodada limpa o resultado");
  const st2: any = JSON.parse(JSON.stringify(saveTournamentState(tr1)));
  assert(st2.resolved === null, "save da rodada seguinte nao tem resultado");
  delete st2.resolved;
  const trOld = restoreTournamentState(st2)!;
  assert(!!trOld && trOld.resolved === null && trOld.match.shop.join(",") === tr1.match.shop.join(","), "save antigo sem resolved restaura sem quebrar");
  delete st2.match.refreshes;
  delete st2.match.levelDraft;
  delete st2.match.deck;
  assert(!!restoreTournamentState(st2), "save antigo minimo restaura");
  const bad = { ...st1, resolved: { round: 99, phase: "x", winner: "z" } };
  const trBad = restoreTournamentState(bad);
  assert(
    !!trBad && trBad.resolved === null && trBad.match.round === st1.match.round && trBad.match.gold === st1.match.gold,
    "resolved invalido nao apaga o save (salva o resto)",
  );
}
console.log("v1.3.3 ok: resultado gravado uma vez, loja exata e save antigo");

// 10) v1.3.4: catálogo único de cartas (unidade -> variantes de raridade)
{
  // ID duplicado de unidade
  const unitIds = new Set<string>();
  for (const u of CATALOG) {
    assert(!unitIds.has(u.id), `id de unidade duplicado: ${u.id}`);
    unitIds.add(u.id);
    assert(u.variants.length > 0, `unidade sem variantes: ${u.id}`);
  }
  // unidade com classe/raca valida (neutro so no mercenario e nos herois)
  for (const u of CATALOG) {
    const isHero = u.variants.some((v) => !!v.hero);
    const neutral = u.cls === null && u.race === null;
    const raceOk =
      u.race !== null &&
      (!!RACE_BY_ID[u.race] || RACES.some((r) => r.id === u.race && r.draft === false));
    const validPair = u.cls !== null && !!CLASS_BY_ID[u.cls] && raceOk;
    if (u.race !== null && !RACE_BY_ID[u.race]) {
      assert(isProvisionalCard(u.race), `unidade com raca fora do draft: ${u.id}`);
    }
    assert((neutral && (u.id === "mercenario" || isHero)) || validPair, `unidade sem classe/raca valida: ${u.id}`);
  }
  // variantes: id unico, unidade dona existente, base com o id da unidade; hoje so a base existe
  const variantIds = new Set<string>();
  let variantCount = 0;
  for (const u of CATALOG) {
    assert(u.variants.length === 1, `${u.id} so tem a variante base nesta versao`);
    for (const v of u.variants) {
      variantCount++;
      assert(!variantIds.has(v.id), `id de carta duplicado: ${v.id}`);
      variantIds.add(v.id);
      assert(unitIds.has(v.unitId), `variante ${v.id} aponta para unidade inexistente: ${v.unitId}`);
      assert(v.unitId === u.id && v.id === u.id, `variante base ${v.id} fora da unidade ${u.id}`);
      assert(RARITY_ORDER.includes(v.rarity), `raridade invalida em ${v.id}`);
      assert(v.atk > 0 && v.hp > 0 && v.cost >= 1 && v.cost <= 5, `stats invalidos em ${v.id}`);
    }
  }
  assert(UNITS.length === variantCount && Object.keys(UNIT_BY_ID).length === variantCount + TOKEN_UNITS.length, "UNITS vem do catalogo");
  for (const u of CATALOG) {
    const v = u.variants[0];
    const def = UNIT_BY_ID[v.id];
    assert(
      !!def && def.cls === u.cls && def.race === u.race && def.rarity === v.rarity && def.atk === v.atk && def.hp === v.hp,
      `${v.id} igual ao catalogo`,
    );
  }
  // nenhum outro modulo define classe/raca/stats de carta fora do catalogo
  const files = ["server.ts", ...readdirSync("src").filter((f) => f.endsWith(".ts")).map((f) => `src/${f}`)].filter(
    (f) => f !== "src/catalog.ts",
  );
  const classRace = /\b(?:cls|race)\s*:\s*"(?:ladina|guardiao|feiticeira|fera|elfo|humano|anao|besta)"/;
  for (const file of files) {
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, i) => {
      const stats = /\bcost\s*:\s*\d/.test(line) && /\batk\s*:\s*\d/.test(line) && /\bhp\s*:\s*\d/.test(line);
      assert(!classRace.test(line) && !stats, `${file}:${i + 1} define carta fora do catalogo`);
    });
  }
  // Asa de Brisa, Urso Jovem e Urso de Geada: classe/raca iguais em editor, colecao, loja e batalha
  const byUnit = new Map(CATALOG.map((u) => [u.id, u]));
  for (const [id, cls, race] of [
    ["asa", "fera", "besta"],
    ["ursozinho", "guardiao", "besta"],
    ["urso", "guardiao", "besta"],
  ] as const) {
    const entry = byUnit.get(id);
    const def = UNIT_BY_ID[id];
    const f = makeFighter({ uid: 1, unitId: id, stars: 1 });
    assert(!!entry && entry.cls === cls && entry.race === race, `${id} no catalogo`);
    assert(!!def && def.cls === cls && def.race === race, `${id} no editor/colecao/loja`);
    assert(f.cls === cls && f.race === race, `${id} na batalha`);
  }
}
console.log(`v1.3.4 ok: catalogo unico com ${CATALOG.length} unidades e ${UNITS.length} variantes base`);

// 11) v1.3.5: mão de 7, compra com mão cheia, Portal e venda por estrelas
{
  assert(HAND_SIZE === 7, "mao tem 7 espacos");
  const fillers = ["broto", "pedrinha", "asa", "musgo", "lobo", "tartaruga", "cabra"];

  // Mão cheia + compra sem fusão: bloqueia sem descontar ouro e mantém o slot
  const mFull = new Match(11);
  mFull.startRound();
  mFull.gold = 20;
  mFull.hand = fillers.map((id, k) => ({ uid: 100 + k, unitId: id, stars: 1 as const }));
  mFull.shop = ["urso", null, null, null, null];
  assert(mFull.hand.length === HAND_SIZE && !mFull.canBuy(0), "mao cheia bloqueia compra sem fusao");
  assert(
    !mFull.buy(0) && mFull.gold === 20 && mFull.shop[0] === "urso" && mFull.hand.length === HAND_SIZE,
    "compra bloqueada nao gasta ouro nem vende slot",
  );

  // Mão cheia + compra que completa 3x ★ -> ★★: permite, desconta 1 vez e cria Portal
  const mFuse = new Match(12);
  mFuse.startRound();
  mFuse.gold = 20;
  mFuse.hand = [
    { uid: 1, unitId: "faisca", stars: 1 },
    { uid: 2, unitId: "faisca", stars: 1 },
    ...fillers.slice(0, 5).map((id, k) => ({ uid: 10 + k, unitId: id, stars: 1 as const })),
  ];
  mFuse.shop = ["faisca", null, null, null, null];
  assert(mFuse.canBuy(0) && mFuse.buy(0), "mao cheia permite compra que funde");
  assert(mFuse.gold === 17 && mFuse.shop[0] === null, "ouro descontado uma vez e slot vendido");
  assert(mFuse.hand.some((u) => u.unitId === "faisca" && u.stars === 2), "trio funde para 2 estrelas");
  assert(mFuse.items.length === 0, "fusao para 2 estrelas nao da item");
  assert(mFuse.hand.filter((u) => u.unitId === PORTAL_ID).length === 1, "fusao para 2 estrelas cria Portal na mao");
  assert(mFuse.hand.length <= HAND_SIZE, "mao respeita o limite de 7 depois da fusao");

  // Mão cheia: compra que dispara ★ -> ★★ -> ★★★ ainda é permitida
  const mChain = new Match(13);
  mChain.startRound();
  mChain.gold = 20;
  mChain.hand = fillers.map((id, k) => ({ uid: 200 + k, unitId: id, stars: 1 as const }));
  mChain.human.field = [
    { uid: 301, unitId: "faisca", stars: 1 },
    { uid: 302, unitId: "faisca", stars: 1 },
    { uid: 303, unitId: "faisca", stars: 2 },
    { uid: 304, unitId: "faisca", stars: 2 },
  ];
  mChain.shop = ["faisca", null, null, null, null];
  assert(mChain.canBuy(0) && mChain.buy(0), "mao cheia permite compra que funde ate 3 estrelas");
  assert(mChain.gold === 17 && mChain.human.field.some((u) => u.unitId === "faisca" && u.stars === 3), "cadeia cria 3 estrelas");
  assert(mChain.items.length === 1, "fusao para 3 estrelas da item");
  assert(mChain.portalPending === 1, "portal fica pendente quando a mao segue cheia");

  // Portal pendente com mão cheia: entra assim que libera espaço
  const mPend = new Match(14);
  mPend.startRound();
  mPend.gold = 20;
  mPend.hand = fillers.map((id, k) => ({ uid: 400 + k, unitId: id, stars: 1 as const }));
  mPend.human.field = [
    { uid: 451, unitId: "faisca", stars: 1 },
    { uid: 452, unitId: "faisca", stars: 1 },
  ];
  mPend.shop = ["faisca", null, null, null, null];
  assert(mPend.canBuy(0) && mPend.buy(0), "compra com fusao no campo e mao cheia");
  assert(mPend.gold === 17 && mPend.shop[0] === null, "compra do portal pendente desconta uma vez");
  assert(
    mPend.portalPending === 1 && !mPend.hand.some((u) => u.unitId === PORTAL_ID),
    "portal pendente nao entra com a mao cheia",
  );
  assert(mPend.sell("hand", 0), "venda libera espaco");
  assert(mPend.portalPending === 0 && mPend.hand.some((u) => u.unitId === PORTAL_ID), "portal pendente entra ao liberar espaco");

  // Portal: abre 1 entre 3 distintas elegíveis; fechar não consome; escolher consome e entra na mão
  const mPortal = new Match(15);
  mPortal.startRound();
  mPortal.gold = 20;
  mPortal.hand = [{ uid: 50, unitId: PORTAL_ID, stars: 1 }];
  assert(!mPortal.sell("hand", 0), "portal nao vende");
  assert(mPortal.openPortal(0), "portal abre escolha");
  const offer = mPortal.portalOffer!;
  assert(offer.choices.length === 3 && new Set(offer.choices).size === 3, "portal oferece 3 cartas distintas");
  const poolIds = new Set(mPortal.shopPool().map((u) => u.id));
  for (const cid of offer.choices) {
    const def = UNIT_BY_ID[cid];
    assert(!!def && poolIds.has(cid) && def.cost <= mPortal.shopLevel(), "carta do portal e elegivel pela partida");
  }
  mPortal.cancelPortal();
  assert(
    mPortal.portalOffer === null && mPortal.hand.length === 1 && mPortal.hand[0].unitId === PORTAL_ID,
    "fechar escolha nao consome o portal",
  );
  assert(mPortal.openPortal(0), "portal reabre depois de fechar");
  const picked = mPortal.portalOffer!.choices[0];
  assert(mPortal.choosePortal(picked), "escolhe carta do portal");
  assert(
    mPortal.portalOffer === null && !mPortal.hand.some((u) => u.uid === 50),
    "portal e consumido ao usar",
  );
  assert(mPortal.hand.some((u) => u.unitId === picked && u.stars === 1), "carta escolhida entra na mao");

  // Portal: carta escolhida funde na hora se completar trio
  const mPortalFuse = new Match(16);
  mPortalFuse.startRound();
  mPortalFuse.gold = 20;
  mPortalFuse.hand = [{ uid: 60, unitId: PORTAL_ID, stars: 1 }];
  assert(mPortalFuse.openPortal(0), "abre portal para fusao");
  const pfPick = mPortalFuse.portalOffer!.choices[0];
  mPortalFuse.hand.push(
    { uid: 61, unitId: pfPick, stars: 1 },
    { uid: 62, unitId: pfPick, stars: 1 },
  );
  assert(mPortalFuse.choosePortal(pfPick), "escolhe carta que completa trio");
  assert(
    mPortalFuse.hand.some((u) => u.unitId === pfPick && u.stars === 2),
    "carta escolhida funde na hora se completa trio",
  );
  assert(!mPortalFuse.hand.some((u) => u.uid === 60), "portal usado foi consumido");
  assert(mPortalFuse.hand.some((u) => u.unitId === PORTAL_ID), "fusao imediata gera novo portal");

  // Fusão para ★★★ continua dando item
  const mTriple = new Match(17);
  mTriple.startRound();
  mTriple.hand = [
    { uid: 71, unitId: "faisca", stars: 2 },
    { uid: 72, unitId: "faisca", stars: 2 },
  ];
  mTriple.human.field = [{ uid: 73, unitId: "faisca", stars: 2 }];
  mTriple.mergeHuman();
  assert(mTriple.items.length === 1, "fusao para 3 estrelas da item");
  assert(!mTriple.hand.some((u) => u.unitId === PORTAL_ID), "fusao para 3 estrelas nao cria portal");
  assert([...mTriple.hand, ...mTriple.human.field].some((u) => u.unitId === "faisca" && u.stars === 3), "vira 3 estrelas");

  // Venda: ★ = 1, ★★ = 3, ★★★ = 9 (mão e campo)
  assert(sellGoldFor(1) === 1 && sellGoldFor(2) === 3 && sellGoldFor(3) === 9, "valores de venda 1/3/9");
  const mSell = new Match(18);
  mSell.startRound();
  mSell.gold = 10;
  mSell.hand = [
    { uid: 81, unitId: "asa", stars: 1 },
    { uid: 82, unitId: "asa", stars: 2 },
    { uid: 83, unitId: "asa", stars: 3 },
  ];
  assert(mSell.sell("hand", 0) && mSell.gold === 11, "vender 1 estrela da 1 de ouro");
  assert(mSell.sell("hand", 0) && mSell.gold === 14, "vender 2 estrelas da 3 de ouro");
  assert(mSell.sell("hand", 0) && mSell.gold === 23, "vender 3 estrelas da 9 de ouro");
  mSell.human.field = [{ uid: 84, unitId: "asa", stars: 2 }];
  assert(mSell.sell("field", 0) && mSell.gold === 26, "vender 2 estrelas do campo da 3 de ouro");

  // Save/restore: portal pendente e escolha aberta não se perdem; save antigo segue válido
  const tP = new Tournament(2469, { nickname: "Save", avatar: "🦊", level: 1 }, starterDeck());
  tP.startNextRound();
  tP.match.gold = 20;
  tP.match.hand = fillers.map((id, k) => ({ uid: 500 + k, unitId: id, stars: 1 as const }));
  tP.match.human.field = [
    { uid: 551, unitId: "faisca", stars: 1 },
    { uid: 552, unitId: "faisca", stars: 1 },
  ];
  tP.match.shop = ["faisca", null, null, null, null];
  assert(tP.match.buy(0) && tP.match.portalPending === 1, "portal pendente antes de salvar");
  const stP = JSON.parse(JSON.stringify(saveTournamentState(tP)));
  const trP = restoreTournamentState(stP)!;
  assert(trP.match.portalPending === 1 && !trP.match.hand.some((u) => u.unitId === PORTAL_ID), "save guarda portal pendente");
  assert(
    trP.match.sell("hand", 0) && trP.match.portalPending === 0 && trP.match.hand.some((u) => u.unitId === PORTAL_ID),
    "portal pendente restaurado entra ao liberar espaco",
  );

  const tO = new Tournament(2470, { nickname: "Save", avatar: "🦊", level: 1 }, starterDeck());
  tO.startNextRound();
  tO.match.hand = [{ uid: 600, unitId: PORTAL_ID, stars: 1 }];
  assert(tO.match.openPortal(0), "abre portal antes de salvar");
  const trO = restoreTournamentState(JSON.parse(JSON.stringify(saveTournamentState(tO))))!;
  assert(
    !!trO && trO.match.portalOffer?.choices.length === 3 && trO.match.hand.some((u) => u.unitId === PORTAL_ID),
    "save guarda a escolha aberta do portal",
  );
}
console.log("v1.3.5 ok: mao de 7, compra com fusao, portal e venda 1/3/9");

// 12) v1.3.6: save/reload com mão 7/7 + Portal, Portal pendente, reabrir sem reroll e save antigo
{
  const ids6 = ["broto", "pedrinha", "asa", "musgo", "lobo", "tartaruga", "cabra"];

  // Portal nunca funde nem vira estrela
  const mPortalNoMerge = new Match(61);
  mPortalNoMerge.startRound();
  mPortalNoMerge.hand = [
    { uid: 1, unitId: PORTAL_ID, stars: 1 },
    { uid: 2, unitId: PORTAL_ID, stars: 1 },
    { uid: 3, unitId: PORTAL_ID, stars: 1 },
  ];
  mPortalNoMerge.mergeHuman();
  assert(
    mPortalNoMerge.hand.length === 3 && mPortalNoMerge.hand.every((u) => u.unitId === PORTAL_ID && u.stars === 1),
    "portal nao funde com portal",
  );

  // Reabrir o Portal: mesmas 3 opções, em outra ordem, sem reroll
  const mReopen = new Match(62);
  mReopen.startRound();
  mReopen.hand = [{ uid: 70, unitId: PORTAL_ID, stars: 1 }];
  assert(mReopen.openPortal(0), "portal abre para reabrir");
  const firstChoices = [...mReopen.portalOffer!.choices];
  mReopen.cancelPortal();
  assert(mReopen.portalOffer === null && mReopen.hand.some((u) => u.uid === 70), "fechar mantem o portal");
  assert(mReopen.openPortal(0), "portal reabre sem reroll");
  const secondChoices = [...mReopen.portalOffer!.choices];
  assert(
    secondChoices.length === 3 &&
      [...firstChoices].sort().join(",") === [...secondChoices].sort().join(",") &&
      firstChoices.join(",") !== secondChoices.join(","),
    "reabrir mostra as mesmas 3 opcoes em outra ordem",
  );
  mReopen.cancelPortal();
  assert(mReopen.openPortal(0) && [...mReopen.portalOffer!.choices].sort().join(",") === [...firstChoices].sort().join(","), "terceira abertura mantem as mesmas opcoes");

  // Save + reload: rodada 4, mão 7/7 com Portal na mão e oferta aberta
  const t76 = new Tournament(2601, { nickname: "Save", avatar: "🦊", level: 1 }, starterDeck());
  t76.startNextRound();
  for (let r = 0; r < 3; r++) {
    t76.resolveHumanFight();
    t76.startNextRound();
  }
  assert(t76.match.round === 4, "torneio chega na rodada 4");
  t76.match.gold = 20;
  t76.match.human.field = [];
  t76.match.hand = [
    { uid: 7600, unitId: PORTAL_ID, stars: 1 },
    ...ids6.slice(0, 6).map((id, k) => ({ uid: 7601 + k, unitId: id, stars: 1 as const })),
  ];
  assert(t76.match.hand.length === HAND_SIZE, "mao 7/7 com Portal");
  assert(t76.match.openPortal(0), "abre Portal com mao 7/7");
  const openChoices = [...t76.match.portalOffer!.choices];
  const raw76 = JSON.stringify(saveTournamentState(t76));
  const tr76 = restoreTournamentState(JSON.parse(raw76));
  assert(!!tr76, "save com mao 7/7 e Portal na mao restaura");
  assert(
    tr76!.match.round === 4 &&
      tr76!.match.hand.length === HAND_SIZE &&
      tr76!.match.hand.some((u) => u.uid === 7600 && u.unitId === PORTAL_ID && u.stars === 1),
    "reload mantem mao 7/7 e Portal",
  );
  assert(
    !!tr76!.match.portalOffer &&
      [...tr76!.match.portalOffer!.choices].sort().join(",") === [...openChoices].sort().join(","),
    "reload mantem a oferta aberta do Portal",
  );
  tr76!.match.cancelPortal();
  assert(
    tr76!.match.openPortal(tr76!.match.hand.findIndex((u) => u.uid === 7600)) &&
      [...tr76!.match.portalOffer!.choices].sort().join(",") === [...openChoices].sort().join(","),
    "depois do reload o Portal reabre com as mesmas opcoes",
  );
  // Escolher a carta depois do reload consome o Portal e entra na mao
  const pick76 = tr76!.match.portalOffer!.choices[0];
  assert(tr76!.match.choosePortal(pick76), "escolhe carta do Portal depois do reload");
  assert(
    tr76!.match.hand.length <= HAND_SIZE && tr76!.match.hand.some((u) => u.unitId === pick76),
    "carta escolhida entra na mao depois do reload",
  );

  // Save + reload com Portal pendente (mão cheia na fusão)
  const tPend76 = new Tournament(2602, { nickname: "Save", avatar: "🦊", level: 1 }, starterDeck());
  tPend76.startNextRound();
  tPend76.match.gold = 20;
  tPend76.match.hand = ids6.map((id, k) => ({ uid: 7700 + k, unitId: id, stars: 1 as const }));
  tPend76.match.human.field = [
    { uid: 7751, unitId: "faisca", stars: 1 },
    { uid: 7752, unitId: "faisca", stars: 1 },
  ];
  tPend76.match.shop = ["faisca", null, null, null, null];
  assert(tPend76.match.buy(0) && tPend76.match.portalPending === 1, "portal pendente antes do save");
  const trPend76 = restoreTournamentState(JSON.parse(JSON.stringify(saveTournamentState(tPend76))));
  assert(!!trPend76 && trPend76.match.portalPending === 1, "reload guarda Portal pendente");
  assert(
    trPend76!.match.sell("hand", 0) &&
      trPend76!.match.portalPending === 0 &&
      trPend76!.match.hand.some((u) => u.unitId === PORTAL_ID),
    "Portal pendente restaurado entra ao liberar espaco",
  );

  // Save v1.3.5 com Portal ★2 (bug antigo) é migrado, não descartado
  const legacy = JSON.parse(JSON.stringify(saveTournamentState(t76))) as any;
  delete legacy.match.portalChoices;
  delete legacy.match.portalOffer;
  delete legacy.match.portalPending;
  legacy.match.hand = [
    { uid: 7800, unitId: PORTAL_ID, stars: 2 },
    ...ids6.slice(0, 6).map((id, k) => ({ uid: 7801 + k, unitId: id, stars: 1 })),
  ];
  const trLegacy = restoreTournamentState(legacy);
  assert(!!trLegacy, "save v1.3.5 com Portal ★2 ainda restaura");
  assert(
    trLegacy!.match.hand.length === HAND_SIZE &&
      trLegacy!.match.hand.some((u) => u.uid === 7800 && u.unitId === PORTAL_ID && u.stars === 1),
    "Portal ★2 do save antigo vira Portal ★1",
  );
  assert(trLegacy!.match.portalPending === 0 && trLegacy!.match.portalOffer === null, "campos ausentes do save antigo usam padrao");
  const openLegacy = trLegacy!.match.openPortal(trLegacy!.match.hand.findIndex((u) => u.uid === 7800));
  assert(openLegacy && trLegacy!.match.portalOffer!.choices.length === 3, "Portal migrado abre normalmente");

  // Save muito antigo (v1.3.3): sem campos de Portal, mão 6 e versão anterior
  const old = JSON.parse(JSON.stringify(saveTournamentState(t76))) as any;
  delete old.match.portalChoices;
  delete old.match.portalOffer;
  delete old.match.portalPending;
  old.match.hand = old.match.hand.filter((u: any) => u.unitId !== PORTAL_ID).slice(0, 6);
  const trOld = restoreTournamentState(old);
  assert(!!trOld && trOld.match.hand.length === 6, "save antigo sem Portal restaura");
}
console.log("v1.3.6 ok: save/reload com mao 7/7, Portal sem fusao, reabrir sem reroll e save antigo");

// 13) v1.3.7: Furtivo, Cura, Invocar, Ao Jogar, artes de urso e nomes neutros
{
  // Artes novas: Urso de Geada e Urso Jovem têm arquivos próprios
  assert(UNIT_BY_ID["urso"].art === "urso" && existsSync("public/assets/units/urso.jpg"), "arte urso.jpg existe");
  assert(UNIT_BY_ID["ursozinho"].art === "ursozinho" && existsSync("public/assets/units/ursozinho.jpg"), "arte ursozinho.jpg existe");
  const bufUrso = readFileSync("public/assets/units/urso.jpg");
  const bufUrsozinho = readFileSync("public/assets/units/ursozinho.jpg");
  assert(bufUrso[0] === 0xff && bufUrso[1] === 0xd8, "urso.jpg e JPG valido");
  assert(bufUrsozinho[0] === 0xff && bufUrsozinho[1] === 0xd8, "ursozinho.jpg e JPG valido");

  // Nomes neutros e classes de exibição
  assert(UNIT_BY_ID["curandeira"].name === "Apoio da Vila", "Apoio da Vila");
  assert(UNIT_BY_ID["ladina"].name === "Lâmina Furtiva", "Lâmina Furtiva");
  assert(UNIT_BY_ID["mascaras"].name === "Coroa das Máscaras", "Coroa das Máscaras");
  assert(UNIT_BY_ID["arquimaga"].name === "Arcanista de Éter", "Arcanista de Éter");
  assert(UNIT_BY_ID["assassino"].name === "Lâmina Real", "Lâmina Real");
  assert(UNIT_BY_ID["capitao"].name === "Comando da Guarda", "Comando da Guarda");
  assert(UNIT_BY_ID["cacador"].name === "Caça-Feras", "Caça-Feras");
  assert(UNIT_BY_ID["mercenario"].name === "Lâmina de Aluguel", "Lâmina de Aluguel");
  assert(UNIT_BY_ID["hero_vento"].name === "Avatar do Vento" && UNIT_BY_ID["hero_forja"].name === "Avatar da Forja" && UNIT_BY_ID["hero_sombra"].name === "Avatar das Sombras", "Avatares");
  assert(CLASS_BY_ID["ladina"].name === "Sombra" && CLASS_BY_ID["feiticeira"].name === "Magia" && CLASS_BY_ID["guardiao"].name === "Guarda" && CLASS_BY_ID["fera"].name === "Fera", "classes de exibicao");

  // Furtivo: não é alvo com aliado visível vivo e perde ao atacar
  let violatedFurtivo = false;
  let anyLostFurtivo = false;
  for (let seed = 1; seed <= 40; seed++) {
    const r = simulate(
      [{ uid: 1, unitId: "faisca", stars: 1 }, { uid: 2, unitId: "gatuno", stars: 1 }],
      [{ uid: 3, unitId: "tartaruga", stars: 1 }],
      seed,
      1,
    );
    for (const st of r.steps) {
      const faisca = st.a.find((f) => f.uid === 1);
      const gatuno = st.a.find((f) => f.uid === 2);
      if (st.hit.attacker === 3 && st.hit.target === 2 && (faisca?.hp ?? 0) > 0 && (gatuno?.keywords.includes("furtivo") ?? false)) {
        violatedFurtivo = true;
      }
      if (st.hit.attacker === 2 && gatuno && !gatuno.keywords.includes("furtivo")) anyLostFurtivo = true;
    }
  }
  assert(!violatedFurtivo, "furtivo nao e alvo enquanto ha aliado visivel vivo");
  assert(anyLostFurtivo, "furtivo perde ao atacar");
  const rSoloFurtivo = simulate(
    [{ uid: 1, unitId: "gatuno", stars: 1 }],
    [{ uid: 2, unitId: "muralha", stars: 1 }],
    5,
    1,
  );
  assert(
    rSoloFurtivo.steps.some((st) => st.hit.attacker === 2 && st.hit.target === 1 && (st.a.find((f) => f.uid === 1)?.keywords.includes("furtivo") ?? false)),
    "se todos aliados estao furtivos, podem ser alvos",
  );

  // Cura: Apoio da Vila cura 2 no início e ao atacar; Broto cura 1 no início; respeita HP máximo
  assert(
    UNIT_BY_ID["curandeira"].cura?.inicio === 2 &&
      UNIT_BY_ID["curandeira"].cura?.ataque === 2 &&
      UNIT_BY_ID["curandeira"].keywords.includes("reviver") &&
      !UNIT_BY_ID["curandeira"].keywords.includes("vampiro"),
    "Apoio da Vila cura 2 e mantem Reviver sem Vampiro",
  );
  assert(UNIT_BY_ID["broto"].cura?.inicio === 1, "Broto de Luz cura 1 no inicio");
  const rCura = simulate(
    [{ uid: 1, unitId: "hero_vento", stars: 1 }, { uid: 2, unitId: "curandeira", stars: 1 }],
    [{ uid: 3, unitId: "pedrinha", stars: 1 }],
    7,
    1,
  );
  const heroStart = rCura.startA.find((f) => f.unitId === "hero_vento")!;
  assert(heroStart.hp === heroStart.maxHp && heroStart.hp === UNIT_BY_ID["hero_vento"].hp, "cura respeita o HP maximo no inicio");
  assert(rCura.steps.some((s) => s.text.includes("Cura") && s.text.includes("cura 1❤")), "cura no inicio aparece no log");
  let sawAttackHeal = false;
  let exceededHp = false;
  for (let seed = 1; seed <= 20; seed++) {
    const rc = simulate(
      [{ uid: 1, unitId: "hero_vento", stars: 1 }, { uid: 2, unitId: "curandeira", stars: 1 }],
      [{ uid: 3, unitId: "pedrinha", stars: 1 }],
      seed,
      1,
    );
    for (const st of rc.steps) {
      for (const f of [...st.a, ...st.b]) if (f.hp > f.maxHp) exceededHp = true;
      if (st.hit.attacker === 2 && st.text.includes("cura")) sawAttackHeal = true;
    }
  }
  assert(!exceededHp, "cura nunca passa do HP maximo");
  assert(sawAttackHeal, "Apoio da Vila cura ao atacar e registra no log");

  // Invocar: Musgo ao morrer invoca Broto 1/1; campo cheio não invoca; estrelas multiplicam
  const rInv = simulate([{ uid: 1, unitId: "musgo", stars: 1 }], [{ uid: 2, unitId: "dragao", stars: 1 }], 3, 1);
  const brotoInv = rInv.endA.find((f) => f.unitId === "ficha_broto");
  assert(
    !!brotoInv && brotoInv.atk === 1 && brotoInv.maxHp === 1 && brotoInv.cls === "feiticeira" && brotoInv.race === "besta",
    "Musgo invoca Broto 1/1 herdando classe/raca",
  );
  assert(rInv.steps.some((s) => s.text.includes("invoca Broto")), "invocacao aparece no log");
  const fullA = Array.from({ length: 6 }, (_, i) => ({ uid: i + 1, unitId: "musgo", stars: 1 as const }));
  const rInvFull = simulate(fullA, [{ uid: 99, unitId: "dragao", stars: 3 }], 4, 1);
  assert(!rInvFull.endA.some((f) => f.unitId === "ficha_broto"), "campo cheio nao invoca");
  const rInv2 = simulate([{ uid: 1, unitId: "musgo", stars: 2 }], [{ uid: 2, unitId: "dragao", stars: 3 }], 3, 1);
  const broto2 = rInv2.endA.find((f) => f.unitId === "ficha_broto");
  assert(!!broto2 && broto2.atk === 2 && broto2.maxHp === 2, "ficha multiplica pelas estrelas de quem invocou");
  const rBaleia = simulate([{ uid: 1, unitId: "baleia", stars: 1 }], [{ uid: 2, unitId: "dragao", stars: 3 }], 5, 1);
  const peixe = rBaleia.endA.find((f) => f.unitId === "ficha_peixe");
  assert(!!peixe && peixe.atk === 2 && peixe.maxHp === 2, "Baleia invoca Peixe de Nuvem 2/2");

  // Lobo Alfa ao jogar invoca Lobo Jovem 2/1 (e não invoca com campo cheio)
  const mInv = new Match(737);
  mInv.startRound();
  mInv.hand = [{ uid: 1, unitId: "lobao", stars: 2 }];
  mInv.human.field = [];
  assert(mInv.moveHandToField(0, 0), "Lobo Alfa entra no campo");
  const loboJovem = mInv.human.field.find((u) => u.unitId === "ficha_lobo");
  assert(!!loboJovem && loboJovem.stars === 2 && mInv.human.field.length === 2, "Lobo Alfa ao jogar invoca Lobo Jovem");
  const mInvFull = new Match(738);
  mInvFull.startRound();
  mInvFull.hand = [{ uid: 1, unitId: "lobao", stars: 1 }];
  mInvFull.human.field = Array.from({ length: 5 }, (_, i) => ({ uid: 10 + i, unitId: "broto", stars: 1 as const }));
  assert(mInvFull.moveHandToField(0, 5) && mInvFull.human.field.length === FIELD_SIZE, "Lobo Alfa entra com campo cheio");
  assert(!mInvFull.human.field.some((u) => u.unitId === "ficha_lobo"), "Lobo Alfa nao invoca com campo cheio");
  // ficha não funde nem vai para a mão
  const mToken = new Match(739);
  mToken.startRound();
  mToken.human.field = [{ uid: 5, unitId: "ficha_lobo", stars: 1 }];
  mToken.hand = [];
  assert(!mToken.moveFieldToHand(0), "ficha nao vai para a mao");
  mToken.human.field = [
    { uid: 1, unitId: "ficha_lobo", stars: 1 },
    { uid: 2, unitId: "ficha_lobo", stars: 1 },
    { uid: 3, unitId: "ficha_lobo", stars: 1 },
  ];
  mToken.mergeHuman();
  assert(mToken.human.field.length === 3 && mToken.human.field.every((u) => u.stars === 1), "ficha nao funde");

  // Ao Jogar: Gatuno +1 atk permanente, sem redisparar ao reposicionar
  const mPlay = new Match(740);
  mPlay.startRound();
  mPlay.hand = [{ uid: 1, unitId: "gatuno", stars: 1 }];
  mPlay.human.field = [];
  assert(mPlay.moveHandToField(0, 0) && (mPlay.human.field[0].atkBuff ?? 0) === 1, "Gatuno ganha +1 atk ao jogar");
  assert(makeFighter(mPlay.human.field[0]).atk === UNIT_BY_ID["gatuno"].atk + 1, "Gatuno +1 atk aparece no lutador");
  assert(mPlay.moveFieldToHand(0), "Gatuno volta para a mao");
  assert(mPlay.moveHandToField(0, 0) && (mPlay.human.field[0].atkBuff ?? 0) === 1, "Ao Jogar nao redispara ao reposicionar");

  // Ao Jogar: Escudeiro concede Escudo ao aliado com menor HP, sem redisparar
  const mEsc = new Match(742);
  mEsc.startRound();
  mEsc.human.field = [{ uid: 10, unitId: "faisca", stars: 1 }];
  mEsc.hand = [{ uid: 1, unitId: "escudeiro", stars: 1 }];
  assert(mEsc.moveHandToField(0, 1), "Escudeiro entra no campo");
  const faiscaEsc = mEsc.human.field.find((u) => u.uid === 10)!;
  assert((faiscaEsc.items ?? []).includes("escudo"), "Escudeiro concede Escudo ao aliado com menor HP");
  const mEsc2 = new Match(743);
  mEsc2.startRound();
  mEsc2.hand = [{ uid: 1, unitId: "escudeiro", stars: 1 }];
  mEsc2.human.field = [];
  mEsc2.moveHandToField(0, 0);
  mEsc2.moveFieldToHand(0);
  mEsc2.moveHandToField(0, 0);
  assert((mEsc2.human.field[0].items ?? []).filter((x) => x === "escudo").length === 1, "Escudeiro nao redispara ao reposicionar");

  // Ao Jogar: Faísca causa 1 de dano no início do próximo combate
  const mFaisca = new Match(741);
  mFaisca.startRound();
  mFaisca.hand = [{ uid: 1, unitId: "faisca", stars: 1 }];
  mFaisca.human.field = [];
  mFaisca.moveHandToField(0, 0);
  assert(mFaisca.human.field[0].startDamage === 1, "Faisca prepara 1 de dano");
  mFaisca.moveFieldToHand(0);
  mFaisca.moveHandToField(0, 0);
  assert(mFaisca.human.field[0].startDamage === 1, "Faisca nao acumula ao reposicionar");
  const rFaisca = simulate(mFaisca.human.field, [{ uid: 9, unitId: "pedrinha", stars: 1 }], 11, 1);
  const faiscaStep = rFaisca.steps.find((s) => s.text.includes("Ao jogar") && s.text.includes("1⚔"));
  assert(!!faiscaStep && faiscaStep.b[0].hp === 2, "Faisca causa 1 de dano no inicio do combate e registra no log");

  // Simulação de torneio completo roda sem travar
  for (const seed of [271, 272, 273]) {
    const tt = new Tournament(seed, { nickname: "Teste", avatar: "🦊", level: 1 }, starterDeck());
    tt.startNextRound();
    let guard = 0;
    while (!tt.finished && guard++ < 150) {
      tt.match.gold = Math.max(tt.match.gold, 20);
      for (let i = 0; i < tt.match.shop.length; i++) {
        if (tt.match.shop[i] && tt.match.canBuy(i)) tt.match.buy(i);
      }
      for (const u of [...tt.match.hand]) {
        if (u.unitId !== PORTAL_ID && tt.match.human.field.length < FIELD_SIZE) {
          const idx = tt.match.hand.findIndex((x) => x.uid === u.uid);
          if (idx >= 0) tt.match.moveHandToField(idx, tt.match.human.field.length);
        }
      }
      tt.resolveHumanFight();
      if (!tt.finished) tt.startNextRound();
    }
    assert(tt.finished, `torneio completo termina sem travar (seed ${seed})`);
  }
}
console.log("v1.3.7 ok: Furtivo, Cura, Invocar, Ao Jogar, artes de urso e nomes neutros");

// 14) v1.3.7.1: cura sem HP cheio/0❤, sem auto-ataque no log e estado final coerente
{
  let zeroHealLog = false;
  let healDead = false;
  let healExceeded = false;
  let selfAttack = false;
  let logMismatch = false;
  let badFinal = false;
  const scenarios: Array<[UnitInst[], UnitInst[]]> = [
    [
      [{ uid: 1, unitId: "curandeira", stars: 1 }, { uid: 2, unitId: "faisca", stars: 1 }, { uid: 5, unitId: "pedrinha", stars: 1 }],
      [{ uid: 3, unitId: "broto", stars: 1 }, { uid: 4, unitId: "pedrinha", stars: 1 }],
    ],
    [
      [{ uid: 1, unitId: "hero_vento", stars: 1 }, { uid: 2, unitId: "curandeira", stars: 1 }],
      [{ uid: 3, unitId: "muralha", stars: 2 }, { uid: 4, unitId: "tartaruga", stars: 1 }],
    ],
    [
      [{ uid: 1, unitId: "gatuno", stars: 1 }, { uid: 2, unitId: "musgo", stars: 1 }],
      [{ uid: 3, unitId: "lobao", stars: 2 }, { uid: 4, unitId: "cabra", stars: 1 }],
    ],
  ];
  for (let seed = 1; seed <= 25; seed++) {
    for (const [ta, tb] of scenarios) {
      const r = simulate(ta, tb, seed, 1);
      if (r.winner !== "draw") {
        const win = r.winner === "a" ? r.endA : r.endB;
        if (!win.some((f) => f.hp > 0)) badFinal = true;
      }
      for (const f of [...r.endA, ...r.endB]) {
        if (f.hp < 0 || f.hp > f.maxHp) badFinal = true;
        if (f.hp <= 0 && f.escudo) badFinal = true;
      }
      for (const st of r.steps) {
        if (st.text.includes("cura 0❤") || st.text.includes("já está com ❤ cheio")) zeroHealLog = true;
        const healRe = /cura (\d+)❤ em (.+?) \(/g;
        let hm: RegExpExecArray | null;
        while ((hm = healRe.exec(st.text)) !== null) {
          const amt = Number(hm[1]);
          const own = st.hit.side === "a" ? st.a : st.b;
          const t = own.find((f) => f.name === hm![2]);
          if (amt <= 0) zeroHealLog = true;
          if (!t || t.hp <= 0) healDead = true;
          // O alvo precisava de cura antes (hp < maxHp) e não passou do máximo.
          if (!t || t.hp > t.maxHp || t.hp - amt >= t.maxHp) healExceeded = true;
        }
        // Passos de troca de dano: o log precisa citar o atacante e o alvo reais.
        if (st.text.includes(" ataca ")) {
          if (st.hit.attacker === st.hit.target) selfAttack = true;
          const atkSide = st.hit.side === "a" ? st.a : st.b;
          const tgtSide = st.hit.side === "a" ? st.b : st.a;
          const atk = atkSide.find((f) => f.uid === st.hit.attacker);
          const tgt = tgtSide.find((f) => f.uid === st.hit.target);
          if (!atk || !tgt || !st.text.includes(atk.name) || !st.text.includes(tgt.name)) logMismatch = true;
        }
      }
    }
  }
  assert(!zeroHealLog, "log nao emite cura 0❤ quando ninguem precisa de cura");
  assert(!healDead, "cura nunca tem alvo morto");
  assert(!healExceeded, "cura nunca tem alvo com HP cheio nem passa do HP maximo");
  assert(!selfAttack, "nenhum ataque no log e auto-ataque");
  assert(!logMismatch, "log de ataque cita atacante e alvo reais");
  assert(!badFinal, "estado final coerente: hp valido e vencedor com sobrevivente");
  // Cura em time com HP cheio não gera linha de cura no início.
  const rFull = simulate(
    [{ uid: 1, unitId: "pedrinha", stars: 1 }, { uid: 2, unitId: "curandeira", stars: 1 }],
    [{ uid: 3, unitId: "pedrinha", stars: 1 }],
    9,
    1,
  );
  const openingHeal = rFull.steps.find((s) => s.text.includes("(Cura)"));
  assert(!openingHeal || !openingHeal.text.includes("0❤"), "cura no inicio nao registra 0❤");
}
console.log("v1.3.7.1 ok: cura sem 0❤, sem auto-ataque e painel final coerente");

// 15) v1.3.8: cura no aliado com maior HP faltando, desempate por ordem,
// e "Como jogar" com definicoes de Cura, Invocar e Ao Jogar
{
  // Aliado com HP baixo ja cheio fica de fora; vence quem tem maior HP faltando.
  const p1 = pickHealTarget([
    { uid: 1, hp: 2, maxHp: 2 }, // HP baixo, mas ja cheio
    { uid: 2, hp: 3, maxHp: 8 }, // faltam 5
    { uid: 3, hp: 1, maxHp: 2 }, // faltando 1
  ]);
  assert(!!p1 && p1.uid === 2, "cura mira maior HP faltando, nao menor HP absoluto");
  // Empate no maior HP faltando: vence a ordem do tabuleiro.
  const p2 = pickHealTarget([
    { uid: 10, hp: 3, maxHp: 6 }, // faltam 3
    { uid: 11, hp: 1, maxHp: 4 }, // faltam 3
  ]);
  assert(!!p2 && p2.uid === 10, "desempate da cura pela ordem do tabuleiro");
  // Morto e cheio nunca sao alvo.
  const p3 = pickHealTarget([
    { uid: 20, hp: 0, maxHp: 9 },
    { uid: 21, hp: 4, maxHp: 4 },
    { uid: 22, hp: 4, maxHp: 5 },
  ]);
  assert(!!p3 && p3.uid === 22, "cura ignora morto e aliado cheio");
  assert(
    pickHealTarget([{ uid: 30, hp: 2, maxHp: 2 }, { uid: 31, hp: 5, maxHp: 5 }]) === null,
    "ninguem ferido: cura nao escolhe alvo",
  );

  // Simulacao: aliado com HP baixo ja cheio no campo nao rouba a cura.
  const rH = simulate(
    [
      { uid: 1, unitId: "hero_vento", stars: 1 }, // paga 1❤ na abertura
      { uid: 2, unitId: "asa", stars: 1 }, // 1/1 cheio (HP baixo)
      { uid: 3, unitId: "curandeira", stars: 1 },
    ],
    [{ uid: 4, unitId: "pedrinha", stars: 1 }],
    13,
    1,
  );
  const healOpen = rH.steps.find((s) => s.text.includes("(Cura) cura"));
  assert(!!healOpen && healOpen.text.includes("em Avatar do Vento"), "cura no mais ferido com aliado de HP baixo ja cheio no campo");
  assert(!!healOpen && !healOpen.text.includes("em Asa de Brisa"), "aliado cheio de HP baixo nao recebe cura");

  // Simulacao sem ninguem ferido: nao cura e registra no log, sem "cura 0❤".
  const rNo = simulate(
    [{ uid: 1, unitId: "curandeira", stars: 1 }],
    [{ uid: 2, unitId: "pedrinha", stars: 1 }],
    14,
    1,
  );
  const noHeal = rNo.steps.find((s) => s.text.includes("(Cura)"));
  assert(!!noHeal && noHeal.text.includes("não cura") && !noHeal.text.includes("cura 0❤"), "sem alguem ferido, cura nao cura e registra no log");

  // Definicoes de Cura, Invocar e Ao Jogar no "Como jogar".
  assert(
    ABILITY_TEXT.cura.includes("maior HP faltando") &&
      ABILITY_TEXT.invocar.includes("ficha") &&
      ABILITY_TEXT.ao_jogar.includes("uma vez por rodada"),
    "definicoes de Cura, Invocar e Ao Jogar",
  );
}
console.log("v1.3.8 ok: cura no maior HP faltando, palavras-chave e artes sem IDs antigos");

// 16) v1.3.9: economia Arcane (ouro 3->10 sem acumular, carta a 3, upgrade
// manual com desconto, congelar loja no save, bots e ghosts na mesma economia)
{
  // Ouro por rodada: 3, +1 por rodada até o teto de 10.
  const golds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 12].map((r) => goldForRound(r));
  assert(golds.join(",") === "3,4,5,6,7,8,9,10,10,10", "ouro vai de 3 a 10 por rodada");
  const mg = new Match(901);
  mg.startRound();
  assert(mg.round === 1 && mg.gold === 3, "rodada 1 comeca com 3 de ouro");
  mg.gold = 37; // sobra da rodada atual
  mg.startRound();
  assert(mg.round === 2 && mg.gold === 4, "sobra de ouro nao acumula para a proxima rodada");
  mg.gold = 10;
  mg.sell("hand", 0); // não há carta: só confirma que não quebra
  mg.gold = 4;
  mg.startRound();
  assert(mg.gold === 5, "rodada 3 com 5 de ouro, sem acumular");

  // Toda carta da loja custa 3, mesmo carta de nivel alto.
  const mb = new Match(902);
  mb.startRound();
  mb.shop = ["dragao", "faisca", null, null, null];
  mb.gold = 2;
  assert(!mb.canBuy(0), "com 2 de ouro nao compra carta de 3");
  mb.gold = 3;
  assert(mb.canBuy(0) && mb.buy(0) && mb.gold === 0, "carta de nivel 5 tambem custa 3 de ouro");
  mb.shop = ["faisca", null, null, null, null];
  mb.gold = 3;
  assert(mb.buy(0) && mb.gold === 0 && SHOP_CARD_COST === 3, "carta comum custa 3 de ouro");

  // Custo base do upgrade: 4, 6, 8, 10.
  assert(
    UPGRADE_BASE_COST[2] === 4 && UPGRADE_BASE_COST[3] === 6 && UPGRADE_BASE_COST[4] === 8 && UPGRADE_BASE_COST[5] === 10,
    "custos base do upgrade sao 4, 6, 8 e 10",
  );
  // A cada rodada sem subir, cai 1; minimo 0; ao subir, desconto zera.
  const mu = new Match(903);
  mu.startRound();
  assert(mu.shopLevel() === 1 && mu.upgradeCost() === 4, "loja comeca no Nv 1 e upgrade para o Nv 2 custa 4");
  mu.startRound();
  assert(mu.upgradeDiscount === 1 && mu.upgradeCost() === 3, "rodada sem subir reduz o upgrade em 1");
  mu.startRound();
  mu.startRound();
  mu.startRound();
  assert(mu.upgradeCost() === 0, "desconto do upgrade tem minimo 0");
  mu.gold = 0;
  assert(mu.canUpgrade() && mu.upgradeShop(), "upgrade fica gratis no custo 0");
  assert(mu.shopLevel() === 2 && mu.upgradeDiscount === 0 && mu.upgradeCost() === 6, "subir zera o desconto e o proximo nivel custa 6");
  mu.startRound();
  assert(mu.upgradeDiscount === 0 && mu.upgradeCost() === 6, "rodada seguinte a subir nao ganha desconto");
  mu.startRound();
  assert(mu.upgradeDiscount === 1 && mu.upgradeCost() === 5, "depois volta a cair 1 por rodada sem subir");
  for (const [lvl, cost] of [[2, 6], [3, 8], [4, 10]] as const) {
    assert(upgradeCostFor(lvl, 0) === cost, `upgrade do Nv ${lvl} para ${lvl + 1} custa ${cost}`);
  }
  assert(upgradeCostFor(5, 0) === Infinity, "Nv 5 nao sobe mais");
  // Loja nao sobe sozinha com as rodadas.
  const ma = new Match(904);
  ma.startRound();
  ma.startRound();
  ma.startRound();
  ma.startRound();
  assert(ma.round === 4 && ma.shopLevel() === 1, "loja nao sobe sozinha com as rodadas");
  // Sem ouro suficiente o botao fica bloqueado.
  ma.gold = 0;
  assert(ma.upgradeCost() === 1 && !ma.canUpgrade() && !ma.upgradeShop() && ma.shopLevel() === 1, "upgrade bloqueia sem ouro");
  ma.gold = 1;
  assert(ma.canUpgrade() && ma.upgradeShop() && ma.gold === 0 && ma.shopLevel() === 2, "com o desconto o upgrade sai pelo custo atual");

  // Congelar: estado vai para o save, slots persistem (inclusive vazios) e
  // descongelam sozinhos no inicio da rodada seguinte. Reroll descongela.
  const tf = new Tournament(905, { nickname: "Save", avatar: "🦊", level: 1 }, starterDeck());
  tf.startNextRound();
  const fm = tf.match;
  fm.shop = ["faisca", "lobo", "asa", null, "broto"];
  assert(fm.toggleFreeze(0) === true && fm.toggleFreeze(1) === true && fm.toggleFreeze(3) === true, "congela slots da loja");
  const sf = saveTournamentState(tf);
  const rf = restoreTournamentState(JSON.parse(JSON.stringify(sf)));
  assert(
    !!rf && rf.match.frozen[0] && rf.match.frozen[1] && rf.match.frozen[3] && rf.match.shop.join("|") === fm.shop.join("|"),
    "estado congelado persiste no save e no reload",
  );
  rf!.startNextRound();
  assert(rf!.match.frozen.every((f) => !f), "slots congelados descongelam sozinhos na rodada seguinte");
  assert(
    rf!.match.shop[0] === "faisca" && rf!.match.shop[1] === "lobo" && rf!.match.shop[3] === null,
    "slots congelados (inclusive vazio) persistem para a proxima rodada",
  );
  const fr = new Match(906);
  fr.startRound();
  fr.shop = ["faisca", "lobo", "asa", "broto", "pedrinha"];
  fr.toggleFreeze(0);
  fr.toggleFreeze(2);
  fr.gold = 5;
  assert(fr.refresh() && fr.frozen.every((f) => !f), "reroll descongela a loja");

  // Save antigo sem os campos novos restaura sem quebrar.
  const oldSt: any = JSON.parse(JSON.stringify(sf));
  delete oldSt.match.shopLvl;
  delete oldSt.match.upgradeDiscount;
  delete oldSt.match.upgradedThisRound;
  delete oldSt.match.frozen;
  const rold = restoreTournamentState(oldSt);
  assert(!!rold && rold.match.shopLevel() >= 1 && rold.match.frozen.every((f) => !f), "save antigo sem campos novos restaura");

  // Bots jogam a mesma economia: ouro da rodada, carta a 3, upgrade manual.
  const botEcon = { level: 1, discount: 0 };
  let botUid = 1;
  const bt1 = botTeamFor(1, undefined, [], () => 0.4, () => botUid++, undefined, starterDeck(), botEcon);
  assert(bt1.length === 1 && botEcon.level === 1 && botEcon.discount === 1, "robo rodada 1 compra 1 carta com 3 de ouro");
  const botEcon2 = { level: 1, discount: 5 };
  let botUid2 = 1;
  const bt2 = botTeamFor(5, undefined, [], () => 0.9, () => botUid2++, undefined, starterDeck(), botEcon2);
  assert(botEcon2.level >= 2 && botEcon2.discount === 0, "robo sobe a loja manualmente quando vale a pena");
  assert(bt2.length >= 1, "robo ainda compra cartas depois de subir a loja");

  // Teto de ouro dos robos: rodada 9 gasta 10 (upgrade 7 + carta 3);
  // rodada 10 fica limitado a 9 e nao consegue pagar upgrade 7 + carta 3.
  // Nivel 3 -> 4 custa 8, com desconto 1 custa 7.
  const copiesIn = (t: UnitInst[]): number => t.reduce((n, u) => n + 3 ** (u.stars - 1), 0);
  const botEcon9 = { level: 3, discount: 1 };
  let botUid9 = 1;
  const bt9 = botTeamFor(9, undefined, [], () => 0, () => botUid9++, undefined, starterDeck(), botEcon9);
  assert(botEcon9.level === 4 && botEcon9.discount === 0 && copiesIn(bt9) === 1, "robo na rodada 9 gasta 10 de ouro (upgrade 7 + 1 carta)");
  const botEcon10 = { level: 3, discount: 1 };
  let botUid10 = 1;
  const bt10 = botTeamFor(10, undefined, [], () => 0, () => botUid10++, undefined, starterDeck(), botEcon10);
  assert(
    botEcon10.level === 3 && botEcon10.discount === 2 && copiesIn(bt10) === 3,
    "robo na rodada 10 gasta no maximo 9 de ouro (3 cartas, sem upgrade de 7)",
  );
  assert(goldForRound(10) === 10, "jogador continua com 10 de ouro na rodada 10");

  // Ghost antigo nao passa do teto da economia nova nas rodadas iniciais.
  const oldGhost = sanitizeTeam([
    { unitId: "muralha", stars: 3 },
    { unitId: "paladino", stars: 3 },
    { unitId: "cometa", stars: 3 },
  ]);
  const cappedEarly = capGhostTeam(oldGhost, 1);
  assert(cappedEarly.length === maxGhostUnitsForRound(1) && cappedEarly.every((u) => u.stars === 1), "ghost antigo limitado na rodada 1");
  assert(maxGhostUnitsForRound(1) <= 1 && maxGhostStarsForRound(1) === 1, "teto da rodada 1 e 1 unidade comum");
  assert(maxGhostStarsForRound(3) === 2 && maxGhostStarsForRound(8) >= 2, "estrelas do ghost liberam com as rodadas");

  // Simulacao de torneio com a economia nova, sem forcar ouro, termina sem travar.
  for (const seed of [271, 272, 273, 274]) {
    const tt = new Tournament(seed, { nickname: "Teste", avatar: "🦊", level: 1 }, starterDeck());
    tt.startNextRound();
    let guard = 0;
    let goldOk = true;
    while (!tt.finished && guard++ < 200) {
      if (tt.match.gold > 10) goldOk = false;
      autoPlay(tt.match);
      tt.resolveHumanFight();
      if (!tt.finished) tt.startNextRound();
    }
    assert(tt.finished, `torneio com economia nova termina sem travar (seed ${seed})`);
    assert(goldOk, "ouro do torneio nunca passa do teto de 10");
    assert(tt.entrants.every((e) => e.human || (e.botLevel ?? 1) >= 1), "robos guardam nivel de loja");
  }
}
console.log("v1.3.9 ok: ouro 3->10, carta a 3, upgrade manual com desconto, congelar no save e botoes");

// 17) v1.3.10: ghosts justos (schema, teto de copias, regras, fallback) e MMR basico
{
  // Assercao direta do teto de ouro dos robos na rodada 10.
  assert(BOT_GOLD_CAP === 9 && BOT_GOLD_CAP_FROM_ROUND === 10, "BOT_GOLD_CAP = 9 a partir da rodada 10");
  const capEcon = { level: 3, discount: 1 };
  let capUid = 1;
  const capTeam = botTeamFor(10, undefined, [], () => 0, () => capUid++, undefined, starterDeck(), capEcon);
  assert(
    capTeam.reduce((n, u) => n + 3 ** (u.stars - 1), 0) === 3 && capEcon.level === 3,
    "botTeamFor(10) usa o teto BOT_GOLD_CAP = 9 (3 cartas, sem upgrade)",
  );

  // Teto de copias viavel: soma ★=1, ★★=3, ★★★=9; ouro acumulado / 3, sem corte de bot.
  assert(RULES_VERSION === "1.3.9", "rulesVersion e a flag da economia v1.3.9");
  assert(maxGhostCopiesForRound(3) === 4 && maxGhostCopiesForRound(4) === 6 && maxGhostCopiesForRound(5) === 8, "teto de copias: R3 4, R4 6, R5 8");
  assert(goldForRound(10) === 10 && maxGhostCopiesForRound(10) === Math.floor((3 + 4 + 5 + 6 + 7 + 8 + 9 + 10 + 10 + 10) / 3), "teto de copias usa ouro sem corte de bot");

  const drawRules = makeRules(1717);
  const allowedId = unitsForRules(drawRules)[0].id;
  const disallowed = UNITS.find((u) => !u.hero && u.cls !== null && u.race !== null && !isAvailable(u, drawRules));
  assert(!!disallowed, "existe carta fora das regras da partida");
  const ctx: GhostDrawContext = {
    round: 4,
    self: "eu",
    mmr: 1000,
    classes: drawRules.classes,
    races: drawRules.races,
    neutralId: drawRules.neutralId,
    lastOpponent: null,
  };
  const mk = (owner: string, round: number, team: UnitInst[], extra: Partial<GhostCandidate> = {}): GhostCandidate => ({
    owner,
    nickname: owner,
    avatar: "🦊",
    level: 5,
    round,
    rulesVersion: RULES_VERSION,
    mmr: 1000,
    team,
    ...extra,
  });
  const unit = (id: string, stars: 1 | 2 | 3 = 1): UnitInst => ({ uid: 1, unitId: id, stars });

  // Teto de copias: R4 passa de 6 + 1 folga por ★★; 8 copias com 1 ★★ e descartado.
  const overR4 = mk("a", 4, [unit(allowedId, 2), unit(allowedId), unit(allowedId), unit(allowedId), unit(allowedId), unit(allowedId)]);
  assert(ghostCopies(overR4.team) === 8 && !isGhostEligible(overR4, ctx), "R4 acima do teto com folga do Portal e descartado");
  const okR4 = mk("a", 4, [unit(allowedId, 2), unit(allowedId), unit(allowedId), unit(allowedId)]);
  assert(ghostCopies(okR4.team) === 6 && isGhostEligible(okR4, ctx), "R4 com 6 copias e aceito");
  const portalTeam = [unit(allowedId), { uid: 2, unitId: "portal", stars: 1 as const }];
  assert(ghostCopies(portalTeam) === 1, "Portal nao conta como copia");

  // Snapshot invalido: economia incompativel, sem rulesVersion, vazio, de si mesmo.
  assert(!isGhostEligible(mk("a", 4, [unit(allowedId)], { rulesVersion: "1.3.8" }), ctx), "snapshot de economia antiga e descartado");
  const legacyGhost: GhostCandidate = mk("a", 4, [unit(allowedId)]);
  delete legacyGhost.rulesVersion;
  assert(!isGhostEligible(legacyGhost, ctx), "snapshot legado sem rulesVersion e descartado");
  assert(!isGhostEligible(mk("a", 4, []), ctx), "snapshot vazio e descartado");
  assert(!isGhostEligible(mk("eu", 4, [unit(allowedId)]), ctx), "snapshot do proprio jogador e descartado");
  assert(!isGhostEligible(mk("a", 3, [unit(allowedId)]), ctx), "snapshot de outra rodada e descartado");

  // Classe ou raca fora das regras sorteadas e descartado.
  const badTeam = mk("a", 4, [unit(disallowed!.id)]);
  assert(!isGhostTeamAllowed(badTeam.team, ctx) && !isGhostEligible(badTeam, ctx), "classe ou raca fora das regras e descartado");

  // Fallback para robo: sem ghost valido devolve null.
  assert(pickGhostCandidate([], ctx) === null, "sem ghost valido cai no robo (fallback)");
  assert(pickGhostCandidate([overR4, badTeam, legacyGhost], ctx) === null, "so com snapshots invalidos cai no robo (fallback)");

  // Nao-repeticao: evita o ultimo oponente se houver outro candidato valido.
  const pool2 = [mk("a", 4, [unit(allowedId)]), mk("b", 4, [unit(allowedId)])];
  const repeatCtx: GhostDrawContext = { ...ctx, lastOpponent: "a" };
  let sawB = true;
  for (let i = 0; i < 20; i++) {
    const chosen = pickGhostCandidate(pool2, repeatCtx, () => i / 20);
    if (!chosen || chosen.owner !== "b") sawB = false;
  }
  assert(sawB, "com 2 candidatos nao repete o ultimo oponente");
  const onlyLast = pickGhostCandidate([pool2[0]], repeatCtx, () => 0.5);
  assert(onlyLast !== null && onlyLast.owner === "a", "com 1 candidato pode repetir o oponente");

  // MMR: default 1000 em conta/snapshot legado, minimo 100.
  assert(DEFAULT_MMR === 1000 && MIN_MMR === 100, "MMR padrao 1000 e minimo 100");
  assert(normalizeMmr(undefined) === 1000 && normalizeMmr(null) === 1000 && normalizeMmr("x") === 1000, "conta ou snapshot legado sem MMR vira 1000");
  assert(normalizeMmr(50) === 100 && normalizeMmr(-5) === 100 && normalizeMmr(1234.9) === 1234, "MMR tem minimo 100 e vira inteiro");

  // Selecao por faixa de MMR +-200; amplia a janela se faltar candidato.
  const nearPool = [mk("a", 4, [unit(allowedId)], { mmr: 1000 }), mk("b", 4, [unit(allowedId)], { mmr: 1500 })];
  const nearCtx: GhostDrawContext = { ...ctx, mmr: 900 };
  let nearA = true;
  for (let i = 0; i < 20; i++) {
    const chosen = pickGhostCandidate(nearPool, nearCtx, () => i / 20);
    if (!chosen || chosen.owner !== "a") nearA = false;
  }
  assert(nearA, "prioriza ghost na faixa de +-200 de MMR");
  const farCtx: GhostDrawContext = { ...ctx, mmr: 5000 };
  const expanded = pickGhostCandidate(nearPool, farCtx, () => 0.5);
  assert(expanded !== null && (expanded.owner === "a" || expanded.owner === "b"), "amplia a janela de MMR se faltar candidato");

  // Delta de MMR por colocacao.
  assert(mmrDeltaForPlacement(1) === 40, "1o lugar: +40 de MMR");
  assert(mmrDeltaForPlacement(2) === 20 && mmrDeltaForPlacement(4) === 20, "2o ao 4o: +20 de MMR");
  assert(mmrDeltaForPlacement(5) === 5 && mmrDeltaForPlacement(8) === 5, "5o ao 8o: +5 de MMR");
  assert(mmrDeltaForPlacement(9) === -10 && mmrDeltaForPlacement(12) === -10, "9o ao 12o: -10 de MMR");
  assert(mmrDeltaForPlacement(13) === -20 && mmrDeltaForPlacement(16) === -20, "13o ao 16o: -20 de MMR");

  // Idempotencia: o mesmo torneio aplica o MMR uma vez so; minimo 100.
  const mmAcc: { mmr?: number; mmrApplied?: string[] } = { mmr: 1000 };
  const first = applyMmrOnce(mmAcc, "t-1", 1);
  assert(first.applied && first.delta === 40 && mmAcc.mmr === 1040, "fim do torneio atualiza o MMR (+40 no 1o)");
  const again = applyMmrOnce(mmAcc, "t-1", 1);
  assert(!again.applied && again.delta === 0 && mmAcc.mmr === 1040 && (mmAcc.mmrApplied ?? []).length === 1, "reload ou retry nao aplica o MMR de novo");
  const next = applyMmrOnce(mmAcc, "t-2", 16);
  assert(next.applied && mmAcc.mmr === 1020, "outro torneio aplica o delta da colocacao");
  const floorAcc: { mmr?: number; mmrApplied?: string[] } = { mmr: 100 };
  applyMmrOnce(floorAcc, "t-3", 16);
  assert(floorAcc.mmr === 100, "MMR nunca fica abaixo de 100");

  // Ultimo oponente persiste no save e sobrevive a reload; save antigo fica null.
  const tl = new Tournament(1718, { nickname: "Teste", avatar: "🦊", level: 1 }, starterDeck());
  tl.startNextRound();
  assert(tl.lastOpponentId === null, "torneio novo comeca sem ultimo oponente");
  assert(tl.applyGhost({ owner: "jogadora", nickname: "Jogadora", avatar: "🦊", level: 3, round: 1, rulesVersion: RULES_VERSION, mmr: 1000, team: [unit(allowedId)] }), "ghost valido entra no adversario");
  assert(tl.lastOpponentId === "jogadora", "torneio guarda o identificador do ultimo oponente");
  const sl = saveTournamentState(tl);
  assert(sl.lastOpponent === "jogadora", "ultimo oponente vai para o save");
  const rl = restoreTournamentState(JSON.parse(JSON.stringify(sl)));
  assert(!!rl && rl.lastOpponentId === "jogadora", "ultimo oponente sobrevive ao reload");
  const oldSave: any = JSON.parse(JSON.stringify(sl));
  delete oldSave.lastOpponent;
  const rold2 = restoreTournamentState(oldSave);
  assert(!!rold2 && rold2.lastOpponentId === null, "save antigo sem ultimo oponente restaura com null");
}
console.log("v1.3.10 ok: ghosts justos (schema, teto de copias, regras, fallback), nao-repeticao e MMR basico");

// 18) v1.3.11: Portal sem exploit (opcoes travadas), descarte por 1 de ouro,
// pendentes em ordem e save antigo com Portal sem opcoes
{
  const ids11 = ["broto", "pedrinha", "asa", "musgo", "lobo", "tartaruga", "cabra"];
  const sameChoices = (a: string[], b: string[]): boolean => [...a].sort().join(",") === [...b].sort().join(",");

  // Portal gerado ja nasce com as 3 opcoes salvas; fechar/reabrir e reload mantem
  const tGen = new Tournament(3010, { nickname: "Portal", avatar: "🦊", level: 1 }, starterDeck());
  tGen.startNextRound();
  tGen.match.hand = [
    { uid: 1001, unitId: "faisca", stars: 1 },
    { uid: 1002, unitId: "faisca", stars: 1 },
  ];
  tGen.match.human.field = [{ uid: 1003, unitId: "faisca", stars: 1 }];
  tGen.match.mergeHuman();
  const genPortal = tGen.match.hand.find((u) => u.unitId === PORTAL_ID);
  assert(!!genPortal, "fusao para 2 estrelas gera Portal na mao");
  const genSaved = tGen.match.portalChoices.get(genPortal!.uid);
  assert(!!genSaved && genSaved.length === 3, "Portal nasce com 3 opcoes sorteadas e salvas");
  const genIdx = tGen.match.hand.findIndex((u) => u.uid === genPortal!.uid);
  assert(tGen.match.openPortal(genIdx), "Portal gerado abre escolha");
  const genFirst = [...tGen.match.portalOffer!.choices];
  assert(sameChoices(genFirst, genSaved!), "abrir mostra as 3 opcoes sorteadas na geracao");
  tGen.match.cancelPortal();
  assert(tGen.match.openPortal(genIdx) && sameChoices(tGen.match.portalOffer!.choices, genFirst), "reabrir mantem as mesmas 3 opcoes");
  tGen.match.cancelPortal();
  const trGen = restoreTournamentState(JSON.parse(JSON.stringify(saveTournamentState(tGen))))!;
  const genIdx2 = trGen.match.hand.findIndex((u) => u.uid === genPortal!.uid);
  assert(genIdx2 >= 0 && trGen.match.openPortal(genIdx2), "Portal gerado reabre depois do reload");
  assert(sameChoices(trGen.match.portalOffer!.choices, genFirst), "reload mantem as mesmas 3 opcoes do Portal");
  trGen.match.cancelPortal();

  // Descarte: +1 de ouro na rodada, some da mao; nao vale com escolha aberta nem para carta comum
  assert(PORTAL_DISCARD_GOLD === 1, "descartar Portal da 1 de ouro");
  const mDis = new Match(3011);
  mDis.startRound();
  mDis.gold = 5;
  mDis.hand = [
    { uid: 10, unitId: PORTAL_ID, stars: 1 },
    { uid: 11, unitId: "faisca", stars: 1 },
  ];
  assert(!mDis.discardPortal(1), "descarte so vale para Portal");
  assert(mDis.openPortal(0) && !mDis.discardPortal(0), "nao descarta com a escolha do Portal aberta");
  mDis.cancelPortal();
  assert(mDis.discardPortal(0), "descarta Portal da mao");
  assert(mDis.gold === 6 && mDis.hand.length === 1 && mDis.hand[0].unitId === "faisca", "descartar da +1 de ouro e remove o Portal");
  assert(!mDis.portalChoices.has(10), "descartar limpa as opcoes do Portal");

  // Pendentes: entram em ordem ao abrir espaco, sobrevivem a reload e cada um guarda suas opcoes
  const tPend = new Tournament(3012, { nickname: "Portal", avatar: "🦊", level: 1 }, starterDeck());
  tPend.startNextRound();
  tPend.match.gold = 100;
  tPend.match.hand = ids11.map((id, k) => ({ uid: 1100 + k, unitId: id, stars: 1 as const }));
  tPend.match.human.field = [
    { uid: 1201, unitId: "faisca", stars: 1 },
    { uid: 1202, unitId: "faisca", stars: 1 },
  ];
  tPend.match.shop = ["faisca", null, null, null, null];
  assert(tPend.match.buy(0) && tPend.match.portalPending === 1, "Portal gerado com mao cheia fica pendente");
  tPend.match.human.field.push(
    { uid: 1203, unitId: "lobo", stars: 1 },
    { uid: 1204, unitId: "lobo", stars: 1 },
  );
  tPend.match.shop = ["lobo", null, null, null, null];
  assert(tPend.match.buy(0) && tPend.match.portalPending === 2, "segundo Portal pendente entra na fila");
  assert(
    tPend.match.hand.every((u) => u.unitId !== PORTAL_ID) && tPend.match.hand.length === HAND_SIZE,
    "mao cheia mantem os Portais pendentes fora da mao",
  );
  const pend1 = { uid: tPend.match.pendingPortals[0].uid, choices: [...tPend.match.pendingPortals[0].choices] };
  const pend2 = { uid: tPend.match.pendingPortals[1].uid, choices: [...tPend.match.pendingPortals[1].choices] };
  assert(
    pend1.uid !== pend2.uid && pend1.choices.length === 3 && pend2.choices.length === 3,
    "cada Portal pendente guarda suas proprias opcoes",
  );
  const svPend = JSON.parse(JSON.stringify(saveTournamentState(tPend)));
  const trPend = restoreTournamentState(svPend)!;
  assert(!!trPend && trPend.match.portalPending === 2, "Portais pendentes sobrevivem ao reload");
  assert(
    trPend.match.pendingPortals.map((p) => p.uid).join(",") === `${pend1.uid},${pend2.uid}`,
    "fila de pendentes mantem a ordem no reload",
  );
  assert(trPend.match.sell("hand", 0) && trPend.match.portalPending === 1, "abrir espaco faz um pendente entrar");
  const entered1 = trPend.match.hand.find((u) => u.unitId === PORTAL_ID);
  assert(!!entered1 && entered1.uid === pend1.uid, "primeiro pendente entra primeiro");
  assert(sameChoices(trPend.match.portalChoices.get(pend1.uid) ?? [], pend1.choices), "opcoes do pendente valem ao entrar na mao");
  assert(trPend.match.sell("hand", 0) && trPend.match.portalPending === 0, "segundo espaco faz o outro pendente entrar");
  const portalsInHand = trPend.match.hand.filter((u) => u.unitId === PORTAL_ID);
  assert(
    portalsInHand.length === 2 && portalsInHand[0].uid === pend1.uid && portalsInHand[1].uid === pend2.uid,
    "multiplos pendentes entram um por vez, em ordem",
  );
  assert(sameChoices(trPend.match.portalChoices.get(pend2.uid) ?? [], pend2.choices), "opcoes do segundo pendente valem ao entrar na mao");
  // Save antigo so tinha a quantidade de pendentes (sem opcoes): migra para a fila.
  const legacyPend: any = JSON.parse(JSON.stringify(svPend));
  delete legacyPend.match.pendingPortals;
  legacyPend.match.portalPending = 2;
  const trLegacyPend = restoreTournamentState(legacyPend);
  assert(!!trLegacyPend && trLegacyPend.match.portalPending === 2, "save antigo com portalPending numerico migra para a fila");
  assert(
    trLegacyPend!.match.sell("hand", 0) && trLegacyPend!.match.hand.filter((u) => u.unitId === PORTAL_ID).length === 1,
    "pendente de save antigo entra ao abrir espaco"
  );

  // Escolha que completa trio funde na hora e gera novo Portal com opcoes proprias travadas
  const mFuse = new Match(3013);
  mFuse.startRound();
  mFuse.hand = [{ uid: 20, unitId: PORTAL_ID, stars: 1 }];
  assert(mFuse.openPortal(0), "Portal abre para escolha que funde");
  const fusePick = mFuse.portalOffer!.choices[0];
  mFuse.hand.push(
    { uid: 21, unitId: fusePick, stars: 1 },
    { uid: 22, unitId: fusePick, stars: 1 },
  );
  assert(mFuse.choosePortal(fusePick), "escolhe carta que completa trio");
  assert(mFuse.hand.some((u) => u.unitId === fusePick && u.stars === 2), "escolha que completa trio funde na hora");
  const newPortal = mFuse.hand.find((u) => u.unitId === PORTAL_ID);
  assert(!!newPortal && newPortal.uid !== 20, "trio gera novo Portal com uid proprio");
  const newChoices = mFuse.portalChoices.get(newPortal!.uid);
  assert(!!newChoices && newChoices.length === 3, "novo Portal ja nasce com 3 opcoes travadas");
  const newIdx = mFuse.hand.findIndex((u) => u.uid === newPortal!.uid);
  assert(mFuse.openPortal(newIdx), "novo Portal abre escolha");
  const newFirst = [...mFuse.portalOffer!.choices];
  assert(sameChoices(newFirst, newChoices!), "novo Portal mostra as opcoes proprias");
  mFuse.cancelPortal();
  assert(mFuse.openPortal(newIdx) && sameChoices(mFuse.portalOffer!.choices, newFirst), "novo Portal mantem as opcoes ao reabrir");
  mFuse.cancelPortal();

  // Save antigo com Portal na mao sem opcoes salvas: mantem o Portal e sorteia uma vez ao abrir
  const tOld = new Tournament(3014, { nickname: "Portal", avatar: "🦊", level: 1 }, starterDeck());
  tOld.startNextRound();
  tOld.match.hand = [{ uid: 900, unitId: PORTAL_ID, stars: 1 }];
  const oldRaw: any = JSON.parse(JSON.stringify(saveTournamentState(tOld)));
  delete oldRaw.match.portalChoices;
  delete oldRaw.match.portalOffer;
  delete oldRaw.match.pendingPortals;
  delete oldRaw.match.portalPending;
  const trOld = restoreTournamentState(oldRaw);
  assert(!!trOld && trOld.match.hand.some((u) => u.uid === 900 && u.unitId === PORTAL_ID), "save antigo sem opcoes mantem o Portal");
  assert(trOld!.match.openPortal(0), "Portal antigo abre sem opcoes salvas");
  const oldFirst = [...trOld!.match.portalOffer!.choices];
  assert(oldFirst.length === 3, "Portal antigo sorteia 3 opcoes ao abrir");
  trOld!.match.cancelPortal();
  assert(trOld!.match.openPortal(0) && sameChoices(trOld!.match.portalOffer!.choices, oldFirst), "Portal antigo trava as opcoes depois de abrir");
  trOld!.match.cancelPortal();
  const trOld2 = restoreTournamentState(JSON.parse(JSON.stringify(saveTournamentState(trOld!))))!;
  assert(!!trOld2 && trOld2.match.openPortal(0) && sameChoices(trOld2.match.portalOffer!.choices, oldFirst), "opcoes sorteadas do Portal antigo persistem no reload");
}
console.log("v1.3.11 ok: Portal com opcoes travadas, descarte por 1 de ouro, pendentes em ordem e migracao");

// 19) v1.3.12: teto de ghost com carta gratis do Portal (R4/R5), ghost salvo no
// save sem reroll, save preservado no retry idempotente e Portal sempre com 3 opcoes
{
  // Portal sempre com 3 opcoes: pool elegivel de 2 tipos repete um tipo elegivel.
  let mDupPool: Match | null = null;
  let dupIds: string[] = [];
  for (let seed = 3200; seed < 3250 && !mDupPool; seed++) {
    const probe = new Match(seed);
    const lvl1 = unitsForRules(probe.rules).filter((u) => !u.hero && u.cost === 1);
    const ids = [...new Set(lvl1.map((u) => u.id))];
    if (ids.length < 2) continue;
    const cand = new Match(seed, ids.slice(0, 2));
    cand.startRound();
    if (cand.shopPool().length === 2) {
      mDupPool = cand;
      dupIds = ids.slice(0, 2);
    }
  }
  assert(!!mDupPool, "existe partida com pool elegivel de 2 tipos");
  const mp = mDupPool!;
  mp.hand = [{ uid: 500, unitId: PORTAL_ID, stars: 1 }];
  assert(mp.openPortal(0), "Portal abre com pool de 2 tipos");
  const three = mp.portalOffer!.choices;
  assert(
    three.length === 3 && three.every((id) => dupIds.includes(id)) && new Set(three).size < 3,
    "Portal completa 3 opcoes repetindo tipo elegivel",
  );
  mp.cancelPortal();
  // Save/reload mantem as 3 opcoes, inclusive repetidas.
  const tDup = new Tournament(3201, { nickname: "Portal", avatar: "🦊", level: 1 }, starterDeck());
  tDup.startNextRound();
  tDup.match.hand = [{ uid: 501, unitId: PORTAL_ID, stars: 1 }];
  const dPool = tDup.match.shopPool().filter((u) => u.cost <= tDup.match.shopLevel());
  const dA = dPool[0].id;
  const dB = dPool[1]?.id ?? dA;
  tDup.match.portalChoices.set(501, [dA, dA, dB]);
  const rDup = restoreTournamentState(JSON.parse(JSON.stringify(saveTournamentState(tDup))))!;
  assert(!!rDup && rDup.match.openPortal(0), "Portal com opcoes repetidas reabre depois do reload");
  const rChoices = rDup.match.portalOffer!.choices;
  assert(
    rChoices.length === 3 && [...rChoices].sort().join(",") === [dA, dA, dB].sort().join(","),
    "reload preserva as 3 opcoes do Portal mesmo com repeticao",
  );
  rDup.match.cancelPortal();

  // Teto de ghost com Portal real: Match compra, funde e escolhe carta do Portal na R4 e R5.
  const probeGhost = new Match(3210);
  const cost1Ghost = [
    ...new Set(unitsForRules(probeGhost.rules).filter((u) => !u.hero && u.cost === 1).map((u) => u.id)),
  ];
  assert(cost1Ghost.length >= 2, "regras da partida de ghost tem 2 tipos de custo 1");
  const ghostA = cost1Ghost[0];
  const ghostB = cost1Ghost[1];
  const mGhost = new Match(3210, [ghostA, ghostB]);
  const usePortalsFor = (g: Match, target: string): void => {
    for (let k = 0; k < 20; k++) {
      const pi = g.hand.findIndex((u) => u.unitId === PORTAL_ID);
      if (pi < 0) break;
      if (!g.openPortal(pi)) break;
      const pick = g.portalOffer!.choices.includes(target) ? target : g.portalOffer!.choices[0];
      if (!g.choosePortal(pick)) {
        g.cancelPortal();
        break;
      }
    }
  };
  const moveHandToField = (g: Match): void => {
    while (g.hand.some((u) => u.unitId !== PORTAL_ID) && g.human.field.length < FIELD_SIZE) {
      const hi = g.hand.findIndex((u) => u.unitId !== PORTAL_ID);
      g.moveHandToField(hi, g.human.field.length);
    }
  };
  const ghostRound = (g: Match, buyId: string, portalPick: string): void => {
    let buys = 0;
    while (g.gold >= SHOP_CARD_COST && buys++ < 10) {
      g.shop = [buyId, null, null, null, null];
      if (!g.buy(0)) break;
    }
    usePortalsFor(g, portalPick);
    moveHandToField(g);
    usePortalsFor(g, portalPick);
    moveHandToField(g);
  };
  const ghostCtx = (round: number): GhostDrawContext => ({
    round,
    self: "eu",
    mmr: 1000,
    classes: mGhost.rules.classes,
    races: mGhost.rules.races,
    neutralId: mGhost.rules.neutralId,
    lastOpponent: null,
  });
  const ghostCandidate = (team: UnitInst[], round: number): GhostCandidate => ({
    owner: "outro",
    nickname: "Outro",
    avatar: "🦊",
    level: 5,
    round,
    rulesVersion: RULES_VERSION,
    mmr: 1000,
    team,
  });
  const ghostPlan: { buy: string; pick: string }[] = [
    { buy: ghostA, pick: ghostA },
    { buy: ghostA, pick: ghostA },
    { buy: ghostA, pick: ghostB },
    { buy: ghostB, pick: ghostA },
    { buy: ghostA, pick: ghostB },
  ];
  for (let r = 1; r <= 4; r++) {
    mGhost.startRound();
    ghostRound(mGhost, ghostPlan[r - 1].buy, ghostPlan[r - 1].pick);
  }
  const teamR4 = [...mGhost.human.field];
  const copiesR4 = ghostCopies(teamR4);
  const freeR4 = ghostPortalFreeCopies(teamR4);
  assert(freeR4 >= 1 && freeR4 === teamR4.filter((u) => u.stars >= 2).length, "R4 guarda 1 folga por unidade 2+ estrelas");
  assert(copiesR4 > maxGhostCopiesForRound(4), "time legitimo de R4 passa do teto antigo sem a folga");
  assert(copiesR4 <= maxGhostCopiesForTeam(teamR4, 4), "teto novo de R4 soma 1 por unidade 2+ estrelas");
  assert(isGhostEligible(ghostCandidate(teamR4, 4), ghostCtx(4)), "snapshot legitimo de R4 passa no filtro de ghost");
  const cappedR4 = capGhostTeam(teamR4, 4);
  assert(
    ghostCopies(cappedR4) === copiesR4 &&
      cappedR4.map((u) => u.stars).sort().join(",") === teamR4.map((u) => u.stars).sort().join(","),
    "capGhostTeam nao rebaixa o time legitimo de R4",
  );
  mGhost.startRound();
  ghostRound(mGhost, ghostPlan[4].buy, ghostPlan[4].pick);
  const teamR5 = [...mGhost.human.field];
  const copiesR5 = ghostCopies(teamR5);
  const freeR5 = ghostPortalFreeCopies(teamR5);
  assert(freeR5 >= 1 && copiesR5 > maxGhostCopiesForRound(5), "time legitimo de R5 passa do teto antigo sem a folga");
  assert(copiesR5 <= maxGhostCopiesForTeam(teamR5, 5), "teto novo de R5 soma 1 por unidade 2+ estrelas");
  assert(isGhostEligible(ghostCandidate(teamR5, 5), ghostCtx(5)), "snapshot legitimo de R5 passa no filtro de ghost");

  // Ghost aplicado à rodada persiste no save e sobrevive ao reload sem trocar.
  const tGhost = new Tournament(3220, { nickname: "Save", avatar: "🦊", level: 1 }, starterDeck());
  tGhost.startNextRound();
  const gUnit = sanitizeTeam([{ unitId: tGhost.match.shopPool()[0].id, stars: 1 }]);
  const ghostIn = {
    owner: "jogadora",
    nickname: "Jogadora",
    avatar: "🦊",
    level: 4,
    round: tGhost.match.round,
    rulesVersion: RULES_VERSION,
    mmr: 1000,
    team: gUnit,
  };
  assert(tGhost.applyGhost(ghostIn), "ghost valido entra no torneio");
  const svGhost: any = JSON.parse(JSON.stringify(saveTournamentState(tGhost)));
  assert(!!svGhost.ghost && svGhost.ghost.owner === "jogadora", "ghost aplicado vai para o save");
  const rGhost = restoreTournamentState(svGhost)!;
  assert(
    !!rGhost && rGhost.humanGhost()?.owner === "jogadora" && rGhost.humanGhost()?.nickname === "Jogadora",
    "reload reutiliza o ghost salvo da rodada",
  );
  assert(
    rGhost.humanGhost()?.team.map((u) => `${u.unitId}:${u.stars}`).join(",") ===
      tGhost.humanGhost()?.team.map((u) => `${u.unitId}:${u.stars}`).join(","),
    "ghost salvo no reload mantem o mesmo time",
  );
  const rGhost2 = restoreTournamentState(JSON.parse(JSON.stringify(saveTournamentState(rGhost))))!;
  assert(rGhost2.humanGhost()?.owner === "jogadora", "salvar de novo mantem o mesmo ghost (sem reroll)");
  const oldGhostSave: any = JSON.parse(JSON.stringify(svGhost));
  delete oldGhostSave.ghost;
  const rOldGhost = restoreTournamentState(oldGhostSave);
  assert(!!rOldGhost && rOldGhost.humanGhost() === null, "save antigo sem ghost restaura sem ghost");

  // Resultado final: save fica preservado se o POST falhar; retry com o mesmo id e idempotente.
  const tFin = new Tournament(3230, { nickname: "Retry", avatar: "🦊", level: 1 }, starterDeck());
  tFin.startNextRound();
  let finGuard = 0;
  let saveBeforeFinal: any = null;
  while (!tFin.finished && finGuard++ < 200) {
    autoPlay(tFin.match);
    const before = JSON.parse(JSON.stringify(saveTournamentState(tFin)));
    const out = tFin.resolveHumanFight();
    if (out.finished) {
      saveBeforeFinal = before;
      break;
    }
    tFin.startNextRound();
  }
  assert(tFin.finished && !!saveBeforeFinal, "torneio de teste do retry termina");
  // POST falhou: o save continua valido e reaproveita o mesmo torneio (mesmo tournamentId).
  const rFin = restoreTournamentState(saveBeforeFinal);
  assert(!!rFin && `t${rFin.seed}` === `t${tFin.seed}`, "save preservado no retry reusa o mesmo torneio");
  const accRes: {
    xp: number;
    level: number;
    tournaments: number;
    coins: number;
    wins: number;
    history: { at: number; placement: number; groupWins: number; groupDraws: number; qualified: boolean; livesWins: number; champion: boolean; xp: number; coins: number }[];
    mmr?: number;
    mmrApplied?: string[];
    lastResultAt?: number;
    lastSeenAt?: number;
  } = { xp: 0, level: 1, tournaments: 0, coins: START_COINS, wins: 0, history: [], mmr: DEFAULT_MMR, mmrApplied: [] };
  const resId = `t${tFin.seed}`;
  const summaryFin = tFin.humanSummary();
  const firstRes = applyResultOnce(accRes, resId, summaryFin, tFin.placement, 1_000_000);
  assert(firstRes.applied && !firstRes.duplicate && !firstRes.cooldown, "retry grava o resultado uma vez");
  const afterFirst = {
    xp: accRes.xp,
    coins: accRes.coins,
    mmr: accRes.mmr,
    tournaments: accRes.tournaments,
    history: accRes.history.length,
  };
  const retryRes = applyResultOnce(accRes, resId, summaryFin, tFin.placement, 1_000_100);
  assert(retryRes.duplicate && !retryRes.applied && !retryRes.cooldown, "retry com o mesmo tournamentId e idempotente");
  assert(
    accRes.xp === afterFirst.xp &&
      accRes.coins === afterFirst.coins &&
      accRes.mmr === afterFirst.mmr &&
      accRes.tournaments === afterFirst.tournaments &&
      accRes.history.length === afterFirst.history,
    "retry nao aplica XP, moedas ou MMR de novo",
  );
}
console.log("v1.3.12 ok: teto de ghost com Portal (R4/R5), ghost persistido no save, retry idempotente e Portal com 3 opcoes");

// 20) v1.3.13: reload no meio da preparação com ghost mantém o torneio, save
// antigo (v1.3.11) restaura e save danificado é restaurado o máximo possível
{
  const quiet = <T>(fn: () => T): T => {
    const oe = console.error;
    const ow = console.warn;
    console.error = () => {};
    console.warn = () => {};
    try {
      return fn();
    } finally {
      console.error = oe;
      console.warn = ow;
    }
  };
  const unitKey = (u: UnitInst): string => `${u.uid}:${u.unitId}:${u.stars}:${(u.items ?? []).join("+")}`;
  const t = new Tournament(3301, { nickname: "Reload", avatar: "🦊", level: 2 }, starterDeck());
  t.startNextRound();
  const pool = t.match.shopPool();
  const allowedId = pool.find((u) => u.cost === 1)?.id ?? pool[0].id;
  const ghostTeam = sanitizeTeam([{ unitId: allowedId, stars: 1 }]);
  assert(
    t.applyGhost({ owner: "jogadora", nickname: "Jogadora", avatar: "🐺", level: 3, round: 1, rulesVersion: RULES_VERSION, mmr: 1020, team: ghostTeam }),
    "ghost entra na preparacao R1",
  );
  const buyIdx = t.match.shop.findIndex((id, i) => !!id && t.match.canBuy(i));
  assert(buyIdx >= 0 && t.match.buy(buyIdx), "compra carta no meio da preparacao");
  const hi = t.match.hand.findIndex((u) => u.unitId !== PORTAL_ID);
  assert(hi >= 0 && t.match.moveHandToField(hi, 0), "coloca carta no campo");
  const st: any = JSON.parse(JSON.stringify(saveTournamentState(t)));
  const tr = restoreTournamentState(st)!;
  assert(!!tr, "save no meio da preparacao com ghost restaura");
  const opp = t.humanOpponent();
  const oppR = tr.humanOpponent();
  assert(tr.seed === t.seed && tr.match.round === t.match.round && tr.phase === t.phase, "restore mantem torneio, rodada e fase");
  assert(!!opp && !!oppR && oppR.id === opp.id && oppR.name === opp.name, "restore mantem o mesmo oponente");
  assert(tr.humanGhost()?.owner === "jogadora" && tr.humanGhost()?.nickname === "Jogadora", "restore mantem o ghost da rodada");
  assert(
    (tr.humanGhost()?.team ?? []).map((u) => `${u.unitId}:${u.stars}`).join(",") ===
      (t.humanGhost()?.team ?? []).map((u) => `${u.unitId}:${u.stars}`).join(","),
    "restore mantem o time do ghost",
  );
  assert(tr.match.gold === t.match.gold, "restore mantem o ouro");
  assert(tr.match.hand.map(unitKey).join(",") === t.match.hand.map(unitKey).join(","), "restore mantem a mao");
  assert(tr.match.human.field.map(unitKey).join(",") === t.match.human.field.map(unitKey).join(","), "restore mantem o campo");
  assert(tr.match.shop.join(",") === t.match.shop.join(","), "restore mantem a loja");
  assert(tr.lastOpponentId === t.lastOpponentId, "restore mantem o ultimo oponente");

  // Reload simulado duas vezes seguidas: salvar de novo e restaurar de novo.
  const st2: any = JSON.parse(JSON.stringify(saveTournamentState(tr)));
  const tr2 = restoreTournamentState(st2)!;
  assert(!!tr2, "segundo reload mantem o torneio");
  assert(
    tr2.seed === t.seed &&
      tr2.match.round === t.match.round &&
      tr2.match.gold === t.match.gold &&
      tr2.match.shop.join(",") === t.match.shop.join(",") &&
      tr2.match.hand.map(unitKey).join(",") === t.match.hand.map(unitKey).join(",") &&
      tr2.match.human.field.map(unitKey).join(",") === t.match.human.field.map(unitKey).join(",") &&
      tr2.humanGhost()?.owner === "jogadora",
    "reload duas vezes mantem torneio, ghost, ouro, mao, campo e loja",
  );

  // Save v1.3.11 sem ghost (e sem lastOpponent) restaura.
  const old: any = JSON.parse(JSON.stringify(st));
  delete old.ghost;
  delete old.lastOpponent;
  const trOld = restoreTournamentState(old);
  assert(
    !!trOld &&
      trOld.seed === t.seed &&
      trOld.match.round === t.match.round &&
      trOld.match.gold === t.match.gold &&
      trOld.match.shop.join(",") === t.match.shop.join(",") &&
      trOld.match.hand.map(unitKey).join(",") === t.match.hand.map(unitKey).join(",") &&
      trOld.match.human.field.map(unitKey).join(",") === t.match.human.field.map(unitKey).join(",") &&
      trOld.humanGhost() === null &&
      trOld.lastOpponentId === null,
    "save v1.3.11 sem ghost restaura",
  );

  // Save danificado não é apagado: registra o motivo e restaura o máximo possível.
  const badGhost: any = JSON.parse(JSON.stringify(st));
  badGhost.ghost = { owner: 123, round: 99, team: "lixo" };
  const trBadGhost = quiet(() => restoreTournamentState(badGhost));
  assert(
    !!trBadGhost &&
      trBadGhost.match.round === t.match.round &&
      trBadGhost.match.gold === t.match.gold &&
      trBadGhost.match.shop.join(",") === t.match.shop.join(",") &&
      trBadGhost.match.human.field.map(unitKey).join(",") === t.match.human.field.map(unitKey).join(","),
    "ghost invalido nao apaga o save",
  );
  const badRes: any = JSON.parse(JSON.stringify(st));
  badRes.resolved = { round: 99, phase: "x", winner: "z" };
  const trBadRes = quiet(() => restoreTournamentState(badRes));
  assert(
    !!trBadRes &&
      trBadRes.resolved === null &&
      trBadRes.match.round === t.match.round &&
      trBadRes.match.gold === t.match.gold &&
      trBadRes.match.hand.map(unitKey).join(",") === t.match.hand.map(unitKey).join(",") &&
      trBadRes.match.human.field.map(unitKey).join(",") === t.match.human.field.map(unitKey).join(",") &&
      trBadRes.match.shop.join(",") === t.match.shop.join(","),
    "resultado invalido nao apaga o save",
  );
  const badEntrants: any = JSON.parse(JSON.stringify(st));
  badEntrants.entrants = "lixo";
  badEntrants.match.hand = "lixo";
  const trBadEntrants = quiet(() => restoreTournamentState(badEntrants));
  assert(
    !!trBadEntrants &&
      trBadEntrants.match.round === t.match.round &&
      trBadEntrants.match.gold === t.match.gold &&
      trBadEntrants.match.shop.join(",") === t.match.shop.join(",") &&
      trBadEntrants.match.human.field.map(unitKey).join(",") === t.match.human.field.map(unitKey).join(","),
    "save danificado restaura rodada, ouro, campo e loja",
  );
}
console.log("v1.3.13 ok: reload no meio da preparacao com ghost mantem torneio, save v1.3.11 e save danificado restauram");

// 21) v1.3.14: sinergia visivel e rebalanceada (racas 5, defesa, log, painel, deltas)
{
  // Racas 5: ataque cai pela metade; Besta 4 mantem +2/+4; defesa sobe.
  // Undead ativo no draft (draft: true), nas regras (3 de 5) e nas sinergias.
  const undead = RACES.find((r) => r.id === "undead");
  assert(!!undead && undead.draft === true, "undead em RACES com draft: true");
  assert(RACE_BY_ID["undead"] !== undefined, "RACE_BY_ID tem undead");
  assert(DRAFT_RACES.some((r) => r.id === "undead"), "DRAFT_RACES com undead");
  assert(DRAFT_RACES.length === 5, "5 racas de draft");
  let sawUndeadRule = false;
  for (let s = 1; s <= 200; s++) {
    const rr = makeRules(s);
    assert(rr.races.length === 3 && new Set(rr.races).size === 3, "3 racas unicas por partida");
    if (rr.races.includes("undead" as RaceId)) sawUndeadRule = true;
  }
  assert(sawUndeadRule, "undead pode entrar nas regras (3 de 5)");
  const synUndead = synergiesFor([
    { uid: 1, unitId: "esqueleto", stars: 1 },
    { uid: 2, unitId: "zumbi", stars: 1 },
  ]).find((x) => x.kind === "raca" && x.id === "undead");
  assert(!!synUndead && synUndead.count === 2 && synUndead.tier === 0, "sinergias listam undead e ativam 2/4");
  assert(RACE_BY_ID["undead"].tiers[0].atk === 1 && RACE_BY_ID["undead"].tiers[0].hp === 1, "Undead 2: +1 atk e +1 hp");
  assert(RACE_BY_ID["undead"].tiers[1].atk === 2 && RACE_BY_ID["undead"].tiers[1].hp === 2, "Undead 4: +2 atk e +2 hp");
  assert(RACE_BY_ID["humano"].tiers[1].atk === 2 && RACE_BY_ID["humano"].tiers[1].hp === 2, "Humano 4: +2 atk e +2 hp");
  assert(RACE_BY_ID["elfo"].tiers[1].atk === 2 && RACE_BY_ID["elfo"].tiers[1].hp === 4, "Elfo 4: +2 atk e +4 hp");
  assert(RACE_BY_ID["besta"].tiers[1].atk === 2 && RACE_BY_ID["besta"].tiers[1].hp === 4, "Besta 4: +2 atk e +4 hp");
  assert(RACE_BY_ID["anao"].tiers[1].hp === 6 && (RACE_BY_ID["anao"].tiers[1].grant ?? []).includes("escudo"), "Anao 4: +6 hp e Escudo");
  assert(RACE_BY_ID["anao"].tiers[0].hp === 2 && (RACE_BY_ID["anao"].tiers[0].grant ?? []).includes("escudo"), "Anao 2: +2 hp e Escudo proprio");
  assert(RACE_BY_ID["besta"].tiers[0].atk === 1 && RACE_BY_ID["besta"].tiers[0].hp === 2, "Besta 2: +1 atk e +2 hp");
  assert(CLASS_BY_ID["ladina"].tiers[1].atk === 4, "Sombra 4 mantem +4 atk");
  assert(CLASS_BY_ID["feiticeira"].tiers[1].atk === 4 && CLASS_BY_ID["feiticeira"].tiers[1].hp === 2, "Magia 4 mantem +4 atk e +2 hp");
  assert(CLASS_BY_ID["fera"].tiers[0].atk === 1 && CLASS_BY_ID["fera"].tiers[0].hp === 1 && CLASS_BY_ID["fera"].tiers[1].atk === 3 && CLASS_BY_ID["fera"].tiers[1].hp === 3, "Fera mantem +1/+1 e +3/+3");
  assert(CLASS_BY_ID["guardiao"].tiers[1].hp === 8 && (CLASS_BY_ID["guardiao"].tiers[1].grant ?? []).includes("provocar"), "Guarda 4 mantem +8 hp e Provocar");
  assert(!!CLASS_BY_ID["guardiao"].tiers[0].shieldLowest && CLASS_BY_ID["guardiao"].tiers[0].hp === 4, "Guarda 2: +4 hp e Escudo no menor HP");

  const dummy: UnitInst[] = [{ uid: 99, unitId: "tartaruga", stars: 1 }];

  // Humano 4 (classes variadas, sem sinergia de classe): +2 atk e +2 hp.
  const humans: UnitInst[] = [
    { uid: 1, unitId: "gatuno", stars: 1 },
    { uid: 2, unitId: "curandeira", stars: 1 },
    { uid: 3, unitId: "cacador", stars: 1 },
    { uid: 4, unitId: "paladino", stars: 1 },
  ];
  const rHum = simulate(humans, dummy, 3, 4);
  assert(
    rHum.startA[0].atk === UNIT_BY_ID["gatuno"].atk + 2 && rHum.startA[0].hp === UNIT_BY_ID["gatuno"].hp + 2,
    "Humano 4 soma +2 atk e +2 hp",
  );

  // Elfo 4: faisca (Sombra sozinha) ganha +2 atk e +4 hp da raca.
  const elfos: UnitInst[] = [
    { uid: 1, unitId: "faisca", stars: 1 },
    { uid: 2, unitId: "broto", stars: 1 },
    { uid: 3, unitId: "garca", stars: 1 },
    { uid: 4, unitId: "raposa_nove", stars: 1 },
  ];
  const rElf4 = simulate(elfos, dummy, 3, 4);
  assert(
    rElf4.startA[0].atk === UNIT_BY_ID["faisca"].atk + 2 && rElf4.startA[0].hp === UNIT_BY_ID["faisca"].hp + 4,
    "Elfo 4 soma +2 atk e +4 hp",
  );

  // Besta 2: tartaruga (Guarda/Besta) ganha +1 atk e +2 hp.
  const rBesta2 = simulate(
    [
      { uid: 1, unitId: "tartaruga", stars: 1 },
      { uid: 2, unitId: "asa", stars: 1 },
    ],
    dummy,
    3,
    2,
  );
  assert(
    rBesta2.startA[0].atk === UNIT_BY_ID["tartaruga"].atk + 1 && rBesta2.startA[0].hp === UNIT_BY_ID["tartaruga"].hp + 2,
    "Besta 2 soma +1 atk e +2 hp",
  );

  // Guarda 2: +4 hp nos Guardas e Escudo no aliado de menor vida (faisca, hp 1).
  const rGuarda2 = simulate(
    [
      { uid: 1, unitId: "escudeiro", stars: 1 },
      { uid: 2, unitId: "tartaruga", stars: 1 },
      { uid: 3, unitId: "faisca", stars: 1 },
    ],
    dummy,
    3,
    2,
  );
  assert(rGuarda2.startA[0].hp === UNIT_BY_ID["escudeiro"].hp + 4, "Guarda 2 soma +4 hp");
  assert(rGuarda2.startA[2].escudo && !rGuarda2.startA[1].escudo, "Guarda 2 da Escudo so ao aliado de menor vida");

  // Anao 2: +2 hp e Escudo proprio (pedrinha + escaravelho = tambem Guarda 2).
  const rAnao2 = simulate(
    [
      { uid: 1, unitId: "pedrinha", stars: 1 },
      { uid: 2, unitId: "escaravelho", stars: 1 },
    ],
    dummy,
    3,
    2,
  );
  assert(
    rAnao2.startA[0].hp === UNIT_BY_ID["pedrinha"].hp + 2 + 4 && rAnao2.startA[0].escudo,
    "Anao 2 soma +2 hp e da Escudo proprio",
  );

  // Guarda 4: +8 hp e Provocar (ursozinho ganha Provocar).
  const rGuarda4 = simulate(
    [
      { uid: 1, unitId: "escudeiro", stars: 1 },
      { uid: 2, unitId: "tartaruga", stars: 1 },
      { uid: 3, unitId: "pedrinha", stars: 1 },
      { uid: 4, unitId: "ursozinho", stars: 1 },
    ],
    dummy,
    3,
    4,
  );
  assert(rGuarda4.startA[1].hp === UNIT_BY_ID["tartaruga"].hp + 8 + 2, "Guarda 4 soma +8 hp (e Besta 2 +2 hp)");
  assert(rGuarda4.startA[3].keywords.includes("provocar"), "Guarda 4 da Provocar");

  // Delta de stats finais: faisca e gatuno com Sombra 2 somam +2 atk e 0 hp.
  const sbFaisca = synergyBonusFor(twoLadinas, twoLadinas[0]);
  const sbGatuno = synergyBonusFor(twoLadinas, twoLadinas[1]);
  assert(sbFaisca.atk === 2 && sbFaisca.hp === 0 && sbGatuno.atk === 2 && sbGatuno.hp === 0, "delta de sinergia por unidade");
  assert(makeFighter(twoLadinas[0]).atk + sbFaisca.atk === rSyn.startA[0].atk, "stat final = base + delta");

  // Log de ativacao uma vez por sinergia, dos dois lados.
  const rLog = simulate(twoLadinas, twoLadinas, 9, 1);
  const logSyn = rLog.steps.filter((s) => s.text.startsWith("Sinergia "));
  assert(logSyn.filter((s) => s.text === "Sinergia Sombra 2 ativa: +2⚔").length === 2, "log registra Sombra 2 dos dois lados");
  assert(logSyn.some((s) => s.hit.side === "a") && logSyn.some((s) => s.hit.side === "b"), "log de sinergia tem lado a e lado b");
  assert(!logSyn.some((s) => s.text.includes("Sinergia Elfo") || s.text.includes("Sinergia Humano")), "sinergia inativa nao aparece no log");

  // Painel: so classes/racas das regras da partida, contagem limitada a 4/4.
  let seedLR = -1;
  for (let s = 1; s < 500; s++) {
    const rr = makeRules(s);
    if (rr.classes.includes("ladina") && rr.races.includes("elfo")) {
      seedLR = s;
      break;
    }
  }
  assert(seedLR > 0, "existe partida com Sombra e Elfo");
  const rLR = makeRules(seedLR);
  const sixFaiscas: UnitInst[] = Array.from({ length: 6 }, (_, i) => ({ uid: i + 1, unitId: "faisca", stars: 1 }));
  const panel = synergyPanelFor(sixFaiscas, rLR);
  assert(panel.length === 2 && panel.every((s) => s.count > 0), "painel mostra so as regras ativas da partida");
  assert(
    panel.every((s) => (s.kind === "classe" ? rLR.classes.includes(s.id as ClassId) : rLR.races.includes(s.id as RaceId))),
    "painel sem classe ou raca fora das regras",
  );
  const pSombra = panel.find((s) => s.kind === "classe" && s.id === "ladina")!;
  const pElfo = panel.find((s) => s.kind === "raca" && s.id === "elfo")!;
  assert(pSombra.count === 4 && pSombra.tier === 1 && pElfo.count === 4 && pElfo.tier === 1, "painel limita contagem a 4/4 e mantem tier 4");
}
console.log("v1.3.14 ok: sinergia visivel e rebalanceada (racas 5, defesa, log dos dois lados, painel 4/4 e deltas)");

// 22) v1.3.15: manifesto de artes, icones e avatares confere com os arquivos
{
  const imgFiles = (dir: string) => readdirSync(dir).filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f));
  // Unidades: toda unidade do manifesto existe no catalogo e o arquivo existe.
  for (const [id, file] of Object.entries(UNIT_ART)) {
    assert(!!UNIT_BY_ID[id], `manifesto: unidade ${id} existe no catalogo`);
    assert(existsSync(`public/assets/units/${file}`), `manifesto: arquivo ${file} existe`);
  }
  const unitImgs = imgFiles("public/assets/units");
  assert(
    unitImgs.every((f) => Object.values(UNIT_ART).includes(f)),
    "manifesto: toda imagem em assets/units esta listada",
  );
  assert(Object.values(UNIT_ART).every((f) => unitImgs.includes(f)), "manifesto: toda unidade listada tem arquivo");
  assert(UNIT_ART["escudeiro"] && UNIT_ART["musgo"] && UNIT_ART["curandeira"] && UNIT_ART["urso"] && UNIT_ART["ursozinho"], "artes novas no manifesto");
  const bufEsc = readFileSync("public/assets/units/escudeiro.jpg");
  const bufMus = readFileSync("public/assets/units/musgo.jpg");
  const bufCur = readFileSync("public/assets/units/curandeira.jpg");
  for (const [nome, buf] of [["escudeiro", bufEsc], ["musgo", bufMus], ["curandeira", bufCur]] as const) {
    assert(buf[0] === 0xff && buf[1] === 0xd8, `arte ${nome}.jpg e JPG valido`);
  }
  // Icones: todo icone do manifesto existe; todo PNG da pasta esta no manifesto.
  for (const [name, ico] of Object.entries(NAV_ICONS)) {
    assert(existsSync(`public/assets/icones/${ico.file}`), `manifesto: icone ${ico.file} existe`);
    assert(!!ico.emoji, `icone ${name} tem emoji de fallback`);
  }
  const iconImgs = imgFiles("public/assets/icones");
  assert(
    iconImgs.every((f) => Object.values(NAV_ICONS).some((i) => i.file === f)),
    "manifesto: todo PNG de assets/icones esta listado",
  );
  // Avatares: todo id do manifesto existe como PNG; todo PNG esta no manifesto.
  for (const id of AVATAR_ART_IDS) {
    assert(existsSync(`public/assets/avatares/${id}.png`), `manifesto: avatar ${id}.png existe`);
    assert(validAvatar(avatarArtValue(id)) && avatarArtFile(avatarArtValue(id)) === `${id}.png`, `avatar de arte ${id} valido`);
  }
  const avatarImgs = imgFiles("public/assets/avatares");
  assert(
    avatarImgs.every((f) => AVATAR_ART_IDS.includes(f.replace(/\.png$/i, ""))),
    "manifesto: todo PNG de assets/avatares esta listado",
  );
  // Avatares emoji antigos continuam validos; valor invalido nao passa.
  assert(validAvatar("🦊") && validAvatar("🐺"), "avatar emoji antigo continua valido");
  assert(!validAvatar("art:nao_existe") && !validAvatar("x") && avatarArtFile("🦊") === null, "avatar invalido e recusado");
  assert(AVATAR_ART_PREFIX === "art:", "prefixo de avatar de arte");
}
console.log("v1.3.15 ok: manifesto de artes, icones e avatares confere com os arquivos");

// 23) v1.3.16: itens, recompensas por colocacao, top 4 vitoria, lembrete e confirmacao
{
  // Tabela fechada de XP e moedas por colocacao (1o ao 16o).
  const xpTab = [200, 170, 150, 130, 110, 95, 85, 75, 50, 50, 50, 50, 30, 30, 30, 30];
  const coinTab = [300, 260, 230, 200, 170, 150, 130, 115, 80, 80, 80, 80, 50, 50, 50, 50];
  for (let p = 1; p <= 16; p++) {
    assert(xpReward(p) === xpTab[p - 1], `XP do ${p}o lugar`);
    assert(coinReward(p) === coinTab[p - 1], `moedas do ${p}o lugar`);
    assert(xpReward(p) > 0 && coinReward(p) > 0, `colocacao ${p} recebe mais que zero`);
  }
  for (let p = 2; p <= 16; p++) {
    assert(xpReward(p) <= xpReward(p - 1) && coinReward(p) <= coinReward(p - 1), `recompensa nao sobe do ${p - 1}o para o ${p}o`);
  }

  // Top 4 conta como vitoria no perfil; campeao e 1o; 5o em diante nao soma vitoria.
  assert(isTop4Placement(1) && isTop4Placement(2) && isTop4Placement(3) && isTop4Placement(4), "top 4 e vitoria");
  assert(!isTop4Placement(5) && !isTop4Placement(8) && !isTop4Placement(16) && !isTop4Placement(0), "fora do top 4 nao e vitoria");
  const newAcc = () => ({
    xp: 0,
    level: 1,
    tournaments: 0,
    coins: 0,
    wins: 0,
    history: [] as { at: number; placement: number; groupWins: number; groupDraws: number; qualified: boolean; livesWins: number; champion: boolean; xp: number; coins: number }[],
    mmr: 1000,
    mmrApplied: [] as string[],
    lastResultAt: undefined as number | undefined,
    lastSeenAt: undefined as number | undefined,
  });
  const sumTop4 = { groupWins: 2, groupDraws: 0, qualified: true, livesWins: 1, champion: false };
  const acc4 = newAcc();
  const r4 = applyResultOnce(acc4, "top4-1", sumTop4, 4, 1_000_000);
  assert(r4.applied && acc4.wins === 1 && acc4.xp === 130 && acc4.coins === 200 && acc4.history[0].placement === 4, "4o lugar: vitoria, 130 XP e 200 moedas");
  const accChamp = newAcc();
  applyResultOnce(accChamp, "champ-1", { ...sumTop4, champion: true }, 1, 1_000_000);
  assert(accChamp.wins === 1 && accChamp.xp === 200 && accChamp.coins === 300 && accChamp.history[0].placement === 1, "campeao: 1 vitoria, 200 XP e 300 moedas");
  const acc5 = newAcc();
  applyResultOnce(acc5, "quinto-1", sumTop4, 5, 1_000_000);
  assert(acc5.wins === 0 && acc5.xp === 110 && acc5.coins === 170, "5o lugar: sem vitoria, 110 XP e 170 moedas");
  const acc16 = newAcc();
  applyResultOnce(acc16, "ultimo-1", { groupWins: 0, groupDraws: 0, qualified: false, livesWins: 0, champion: false }, 16, 1_000_000);
  assert(acc16.wins === 0 && acc16.xp === 30 && acc16.coins === 50, "16o lugar recebe 30 XP e 50 moedas");

  // Itens: lembrete, duplicado com motivo visivel, classe errada e equipar automatico.
  const gi = new Match(321);
  gi.startRound();
  gi.human.field = [{ uid: 1, unitId: "faisca", stars: 1 }, { uid: 2, unitId: "escudeiro", stars: 1 }];
  gi.items = ["mascara"];
  assert(fightNeedsItemReminder(gi), "item sem equipar pede lembrete ao clicar Lutar");
  const wrongClass = gi.equipBlockerReason(0, 1);
  assert(!!wrongClass && wrongClass.includes("Sombra"), "Mascara em nao-Sombra mostra motivo");
  assert(!gi.equipItem(0, 1) && gi.items.length === 1, "Mascara nao equipa em nao-Sombra");
  assert(gi.equipItem(0, 0) && (gi.human.field[0].items ?? []).includes("mascara"), "Mascara equipa em Sombra");
  gi.items = ["forca", "forca", "mascara"];
  assert(fightNeedsItemReminder(gi), "novo item na bandeja pede lembrete");
  const dup = gi.equipBlockerReason(2, 0);
  assert(!!dup && dup.includes("já usa"), "equipar duplicado mostra motivo visivel");
  assert(!gi.equipItem(2, 0) && gi.items.length === 3, "duplicado nao equipa e o item fica na bandeja");
  const plan = gi.autoEquipPlan();
  assert(
    plan.length === 2 && plan[0].itemId === "forca" && plan[0].fieldIdx === 0 && plan[1].itemId === "forca" && plan[1].fieldIdx === 1,
    "previa do Equipar agora mostra itens e destinos",
  );
  assert(gi.items.length === 3 && gi.human.field[1].items === undefined, "previa nao altera a bandeja nem o campo");
  const equipped = gi.autoEquipItems();
  assert(equipped === 2 && gi.items.length === 1 && gi.items[0] === "mascara", "Equipar agora equipa o possivel e mantem o item sem alvo");
  const gi2 = new Match(322);
  gi2.startRound();
  gi2.human.field = [{ uid: 3, unitId: "escudeiro", stars: 1 }];
  gi2.items = ["mascara"];
  const equipped2 = gi2.autoEquipItems();
  assert(equipped2 === 0 && gi2.items.length === 1 && gi2.items[0] === "mascara", "autoEquip nao descarta item sem alvo");
  assert(!fightNeedsItemReminder({ items: [] } as unknown as Match), "sem item nao pede lembrete");

  // Itens: desequipar devolve a bandeja sem duplicar; venda e fusão devolvem itens; bandeja cheia bloqueia.
  const gu = new Match(323);
  gu.startRound();
  gu.human.field = [{ uid: 1, unitId: "faisca", stars: 1, items: ["mascara", "forca"] }];
  gu.items = ["vigor"];
  assert(gu.unequipBlockerReason(0, 1) === null && gu.unequipItem(0, 1), "desequipa item da unidade para a bandeja");
  assert(gu.items.length === 2 && gu.items.includes("forca") && gu.items.includes("vigor"), "bandeja recebe o item desequipado");
  assert((gu.human.field[0].items ?? []).join(",") === "mascara", "unidade mantem so os itens nao desequipados");
  assert(gu.unequipItem(0, 0) && gu.items.length === 3 && !(gu.human.field[0].items?.length), "desequipar o ultimo item limpa a unidade");
  assert(!gu.unequipItem(0, 0) && gu.items.length === 3, "desequipar item inexistente nao duplica nem altera a bandeja");

  const gs = new Match(324);
  gs.startRound();
  gs.human.field = [{ uid: 1, unitId: "faisca", stars: 2, items: ["mascara", "forca"] }];
  gs.items = ["vigor"];
  const goldBeforeSale = gs.gold;
  assert(gs.sellBlockerReason("field", 0) === null && gs.sell("field", 0), "vende unidade com itens quando cabe na bandeja");
  assert(gs.human.field.length === 0 && gs.gold === goldBeforeSale + sellGoldFor(2), "venda paga o ouro e remove a unidade");
  assert(gs.items.join(",") === "vigor,mascara,forca", "venda devolve os itens equipados para a bandeja");

  const gfull = new Match(325);
  gfull.startRound();
  gfull.human.field = [{ uid: 1, unitId: "faisca", stars: 1, items: ["mascara", "forca"] }];
  gfull.items = Array.from({ length: ITEM_TRAY_CAP }, () => "vigor" as ItemId);
  const fullGold = gfull.gold;
  const fullBlock = gfull.sellBlockerReason("field", 0);
  assert(!!fullBlock && fullBlock.includes("bandeja"), "venda avisa quando a bandeja nao tem espaco para os itens");
  assert(!gfull.sell("field", 0) && gfull.gold === fullGold && gfull.human.field.length === 1, "venda bloqueada nao perde unidade, ouro nem itens");
  assert((gfull.human.field[0].items ?? []).length === 2 && gfull.items.length === ITEM_TRAY_CAP, "venda bloqueada preserva itens equipados e bandeja");
  assert(!!gfull.unequipBlockerReason(0, 0) && !gfull.unequipItem(0, 0) && gfull.items.length === ITEM_TRAY_CAP, "desequipar bloqueia com bandeja cheia sem duplicar");

  const gcap = new Match(326);
  gcap.startRound();
  gcap.human.field = [{ uid: 1, unitId: "faisca", stars: 1, items: ["forca", "vigor", "escudo", "rajada"] }];
  gcap.items = ["mascara"];
  const capReason = gcap.equipBlockerReason(0, 0);
  assert(!!capReason && capReason.includes(String(UNIT_ITEMS_CAP)), "quinto item bloqueado pelo limite da unidade");
  assert(!gcap.equipItem(0, 0) && gcap.items.length === 1, "limite de itens nao consome o item da bandeja");

  const gm = new Match(327);
  gm.startRound();
  gm.human.field = [
    { uid: 1, unitId: "faisca", stars: 2, items: ["mascara"] },
    { uid: 2, unitId: "faisca", stars: 2, items: ["forca", "vigor"] },
  ];
  gm.hand = [{ uid: 3, unitId: "faisca", stars: 2, items: ["escudo"] }];
  gm.items = ["rajada"];
  gm.mergeHuman();
  assert(gm.hand.every((u) => u.unitId !== "faisca") && gm.human.field.length === 1 && gm.human.field[0].stars === 3, "fusao 3->1 acontece com itens nas copias");
  assert(gm.items.length === 5 && gm.items.slice(0, 4).join(",") === "rajada,forca,vigor,escudo", "fusao devolve itens das copias consumidas para a bandeja");
  assert(!!ITEM_BY_ID[gm.items[4]!], "fusao para 3 estrelas continua dando item de recompensa");
  assert(gm.human.field[0].items?.join(",") === "mascara", "unidade mantida continua com os proprios itens");
  assert(gm.lastMergeBlockedReason === "", "fusao normal nao deixa aviso de bloqueio");

  const gmb = new Match(328);
  gmb.startRound();
  gmb.human.field = [
    { uid: 1, unitId: "faisca", stars: 2, items: ["mascara"] },
    { uid: 2, unitId: "faisca", stars: 2, items: ["forca"] },
  ];
  gmb.hand = [{ uid: 3, unitId: "faisca", stars: 2 }];
  gmb.items = Array.from({ length: ITEM_TRAY_CAP }, () => "vigor" as ItemId);
  gmb.mergeHuman();
  assert(!!gmb.lastMergeBlockedReason && gmb.lastMergeBlockedReason.includes("Bandeja"), "fusao avisa quando a bandeja esta cheia");
  assert(gmb.human.field.length === 2 && gmb.hand.length === 1 && gmb.human.field.every((u) => u.stars === 2), "fusao bloqueada nao consome copias");
  assert(gmb.items.length === ITEM_TRAY_CAP && (gmb.human.field[1].items ?? []).join(",") === "forca", "fusao bloqueada preserva itens e bandeja");

  const gbuy = new Match(329);
  gbuy.startRound();
  gbuy.gold = SHOP_CARD_COST;
  gbuy.human.field = [
    { uid: 1, unitId: "faisca", stars: 2 },
    { uid: 2, unitId: "faisca", stars: 2 },
  ];
  gbuy.hand = [
    { uid: 3, unitId: "faisca", stars: 1 },
    { uid: 4, unitId: "faisca", stars: 1 },
    ...Array.from({ length: HAND_SIZE - 2 }, (_, k) => ({ uid: 50 + k, unitId: "asa", stars: 1 as const })),
  ];
  gbuy.items = Array.from({ length: ITEM_TRAY_CAP }, () => "vigor" as ItemId);
  gbuy.shop = ["faisca", null, null, null, null];
  assert(!gbuy.canBuy(0) && !gbuy.buy(0) && gbuy.items.length === ITEM_TRAY_CAP, "mao cheia nao compra fusao para 3 estrelas se a bandeja esta cheia");

  // Jogar com save existente pede confirmacao antes de sobrescrever.
  assert(playNeedsConfirm(true), "Jogar com save existente pede confirmacao");
  assert(!playNeedsConfirm(false), "Jogar sem save nao pede confirmacao");
  const mainSrc = readFileSync("src/main.ts", "utf8");
  assert(mainSrc.includes("confirm-play") && mainSrc.includes("cancel-play") && mainSrc.includes("Sobrescrever e jogar"), "tela de confirmacao de Jogar existe");
  assert(mainSrc.includes("conflict-check") === false, "sem marcador falso");
  assert(mainSrc.includes("itemOpenIdx") && mainSrc.includes("fightReminderHtml") && mainSrc.includes("autoEquipItems"), "modal de item, bandeja e lembrete na UI");
  assert(
    mainSrc.includes("unequip-item") && mainSrc.includes("autoEquipPlan") && mainSrc.includes("item-block-reason") && mainSrc.includes("sellBlockerReason"),
    "modal mostra motivo direto, lembrete tem previa e unidade permite desequipar",
  );
  assert(mainSrc.includes("localStorage") && mainSrc.includes("readCachedRun"), "cache local do save para Continuar imediato");

  // Tela final coerente com a tabela de grupos (vitorias, pontos e colocacao).
  let checks = 0;
  for (let n = 0; n < 20; n++) {
    const tf = new Tournament(9100 + n, { nickname: "Fim", avatar: "🦊", level: 1 }, starterDeck());
    tf.startNextRound();
    let guard = 0;
    while (!tf.finished && guard++ < 120) {
      autoPlay(tf.match);
      tf.resolveHumanFight();
      if (!tf.finished) tf.startNextRound();
    }
    assert(tf.finished, "torneio da tela final termina");
    assert(tf.human.wins === tf.humanGroupWins && tf.human.draws === tf.humanGroupDraws, "vitorias e empates do grupo batem com o resumo");
    assert(tf.human.points === tf.humanGroupWins * POINTS_WIN + tf.humanGroupDraws * POINTS_DRAW, "pontos batem com vitorias e empates");
    assert(tf.placement >= 1 && tf.placement <= 16, "colocacao valida");
    if (tf.humanChampion) assert(tf.placement === 1 && tf.champion === tf.human, "campeao fica em 1o");
    if (tf.placement === 1) assert(tf.champion === tf.human, "1o lugar e o campeao");
    assert(tf.humanQualified ? tf.placement <= 8 : tf.placement >= 9, "colocacao bate com a fase jogada");
    if (tf.humanQualified) assert(tf.humanGroupPos >= 1 && tf.humanGroupPos <= QUALIFY_PER_GROUP, "posicao no grupo de quem passou e top 4");
    else assert(tf.placement === tf.human.placement, "colocacao dos grupos e a colocacao final");
    assert(tf.humanXp() === xpReward(tf.placement) && tf.humanCoins() === coinReward(tf.placement), "recompensa da tela final segue a tabela");
    checks++;
  }
  assert(checks === 20, "20 torneios conferidos na tela final");
}
console.log("v1.3.16 ok: itens (bandeja, lembrete, modal, duplicado), recompensas por colocacao, top 4 vitoria, Continuar imediato e confirmacao de Jogar");

// 24) v1.3.17: painel de sinergias oculta linhas inativas zeradas (0/2)
{
  let seedZero = -1;
  for (let s = 1; s < 1000; s++) {
    const rr = makeRules(s);
    if (rr.classes.includes("guardiao") && rr.classes.includes("ladina") && rr.races.includes("humano") && rr.races.includes("elfo")) {
      seedZero = s;
      break;
    }
  }
  assert(seedZero > 0, "existe partida com Guarda, Sombra, Humano e Elfo");
  const rZero = makeRules(seedZero);
  const duo: UnitInst[] = [
    { uid: 1, unitId: "escudeiro", stars: 1 },
    { uid: 2, unitId: "faisca", stars: 1 },
  ];
  const pZero = synergyPanelFor(duo, rZero);
  assert(pZero.length === 4, "painel com Escudeiro e Faisca mostra so as 4 sinergias ativas");
  assert(pZero.every((s) => s.count > 0), "painel sem nenhuma linha 0/2");
  assert(!pZero.some((s) => s.count === 0), "linha inativa zerada fica fora do painel");
  const activeIds = pZero.map((s) => s.id).sort();
  assert(activeIds.join(",") === ["elfo", "guardiao", "humano", "ladina"].sort().join(","), "painel mostra Guarda, Sombra, Humano e Elfo");
  for (const id of rZero.classes) {
    if (id !== "guardiao" && id !== "ladina") {
      assert(!pZero.some((s) => s.kind === "classe" && s.id === id), `classe zerada ${id} fora do painel`);
    }
  }
  for (const id of rZero.races) {
    if (id !== "humano" && id !== "elfo") {
      assert(!pZero.some((s) => s.kind === "raca" && s.id === id), `raca zerada ${id} fora do painel`);
    }
  }
  assert(pZero.every((s) => s.count === 1 && s.tier === -1), "sinergias 1/2 continuam visiveis como inativas (1/2)");
  // Campo vazio: painel nao mostra nenhuma linha zerada.
  assert(synergyPanelFor([], rZero).length === 0, "campo vazio nao mostra linhas 0/2");
}
console.log("v1.3.17 ok: painel de sinergias filtra linhas zeradas (0/2)");

// 25) Base dos Veils: catálogo, whitelist/restore de veilId, save antigo,
// draft determinístico sem rerrolagem, HUD estático e RULES_VERSION intacta.
{
  assert(RULES_VERSION === "1.3.9", "RULES_VERSION continua 1.3.9");

  // Catálogo aprovado: só os 3 ids da tabela, sem campos de carta/stats.
  const cats = validateVeils();
  assert(cats.length === 0, "catálogo de Veils válido: " + cats.join("; "));
  assert(VEILS.length === VEIL_DRAFT_SIZE && VEILS.length === 3, "catálogo tem 3 Veils");
  assert(VEILS.map((v) => v.id).join(",") === "necromante,escudeiro,lobo", "ids aprovados de Veil");
  assert(VEIL_BY_ID["necromante"].groups.join(",") === "feiticeira", "Necromante usa feiticeira");
  assert(VEIL_BY_ID["escudeiro"].groups.join(",") === "guardiao,humano", "Escudeiro usa guardiao e humano");
  assert(VEIL_BY_ID["lobo"].groups.join(",") === "fera,besta", "Lobo usa fera e besta");
  for (const v of VEILS) {
    assert(v.isPlaceholderArt === true, `Veil ${v.id} é placeholder`);
    assert(avatarArtFile(v.avatar) !== null, `avatar do Veil ${v.id} existe em art.ts`);
    for (const key of ["cls", "race", "atk", "hp", "cost"]) {
      assert(!(key in (v as unknown as Record<string, unknown>)), `Veil ${v.id} não define ${key}`);
    }
  }
  assert(validateVeils().length === 0, "catálogo revalida limpo");

  // Draft 1-de-3 determinístico pelo seed: mesma seed, mesma oferta e ordem.
  const dA = veilDraftForSeed(55501);
  const dB = veilDraftForSeed(55501);
  assert(dA.join(",") === dB.join(","), "draft é determinístico pelo seed");
  assert(dA.length === 3 && new Set(dA).size === 3, "draft tem 3 Veils únicos");
  assert(dA.every((id) => !!VEIL_BY_ID[id]), "draft só tem ids aprovados");
  const seenOrders = new Set<string>();
  for (let s = 1; s <= 40; s++) seenOrders.add(veilDraftForSeed(s).join(","));
  assert(seenOrders.size > 1, "seed diferente muda a ordem da oferta");

  // Novo torneio: draft pendente; escolha trava o Veil e não troca depois.
  const tv = new Tournament(55502, { nickname: "Veil", avatar: "🦊", level: 1 }, starterDeck());
  assert(tv.veilDraftPending(), "torneio novo começa com draft pendente");
  assert(!tv.human.veilId, "torneio novo começa sem Veil escolhido");
  const offer = tv.veilDraft.slice();
  assert(offer.join(",") === veilDraftForSeed(55502).join(","), "oferta do torneio segue o seed");
  assert(!tv.chooseVeil("invalido"), "Veil fora do catálogo é recusado");
  assert(!tv.chooseVeil("nao-oferta"), "Veil fora da oferta é recusado");
  assert(offer.length === 3 && !tv.human.veilId, "escolha inválida não muda o draft");
  assert(tv.chooseVeil(offer[0]), "escolher Veil da oferta funciona");
  assert(tv.human.veilId === offer[0] && !tv.veilDraftPending(), "Veil fica gravado no humano");
  assert(!tv.chooseVeil(offer[1]) && tv.human.veilId === offer[0], "não dá para trocar o Veil depois");

  // Persistência: veilId e draft salvos e restaurados.
  tv.startNextRound();
  const stV = JSON.parse(JSON.stringify(saveTournamentState(tv)));
  assert(Array.isArray(stV.veilDraft) && stV.veilDraft.join(",") === offer.join(","), "save guarda o draft");
  assert(stV.entrants.find((e: any) => e.human).veilId === offer[0], "save guarda o veilId do humano");
  const rv1 = restoreTournamentState(stV)!;
  assert(rv1.human.veilId === offer[0], "restore mantém o veilId");
  assert(!rv1.veilDraftPending(), "restore com veilId não reabre o draft");
  assert(!rv1.chooseVeil(offer[1]) && rv1.human.veilId === offer[0], "F5 não troca o Veil escolhido");

  // Draft salvo sem escolha: F5 mostra a mesma oferta, sem rerrolar.
  // Fluxo real: rodada 1 já iniciada ao abrir o draft; F5 restaura e escolhe
  // sem avançar rodada nem buscar ghost antes do recrutamento.
  const tNo = new Tournament(55503, { nickname: "Draft", avatar: "🦊", level: 1 }, starterDeck());
  tNo.startNextRound();
  const offerNo = tNo.veilDraft.slice();
  const stNo = JSON.parse(JSON.stringify(saveTournamentState(tNo)));
  assert(stNo.match.round === 1, "save do draft já está na rodada 1");
  const rNo = restoreTournamentState(stNo)!;
  assert(rNo.veilDraftPending(), "save sem escolha reabre o draft");
  assert(!rNo.human.veilId, "save sem escolha continua sem Veil");
  assert(rNo.match.round === 1, "restore do draft mantém a rodada 1");
  assert(rNo.veilDraft.join(",") === offerNo.join(","), "F5 não rerrola a oferta do draft");
  assert(rNo.humanGhost() === null && !rNo.human.ghost, "restore do draft não aplica ghost prematuro");
  assert(!rNo.chooseVeil("invalido") && !rNo.human.veilId, "restore do draft recusa Veil inválido");
  assert(rNo.chooseVeil(offerNo[1]) && rNo.human.veilId === offerNo[1], "restore do draft aceita Veil da oferta");
  assert(rNo.match.round === 1 && rNo.groupRound === 1, "escolher Veil restaurado não avança a rodada");
  assert(rNo.humanGhost() === null && !rNo.human.ghost, "escolher Veil restaurado não aplica ghost");
  assert(tNo.chooseVeil(offerNo[2]) && tNo.human.veilId === offerNo[2], "save original segue aceitando os mesmos Veils");
  // Ordem adulterada no save é corrigida para a oferta determinística do seed.
  const tTamper = new Tournament(55504, { nickname: "Tamper", avatar: "🦊", level: 1 }, starterDeck());
  tTamper.startNextRound();
  const stTamper = JSON.parse(JSON.stringify(saveTournamentState(tTamper)));
  stTamper.veilDraft = [...stTamper.veilDraft].reverse();
  const rT = restoreTournamentState(stTamper)!;
  assert(rT.veilDraft.join(",") === veilDraftForSeed(55504).join(","), "restore ignora draft adulterado e usa o seed");

  // Whitelist: veilId inválido é descartado sem quebrar o save.
  const stBadVeil = JSON.parse(JSON.stringify(saveTournamentState(tv)));
  for (const e of stBadVeil.entrants) if (e.human) e.veilId = "invalido";
  const rBad = restoreTournamentState(stBadVeil);
  assert(!!rBad, "save com veilId inválido não é rejeitado");
  assert(!rBad!.human.veilId, "veilId fora da whitelist é descartado");

  // Save antigo (sem veilId e sem veilDraft): segue sem Veil, sem draft retroativo.
  const stOld = JSON.parse(JSON.stringify(saveTournamentState(tv)));
  delete stOld.veilDraft;
  for (const e of stOld.entrants) delete e.veilId;
  const rOld = restoreTournamentState(stOld)!;
  assert(!rOld.human.veilId, "save antigo restaura sem Veil");
  assert(rOld.veilDraft.length === 0 && !rOld.veilDraftPending(), "save antigo não ganha draft retroativo");
  assert(!rOld.chooseVeil("necromante"), "save antigo não aceita escolha de Veil");
  assert(rOld.match.round === tv.match.round, "save antigo mantém o resto do estado");

  // UI/CSS: HUD estático, retrato 44-48px, sem botão de Poder na batalha.
  const mainSrcV = readFileSync("src/main.ts", "utf8");
  const cssV = readFileSync("public/style.css", "utf8");
  assert(mainSrcV.includes("veil-hud") && mainSrcV.includes("veilDraftHtml") && mainSrcV.includes("pick-veil"), "HUD e draft de Veils na UI");
  const hudRule = cssV.slice(cssV.indexOf(".veil-hud {"), cssV.indexOf(".veil-hud {") + 300);
  assert(hudRule.includes("grid-template-columns: 48px minmax(0, 1fr)"), "HUD do Veil usa grid minmax(0,1fr)");
  assert(!hudRule.includes("sticky"), "HUD do Veil não é sticky");
  const battleStart = mainSrcV.indexOf("function battleHtml");
  const battleEnd = mainSrcV.indexOf("function statusesHtml");
  const battleSrc = mainSrcV.slice(battleStart, battleEnd);
  // Ações da batalha: só "skip" durante a animação (sem botão de Poder).
  const actionsStart = battleSrc.indexOf("id=\"battle-actions\"");
  const actionsSrc = battleSrc.slice(actionsStart, battleSrc.indexOf("</div>", actionsStart) + 6);
  const actionActs = [...actionsSrc.matchAll(/data-act="([^"]+)"/g)].map((m) => m[1]);
  assert(actionsStart >= 0 && actionActs.length > 0 && actionActs.every((a) => a === "skip"), "batalha só tem a ação Pular animação (sem botão de Poder)");
  assert(battleSrc.includes("myVeilBadgeHtml") && battleSrc.includes("foeVeilBadgeHtml"), "badge de batalha do jogador e do oponente (ghost.veilId)");
  // Fluxo: draft persiste antes de renderizar; escolher não reinicia a rodada;
  // continueTournament só busca ghost no recrutamento.
  const startRunSrc = mainSrcV.slice(mainSrcV.indexOf("function startNewRun"), mainSrcV.indexOf("function chooseVeil"));
  const veilIdx = startRunSrc.indexOf("view = \"veil\"");
  const persistIdx = startRunSrc.indexOf("persistRun()");
  assert(startRunSrc.includes("tour.startNextRound()") && persistIdx >= 0 && persistIdx > veilIdx, "startNewRun persiste o draft ao abrir o Veil");
  const chooseSrc = mainSrcV.slice(mainSrcV.indexOf("function chooseVeil"), mainSrcV.indexOf("function enterTournament"));
  assert(chooseSrc.includes("persistRun()") && !chooseSrc.includes("startNextRound()"), "chooseVeil entra em recrutar sem iniciar rodada de novo");
  const contSrc = mainSrcV.slice(mainSrcV.indexOf("async function continueTournament"), mainSrcV.indexOf("async function loadGhost"));
  assert(contSrc.includes("if (view === \"recruit\") void loadGhost();"), "continueTournament só busca ghost no recrutamento");
}
console.log("v1.3.18 base ok: Veils (catálogo, draft determinístico, whitelist veilId, save antigo sem Veil, HUD estático)");

// 26) Commit 2: passiva do Necromante no combate (ctx opcional em simulate).
{
  assert(RULES_VERSION === "1.3.9", "RULES_VERSION continua 1.3.9 no Commit 2");
  const A: UnitInst[] = [
    { uid: 1, unitId: "pedrinha", stars: 1 },
    { uid: 2, unitId: "faisca", stars: 1 },
    { uid: 3, unitId: "garca", stars: 1 },
    { uid: 4, unitId: "tartaruga", stars: 1 },
  ];
  const B: UnitInst[] = [{ uid: 9, unitId: "urso", stars: 1 }];
  // Sem ctx (ou ctx vazio): resultado idêntico ao atual.
  const base = simulate(A, B, 4242, 3);
  const noCtx = simulate(A, B, 4242, 3, undefined);
  const emptyCtx = simulate(A, B, 4242, 3, {});
  assert(JSON.stringify(base) === JSON.stringify(noCtx), "simulate sem ctx é idêntico");
  assert(JSON.stringify(base) === JSON.stringify(emptyCtx), "simulate com ctx vazio é idêntico");
  // Passiva: 1ª e última unidade não-token ganham Reviver; o meio não.
  const withVeil = simulate(A, B, 4242, 3, { veilA: "necromante" });
  const kA = withVeil.startA.map((f) => f.keywords.includes("reviver"));
  assert(kA[0] && !kA[1] && !kA[2] && kA[3], "Necromante dá Reviver à 1ª e à última unidade");
  assert(withVeil.startA[0].veilRevive === true && withVeil.startA[3].veilRevive === true, "revive de combate marcado");
  assert(!withVeil.startA[1].veilRevive && !withVeil.startA[2].veilRevive, "unidades do meio ficam sem revive");
  const veilSteps = withVeil.steps.filter((s) => s.text.includes("Necromante (Veil)"));
  assert(veilSteps.length === 1, "ativação do Necromante registrada em steps");
  assert(veilSteps[0].text.includes("Pedrinha Viva") && veilSteps[0].text.includes("Tartaruga de Coral"), "log cita 1ª e última aliada");
  // Sem Ao Jogar: nenhum passo novo "(Ao jogar)".
  const ajBase = base.steps.filter((s) => s.text.includes("(Ao jogar)")).length;
  const ajVeil = withVeil.steps.filter((s) => s.text.includes("(Ao jogar)")).length;
  assert(ajBase === ajVeil, "passiva não dispara Ao Jogar");
  // Determinística no mesmo seed.
  const again = simulate(A, B, 4242, 3, { veilA: "necromante" });
  assert(JSON.stringify(withVeil) === JSON.stringify(again), "passiva é determinística no mesmo seed");
  // Sem consumir rand: o 1º ataque (atacante e alvo) é igual ao da base.
  const firstAtkHead = (r: ReturnType<typeof simulate>) =>
    (r.steps.find((s) => s.text.includes(" ataca "))?.text ?? "").split(" · ")[0];
  assert(firstAtkHead(base) === firstAtkHead(withVeil), "passiva não consome rand (1º ataque igual)");
  // Sem dobrar Reviver: pula quem já tem e dá às outras pontas.
  const C: UnitInst[] = [
    { uid: 1, unitId: "broto", stars: 1 },
    { uid: 2, unitId: "faisca", stars: 1 },
    { uid: 3, unitId: "tartaruga", stars: 1 },
  ];
  const rDup = simulate(C, B, 77, 2, { veilA: "necromante" });
  assert(rDup.startA[0].keywords.filter((k) => k === "reviver").length === 1 && !rDup.startA[0].veilRevive, "não dobra Reviver de quem já tem");
  assert(rDup.startA[1].veilRevive === true && rDup.startA[2].veilRevive === true, "pula quem já tem Reviver e dá às outras pontas");
  // Token não recebe revive.
  const T: UnitInst[] = [
    { uid: 1, unitId: "ficha_broto", stars: 1 },
    { uid: 2, unitId: "faisca", stars: 1 },
    { uid: 3, unitId: "pedrinha", stars: 1 },
    { uid: 4, unitId: "ficha_peixe", stars: 1 },
  ];
  const rTok = simulate(T, B, 78, 2, { veilA: "necromante" });
  assert(!rTok.startA[0].veilRevive && !rTok.startA[3].veilRevive, "token não recebe revive");
  assert(rTok.startA[1].veilRevive === true && rTok.startA[2].veilRevive === true, "passiva escolhe 1ª e última não-token");
  // Unidade única recebe 1 revive e o combate volta com 1❤ uma vez.
  const F: UnitInst[] = [{ uid: 1, unitId: "faisca", stars: 1 }];
  const rRev = simulate(F, [{ uid: 9, unitId: "tartaruga", stars: 1 }], 5, 1, { veilA: "necromante" });
  assert(rRev.startA[0].veilRevive === true, "unidade única recebe revive");
  assert(rRev.steps.filter((s) => s.text.includes("Faísca revive com 1❤")).length === 1, "revive de combate volta com 1❤ só uma vez");
  // resolveHumanFight passa o Veil do humano para a simulação.
  const tvn = new Tournament(55510, { nickname: "Necro", avatar: "🦊", level: 1 }, starterDeck());
  tvn.human.veilId = "necromante";
  tvn.match.human.field = [
    { uid: 1, unitId: "faisca", stars: 1 },
    { uid: 2, unitId: "pedrinha", stars: 1 },
  ];
  tvn.startNextRound();
  const outN = tvn.resolveHumanFight();
  assert(!!outN.result && outN.result.steps.some((s) => s.text.includes("Necromante (Veil)")), "resolveHumanFight passa o Veil do humano");
}
console.log("v1.3.18 necromante ok: passiva do Necromante no combate");

// 27) Commit 3: veilId no snapshot de ghost, badge do oponente e whitelist.
{
  assert(RULES_VERSION === "1.3.9", "RULES_VERSION continua 1.3.9 no Commit 3");

  // Whitelist rejeita chaves de protótipo e ids fora do catálogo.
  for (const bad of ["__proto__", "toString", "constructor", "hasOwnProperty", "valueOf", "", "NEcromante", "necromante "]) {
    assert(!isVeilId(bad), `isVeilId rejeita ${JSON.stringify(bad)}`);
  }
  assert(isVeilId("necromante") && isVeilId("escudeiro") && isVeilId("lobo"), "isVeilId aceita os 3 Veils aprovados");

  // Roundtrip de ghost com veilId (fora de team).
  const tg = new Tournament(55520, { nickname: "Ghost", avatar: "🦊", level: 1 }, starterDeck());
  tg.startNextRound();
  const gTeam = sanitizeTeam([{ unitId: tg.match.shopPool()[0].id, stars: 1 }]);
  const ghostBase = {
    owner: "jogadora",
    nickname: "Jogadora",
    avatar: "🦊",
    level: 4,
    round: tg.match.round,
    rulesVersion: RULES_VERSION,
    mmr: 1000,
    veilId: "necromante",
    team: gTeam,
  };
  assert(tg.applyGhost(ghostBase), "ghost com veilId entra no torneio");
  assert(tg.humanGhost()?.veilId === "necromante", "applyGhost preserva o veilId");
  assert(tg.humanGhost()?.team.every((u) => (u as unknown as Record<string, unknown>).veilId === undefined), "veilId fica fora de team");
  const svG: any = JSON.parse(JSON.stringify(saveTournamentState(tg)));
  assert(svG.ghost.veilId === "necromante", "save guarda o veilId do ghost");
  const rG = restoreTournamentState(svG)!;
  assert(rG.humanGhost()?.veilId === "necromante", "restore preserva o veilId do ghost");
  // veilId adulterado no save é descartado pela whitelist (ghost segue sem Veil).
  const svBad: any = JSON.parse(JSON.stringify(svG));
  svBad.ghost.veilId = "__proto__";
  const rBadG = restoreTournamentState(svBad)!;
  assert(!!rBadG && rBadG.humanGhost()?.veilId === undefined, "restore descarta veilId fora da whitelist");

  // Luta do humano com ghost: usa o veilId do ghost; ghost antigo sem veilId
  // luta SEM Veil, mesmo quando o robô substituto tem Veil no torneio.
  const fightWithGhost = (veilId: string | undefined, botVeil?: string) => {
    const t = new Tournament(55521, { nickname: "Luta", avatar: "🦊", level: 1 }, starterDeck());
    t.startNextRound();
    t.match.human.field = [
      { uid: 9001, unitId: "pedrinha", stars: 1 },
      { uid: 9002, unitId: "faisca", stars: 1 },
    ];
    const team = sanitizeTeam([{ unitId: "faisca", stars: 1 }, { unitId: "pedrinha", stars: 1 }]);
    const opp = t.humanOpponent()!;
    if (botVeil) opp.veilId = botVeil;
    const g = {
      owner: "jogadora",
      nickname: "Jogadora",
      avatar: "🦊",
      level: 4,
      round: t.match.round,
      rulesVersion: RULES_VERSION,
      mmr: 1000,
      team,
      ...(veilId !== undefined ? { veilId } : {}),
    };
    assert(t.applyGhost(g), "ghost de teste aplicado");
    return t.resolveHumanFight();
  };
  const outVeil = fightWithGhost("necromante");
  assert(
    !!outVeil.result && outVeil.result.steps.some((s) => s.text.includes("Necromante (Veil)") && s.hit.side === "b"),
    "ghost com veilId usa a passiva do lado do oponente",
  );
  const outOld = fightWithGhost(undefined, "necromante");
  assert(
    !!outOld.result && outOld.result.steps.every((s) => !s.text.includes("Necromante (Veil)")),
    "ghost antigo sem veilId luta sem Veil e não herda o do bot",
  );

  // UI/server: submit inclui veilId, badge do oponente e sanitizeGhost com whitelist.
  const mainSrcG = readFileSync("src/main.ts", "utf8");
  assert(mainSrcG.includes("veilId: tour.human.veilId"), "submit do ghost inclui veilId");
  assert(mainSrcG.includes("foeVeilBadgeHtml") && mainSrcG.includes("veilById(g.veilId)"), "badge do oponente usa o veilId do ghost");
  const srvSrc = readFileSync("server.ts", "utf8");
  assert(
    srvSrc.includes("isVeilId(o.veilId)") && srvSrc.includes("isVeilId(body.veilId)") && srvSrc.includes("isVeilId(g.veilId)"),
    "server valida veilId por whitelist no sanitize, submit e resposta",
  );
}
console.log("v1.3.18 ghost veilId ok: snapshot, badge do oponente e whitelist");

// 28) Undead ativo: 3-de-5, booster, colecao, deck e troca de fragmentos
{
  const undeadCards = UNITS.filter((u) => u.race === "undead");
  assert(undeadCards.length === 5, "nucleo undead com 5 cartas");
  const undeadCosts = [...new Set(undeadCards.map((u) => u.cost))].sort().join(",");
  assert(undeadCosts === "1,2,3,4,5", "undead cobre custos 1 a 5");
  assert(
    undeadCards.every((u) => RARITY_ORDER.includes(u.rarity) && u.atk > 0 && u.hp > 0 && !!u.icon.trim()),
    "undead com raridade, stats e icone",
  );
  assert(
    undeadCards.every((u) => u.cls !== null && !!CLASS_BY_ID[u.cls] && !u.hero),
    "undead com classe valida e sem heroi",
  );
  assert(
    undeadCards.every((u) => !isProvisionalCard(u.race)) && RACE_BY_ID["undead"] !== undefined,
    "undead nao e provisoria e esta em RACE_BY_ID",
  );
  assert(
    undeadCards.some((u) => !!u.invocar && u.invocar.trigger === "morte" && !!UNIT_BY_ID[u.invocar.unitId]),
    "undead usa invocar ao morrer com ficha existente",
  );
  // Sorteio 3-de-5: undead pode entrar nas regras e so aparece no pool quando sorteada.
  let undeadRules = 0;
  for (let s = 1; s <= 300; s++) {
    const rr = makeRules(s);
    assert(rr.races.length === 3 && new Set(rr.races).size === 3, "3 racas unicas por partida");
    const inRules = rr.races.includes("undead" as RaceId);
    if (inRules) undeadRules++;
    assert(
      unitsForRules(rr).some((u) => u.race === "undead") === inRules,
      "undead so entra no pool da partida quando sorteada",
    );
  }
  assert(undeadRules > 0, "undead aparece em algumas regras 3-de-5");
  // Booster: undead deixou de ser provisoria e pode aparecer.
  const rngU = (() => {
    let a = 777;
    return () => {
      a = (a * 1103515245 + 12345) % 2147483648;
      return a / 2147483648;
    };
  })();
  let sawUndeadBooster = false;
  for (let n = 0; n < 1000; n++) {
    const cards = openBooster(rngU);
    assert(cards.every((id) => !isProvisionalCard(UNIT_BY_ID[id].race)), "booster so vende cartas nao provisorias");
    if (cards.some((id) => UNIT_BY_ID[id].race === "undead")) sawUndeadBooster = true;
  }
  assert(sawUndeadBooster, "undead pode aparecer no booster");
  // Colecao inicial, normalizeCollection e ownedCount: undead entra no que e comum/rara.
  const starter = starterCollection();
  assert(
    ["esqueleto", "zumbi"].every((id) => starter[id] === 3) && starter["necrofago"] === 2,
    "colecao inicial inclui comuns (3) e rara (2) undead",
  );
  assert(!("cavaleiro_morto" in starter) && !("lich" in starter), "colecao inicial nao inclui epica/lendaria undead");
  assert(ownedCount(starter) === UNITS.filter((u) => !isProvisionalCard(u.race) && (starter[u.id] ?? 0) > 0).length, "ownedCount conta undead da colecao inicial");
  const rawCol: Record<string, number> = { faisca: 2 };
  for (const u of undeadCards) rawCol[u.id] = 3;
  const normCol = normalizeCollection(rawCol);
  assert(normCol["faisca"] === 2 && undeadCards.every((u) => normCol[u.id] === 3), "normalizeCollection mantem undead");
  // Deck/colecao liberam undead quando a conta possui copias.
  const undeadId = undeadCards[0].id;
  assert(validateDeck([...starterDeck().slice(0, 9), undeadId], starter) === null, "undead entra no deck");
  // Troca de fragmentos: guarda de provisorias segue no servidor, mas undead nao e provisoria.
  const serverSrc = readFileSync("server.ts", "utf8");
  const exBlock = serverSrc.slice(serverSrc.indexOf("/api/fragments/exchange"));
  assert(exBlock.includes("isProvisionalCard(def.race)") && !isProvisionalCard("undead"), "troca de fragmentos aceita undead");
}
// 29) Blindagem pre-Undead: regras persistidas, fallback legado, fichas fora do save/ghost.
{
  const quiet = <T>(fn: () => T): T => {
    const oe = console.error;
    const ow = console.warn;
    console.error = () => {};
    console.warn = () => {};
    try {
      return fn();
    } finally {
      console.error = oe;
      console.warn = ow;
    }
  };
  const neutral = UNITS.find((u) => !u.hero && u.cls === null && u.race === null)!.id;
  const altRules = {
    classes: ["ladina", "guardiao", "feiticeira"] as ClassId[],
    races: DRAFT_RACES.slice(0, 3).map((r) => r.id),
    neutralId: neutral,
  };
  const tr = new Tournament(88801, { nickname: "Blind", avatar: "??", level: 1 }, starterDeck());
  tr.startNextRound();
  tr.match.rules = altRules;
  const sv: any = JSON.parse(JSON.stringify(saveTournamentState(tr)));
  assert(
    sv.match.rules &&
      sv.match.rules.classes.join(",") === altRules.classes.join(",") &&
      sv.match.rules.races.join(",") === altRules.races.join(",") &&
      sv.match.rules.neutralId === altRules.neutralId,
    "save persiste as regras da partida",
  );
  const rr = restoreTournamentState(sv)!;
  assert(
    rr.match.rules.classes.join(",") === altRules.classes.join(",") &&
      rr.match.rules.races.join(",") === altRules.races.join(",") &&
      rr.match.rules.neutralId === altRules.neutralId,
    "restore usa as regras persistidas",
  );
  const seedRules = makeRules(((88801 ^ 0x51ed270b) >>> 0) >>> 0);
  const legacy: any = JSON.parse(JSON.stringify(sv));
  delete legacy.match.rules;
  const rLegacy = quiet(() => restoreTournamentState(legacy))!;
  assert(
    rLegacy.match.rules.classes.join(",") === seedRules.classes.join(",") &&
      rLegacy.match.rules.races.join(",") === seedRules.races.join(",") &&
      rLegacy.match.rules.neutralId === seedRules.neutralId,
    "save legado sem rules cai nas regras derivadas do seed",
  );
  const undeadRules = {
    classes: ["guardiao", "ladina", "feiticeira"] as ClassId[],
    races: ["elfo", "humano", "undead"] as RaceId[],
    neutralId: neutral,
  };
  const undeadSave: any = JSON.parse(JSON.stringify(sv));
  undeadSave.match.rules = undeadRules;
  const rUndeadRules = restoreTournamentState(undeadSave)!;
  assert(
    rUndeadRules.match.rules.classes.join(",") === undeadRules.classes.join(",") &&
      rUndeadRules.match.rules.races.join(",") === undeadRules.races.join(",") &&
      rUndeadRules.match.rules.neutralId === undeadRules.neutralId,
    "save/restore aceita regras validas com undead",
  );
  const badRules: any = JSON.parse(JSON.stringify(sv));
  badRules.match.rules = { classes: ["ladina", "guardiao", "feiticeira"], races: ["besta", "fera", "fantasma"], neutralId: neutral };
  const rBadRules = quiet(() => restoreTournamentState(badRules))!;
  assert(
    rBadRules.match.rules.classes.join(",") === seedRules.classes.join(",") &&
      rBadRules.match.rules.races.join(",") === seedRules.races.join(",") &&
      rBadRules.match.rules.neutralId === seedRules.neutralId,
    "rules invalidas no save caem no fallback do seed",
  );
  const tokSave: any = JSON.parse(JSON.stringify(saveTournamentState(tr)));
  tokSave.match.field = [
    { uid: 700, unitId: "ficha_esqueleto", stars: 1 },
    { uid: 701, unitId: "faisca", stars: 1 },
  ];
  tokSave.match.hand = [
    { uid: 702, unitId: "ficha_broto", stars: 1 },
    { uid: 703, unitId: "faisca", stars: 1 },
  ];
  tokSave.entrants.find((e: any) => !e.human).team = [
    { uid: 704, unitId: "ficha_esqueleto", stars: 1 },
    { uid: 705, unitId: "faisca", stars: 1 },
  ];
  const rTok = quiet(() => restoreTournamentState(tokSave))!;
  const allIds = [
    ...rTok.match.human.field.map((u) => u.unitId),
    ...rTok.match.hand.map((u) => u.unitId),
    ...rTok.entrants.flatMap((e) => e.team.map((u) => u.unitId)),
  ];
  assert(!allIds.some((id) => TOKEN_UNITS.some((t) => t.id === id)), "parseUnits rejeita fichas invocadas no save");
  const srvShield = readFileSync("server.ts", "utf8");
  assert(
    srvShield.includes("rawClasses.length !== 3") && srvShield.includes("neutralOk"),
    "server recusa regras vazias/invalidas no oponente",
  );
}
console.log("undead ativo ok: 3-de-5 (40 combos), booster, colecao, deck, fragmentos e regras persistidas; fichas seguem fora do save");
