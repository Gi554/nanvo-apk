import type { Piece } from "./api";

export type Pas = { nom: "piece" | "objectif" | "rappel"; fait: boolean };

/** À partir de là, le membre a ses habitudes : on ne lui dit plus quoi faire. */
const HABITUE = 5;

type Connu = {
  pieces: Pick<Piece, "etat">[];
  /** Null : le serveur ne connaît pas les objectifs. */
  objectifs: number | null;
  rappel: boolean;
};

/** Les étapes à montrer à un nouveau membre, ou null quand il n'en a plus besoin. */
export function premiersPas({ pieces, objectifs, rappel }: Connu): Pas[] | null {
  const posees = pieces.filter((piece) => piece.etat === "posee").length;
  if (posees >= HABITUE) return null;
  const pas: Pas[] = [{ nom: "piece", fait: posees > 0 }];
  if (objectifs !== null) pas.push({ nom: "objectif", fait: objectifs > 0 });
  pas.push({ nom: "rappel", fait: rappel });
  return pas.every(({ fait }) => fait) ? null : pas;
}
