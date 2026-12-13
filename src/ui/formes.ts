// Tracés officiels du logo, repris de branding-nanvo/sources/marque.js.
// Ne pas les modifier ici : le logo se change dans la charte.
export const HAUTEUR_LETTRE = 240;
export const LARGEUR_MOT = 1252;

const O =
  "M120 0A120 120 0 0 1 120 240A120 120 0 0 1 120 0ZM120 64A56 56 0 0 0 120 176A56 56 0 0 0 120 64Z";

export const N = "M0 240V0H120A120 120 0 0 1 240 120V240H176V120A56 56 0 0 0 64 120V240Z";

/** Les quatre lettres qui suivent le « n » à la pièce, avec leur position. */
export const SUITE = [
  { x: 260, trace: "M240 0V240H120A120 120 0 0 1 120 0ZM120 64A56 56 0 0 0 120 176A56 56 0 0 0 120 64Z" },
  { x: 520, trace: N },
  { x: 766, trace: "M0 0H72L120 138L168 0H240L153 240H87Z" },
  { x: 1012, trace: O },
] as const;

export const PIECE = { cx: 120, cy: 200, r: 40 } as const;
