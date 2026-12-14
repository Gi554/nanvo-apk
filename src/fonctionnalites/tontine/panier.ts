/** Où se couchent les pièces, du fond vers le haut. Mesures de rachidatou-panier.png. */
export const PLACES: readonly [[x: number, y: number], ...[x: number, y: number][]] = [
  [1020, 1168], [880, 1160], [1160, 1160], [765, 1142], [1272, 1142],
  [950, 1122], [1092, 1122], [825, 1112], [1215, 1112],
  [1020, 1080], [895, 1076], [1145, 1076],
];

/** Une pièce par part payée. Dans une grande tontine, le panier garde la même proportion. */
export function piecesDuPanier(payees: number, attendues: number): number {
  if (payees <= 0 || attendues <= 0) return 0;
  if (attendues <= PLACES.length) return Math.min(payees, attendues);
  if (payees >= attendues) return PLACES.length;
  // Jamais plein tant qu'il manque une part, jamais vide dès la première.
  return Math.min(PLACES.length - 1, Math.max(1, Math.round((payees / attendues) * PLACES.length)));
}
