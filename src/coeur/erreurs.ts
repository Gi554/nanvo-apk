import { z } from "zod";

import { t } from "./textes";

export type GenreErreur =
  | "reseau" // pas de réponse : on ne sait pas si le serveur a reçu la demande
  | "refus" // le serveur a compris et refusé
  | "session" // il faut se reconnecter
  | "limite" // trop d'essais
  | "serveur" // panne
  | "inattendu"; // réponse d'une forme inconnue

export class ErreurApi extends Error {
  constructor(
    readonly genre: GenreErreur,
    readonly statut: number | null = null,
    /** Messages par champ, tels que renvoyés par le serveur. */
    readonly champs: Readonly<Record<string, string>> = {},
    readonly detail: string | null = null,
  ) {
    super(`Erreur ${genre}${statut ? ` (${statut})` : ""}`);
    this.name = "ErreurApi";
  }
}

const schemaRefus = z.record(z.string(), z.union([z.string(), z.array(z.string())]).catch(""));

export function erreurDepuisReponse(statut: number, corps: unknown): ErreurApi {
  if (statut === 429) return new ErreurApi("limite", statut);
  if (statut >= 500) return new ErreurApi("serveur", statut);
  const lu = schemaRefus.safeParse(corps);
  const champs: Record<string, string> = {};
  if (lu.success) {
    for (const [nom, valeur] of Object.entries(lu.data)) {
      const texte = Array.isArray(valeur) ? valeur[0] : valeur;
      if (texte) champs[nom] = texte;
    }
  }
  const { detail = null, ...autres } = champs;
  return new ErreurApi("refus", statut, autres, detail);
}

/** Phrase à montrer au membre. Ne contient jamais de code technique. */
export function messageErreur(erreur: unknown): string {
  if (!(erreur instanceof ErreurApi)) return t("erreur.inattendu");
  if (erreur.genre === "refus") return erreur.detail ?? Object.values(erreur.champs)[0] ?? t("erreur.inattendu");
  return t(`erreur.${erreur.genre}`);
}
