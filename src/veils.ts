// Catálogo declarativo de Veils (base do Commit 1).
// Veil não é carta: não define cls/race de carta nem stats.
// A arte ainda é placeholder (isPlaceholderArt: true).

import { CLASSES, DRAFT_RACES, rng, shuffle } from "./core";
import { avatarArtFile } from "./art";

export interface VeilDef {
  id: string;
  name: string;
  avatar: string; // valor "art:<id>" existente em src/art.ts
  groups: string[]; // ids de classes/raças existentes em src/core.ts
  draftSlot: 1 | 2 | 3; // ordem base do draft inicial
  isPlaceholderArt: true;
}

export const VEILS: VeilDef[] = [
  {
    id: "necromante",
    name: "Necromante",
    avatar: "art:necromante",
    groups: ["feiticeira"],
    draftSlot: 1,
    isPlaceholderArt: true,
  },
  {
    id: "escudeiro",
    name: "Escudeiro",
    avatar: "art:escudeiro",
    groups: ["guardiao", "humano"],
    draftSlot: 2,
    isPlaceholderArt: true,
  },
  {
    id: "lobo",
    name: "Lobo",
    avatar: "art:lobo",
    groups: ["fera", "besta"],
    draftSlot: 3,
    isPlaceholderArt: true,
  },
];

export const VEIL_BY_ID: Record<string, VeilDef> = Object.fromEntries(
  VEILS.map((v) => [v.id, v]),
);

export const VEIL_DRAFT_SIZE = 3;

export function isVeilId(id: unknown): id is string {
  return typeof id === "string" && Object.prototype.hasOwnProperty.call(VEIL_BY_ID, id);
}

export function veilById(id: unknown): VeilDef | null {
  return isVeilId(id) ? VEIL_BY_ID[id] : null;
}

// Oferta 1-de-3 determinística pelo seed do torneio: a mesma seed gera
// sempre a mesma ordem. Recarregar a página não rerrola o draft.
export function veilDraftForSeed(seed: number): string[] {
  const ids = VEILS.map((v) => v.id);
  shuffle(ids, rng(((seed >>> 0) ^ 0x7665696c) >>> 0));
  return ids;
}

// Valida o catálogo: ids únicos, avatar existente em src/art.ts, grupos
// existentes em CLASSES/RACES, slots 1..3 e sem campos de carta/stats.
export function validateVeils(): string[] {
  const errors: string[] = [];
  const groupIds = new Set<string>([
    ...CLASSES.map((c) => c.id),
    ...DRAFT_RACES.map((r) => r.id),
  ]);
  const seenIds = new Set<string>();
  const seenSlots = new Set<number>();
  const forbidden = ["cls", "race", "atk", "hp", "cost"];
  for (const v of VEILS) {
    if (typeof v.id !== "string" || !v.id) errors.push("Veil sem id");
    if (seenIds.has(v.id)) errors.push(`Veil com id repetido: ${v.id}`);
    seenIds.add(v.id);
    if (typeof v.name !== "string" || !v.name) errors.push(`Veil sem nome: ${v.id}`);
    if (typeof v.avatar !== "string" || avatarArtFile(v.avatar) === null) {
      errors.push(`Veil ${v.id} com avatar inexistente: ${String(v.avatar)}`);
    }
    if (v.isPlaceholderArt !== true) errors.push(`Veil ${v.id} sem isPlaceholderArt: true`);
    if (!Array.isArray(v.groups) || v.groups.length === 0) {
      errors.push(`Veil ${v.id} sem grupos`);
    } else {
      const seenGroups = new Set<string>();
      for (const g of v.groups) {
        if (!groupIds.has(g)) errors.push(`Veil ${v.id} com grupo inexistente: ${String(g)}`);
        if (seenGroups.has(g)) errors.push(`Veil ${v.id} com grupo repetido: ${g}`);
        seenGroups.add(g);
      }
    }
    if (v.draftSlot !== 1 && v.draftSlot !== 2 && v.draftSlot !== 3) {
      errors.push(`Veil ${v.id} com slot inválido: ${String(v.draftSlot)}`);
    } else if (seenSlots.has(v.draftSlot)) {
      errors.push(`Veil ${v.id} com slot repetido: ${v.draftSlot}`);
    } else {
      seenSlots.add(v.draftSlot);
    }
    for (const key of forbidden) {
      if (Object.prototype.hasOwnProperty.call(v, key)) {
        errors.push(`Veil ${v.id} não pode ter campo de carta/stats: ${key}`);
      }
    }
  }
  if (VEILS.length !== VEIL_DRAFT_SIZE) errors.push(`catálogo deve ter ${VEIL_DRAFT_SIZE} Veils`);
  const draft = veilDraftForSeed(1);
  if (draft.length !== VEILS.length || new Set(draft).size !== VEILS.length) {
    errors.push("draft inicial deve ter todos os Veils sem repetição");
  }
  return errors;
}
