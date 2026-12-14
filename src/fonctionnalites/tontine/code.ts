export const LONGUEUR_CODE = 6;

/** Le code coupé en deux, plus facile à lire et à recopier. */
export const ecrireCode = (code: string) => `${code.slice(0, 3)}\u00a0${code.slice(3)}`;

/** Garde seulement les signes utiles d'un code tapé ou collé. */
export const nettoyerCode = (texte: string) =>
  texte.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, LONGUEUR_CODE);
