// Manifesto de artes do jogo. A UI só pede uma imagem se ela estiver aqui.
// Arquivos ficam em public/assets/units, public/assets/icones e public/assets/avatares.

// Unidades com arte própria em public/assets/units/<arquivo>.
export const UNIT_ART: Record<string, string> = {
  escudeiro: "escudeiro.jpg",
  musgo: "musgo.jpg",
  curandeira: "curandeira.jpg",
  urso: "urso.jpg",
  ursozinho: "ursozinho.jpg",
};

// Ícones de navegação em public/assets/icones/<arquivo>, com emoji de fallback.
export const NAV_ICONS: Record<string, { file: string; emoji: string }> = {
  home: { file: "home.png", emoji: "🏠" },
  luta: { file: "luta.png", emoji: "⚔" },
  loja: { file: "loja.png", emoji: "🛍️" },
  ouro: { file: "ouro.png", emoji: "🪙" },
  booster: { file: "booster.png", emoji: "🎁" },
  colecao: { file: "colecao.png", emoji: "🃏" },
  trofeu: { file: "trofeu.png", emoji: "🏆" },
  congelar: { file: "congelar.png", emoji: "🧊" },
  reroll: { file: "reroll.png", emoji: "🔄" },
  portal: { file: "portal.png", emoji: "🌀" },
  escudo: { file: "escudo.png", emoji: "🛡️" },
  vida: { file: "vida.png", emoji: "❤️" },
};

// Avatares em arte em public/assets/avatares/<id>.png.
// Contas antigas com avatar emoji continuam válidas.
export const AVATAR_ART_IDS = [
  "bruxa",
  "cyberpunk",
  "escudeiro",
  "gargula",
  "ladina",
  "lobo",
  "necromante",
  "oraculo",
  "pirata",
  "raposa",
  "steampunk",
  "urso-geada",
];

export const AVATAR_ART_PREFIX = "art:";

// Nome do arquivo de avatar em arte, ou null para avatar emoji.
export function avatarArtFile(avatar: string): string | null {
  if (!avatar || !avatar.startsWith(AVATAR_ART_PREFIX)) return null;
  const id = avatar.slice(AVATAR_ART_PREFIX.length);
  return AVATAR_ART_IDS.includes(id) ? `${id}.png` : null;
}

export function avatarArtValue(id: string): string {
  return `${AVATAR_ART_PREFIX}${id}`;
}
