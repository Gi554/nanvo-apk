import type { Piece } from "./api";

/** Range les pièces par mois, sans changer l'ordre reçu. */
export function parMois(pieces: readonly Piece[]): { mois: string; pieces: Piece[] }[] {
  const groupes = new Map<string, Piece[]>();
  for (const piece of pieces) {
    const mois = piece.jour.slice(0, 7);
    groupes.set(mois, [...(groupes.get(mois) ?? []), piece]);
  }
  return [...groupes].map(([mois, duMois]) => ({ mois, pieces: duMois }));
}

/**
 * Met les pages bout à bout. Une pièce posée pendant la lecture décale les
 * pages suivantes : la même ligne peut alors arriver deux fois.
 */
export const sansDoublon = (pages: readonly (readonly Piece[])[]): Piece[] => [
  ...new Map(pages.flat().map((piece) => [piece.id, piece])).values(),
];
