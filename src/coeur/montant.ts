import { z } from "zod";

// Un montant est toujours un nombre entier de FCFA (règle « Argent », point 2).
// Le serveur envoie du texte (« 500.00 ») : la conversion se fait ici et nulle part ailleurs.
export type Montant = number & { readonly __fcfa: unique symbol };

const FORME = /^(-?\d+)(?:\.0+)?$/;

export function lireMontant(valeur: string | number): Montant {
  const trouve = FORME.exec(String(valeur).trim());
  const entier = trouve ? Number(trouve[1]) : NaN;
  if (!Number.isSafeInteger(entier)) throw new Error("Montant illisible reçu du serveur");
  return entier as Montant;
}

/** Montant dans une réponse du serveur. Illisible, il rend toute la réponse invalide. */
export const schemaMontant = z.union([z.string(), z.number()]).transform((valeur, contexte) => {
  try {
    return lireMontant(valeur);
  } catch {
    contexte.addIssue({ code: "custom", message: "Montant illisible" });
    return z.NEVER;
  }
});

/**
 * Montant calculé avec des intérêts, que le serveur envoie avec des centimes.
 * Arrondi en dessous, pour ne jamais annoncer plus. À réserver aux estimations :
 * un paiement ou un solde passe toujours par `schemaMontant`.
 */
export const schemaMontantEstime = z
  .union([z.string(), z.number()])
  .transform((valeur) => (String(valeur).trim() === "" ? NaN : Math.floor(Number(valeur))))
  .refine(Number.isSafeInteger, "Montant illisible")
  .transform((valeur) => valeur as Montant);

/** « 182 500 », avec des espaces qui ne se coupent pas en fin de ligne. */
export function ecrireChiffres(montant: Montant): string {
  const chiffres = String(Math.abs(montant)).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  return `${montant < 0 ? "-" : ""}${chiffres}`;
}

/** « 182 500 FCFA » */
export const ecrireMontant = (montant: Montant) => `${ecrireChiffres(montant)}\u00a0FCFA`;
