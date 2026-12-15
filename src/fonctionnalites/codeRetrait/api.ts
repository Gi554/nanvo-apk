import { z } from "zod";

import { appeler } from "@/coeur/client";
import { ErreurApi } from "@/coeur/erreurs";

export const LONGUEUR = 4;

const schemaEtat = z
  .object({ defini: z.boolean(), bloque: z.boolean(), attente_si_change_heures: z.number().int().min(0).optional() })
  .transform(({ defini, bloque, attente_si_change_heures }) => ({
    defini,
    bloque,
    /** Heures pendant lesquelles rien ne sortira si l'on change ce code. 0 : aucune attente. */
    attenteSiChange: attente_si_change_heures ?? 0,
  }));

export type EtatCode = z.infer<typeof schemaEtat>;

/** Null si le serveur ne connaît pas encore ce code : le retrait se fait alors sans lui. */
export async function lireEtatCode(): Promise<EtatCode | null> {
  try {
    return await appeler("/epargne/code/", { schema: schemaEtat });
  } catch (erreur) {
    if (erreur instanceof ErreurApi && erreur.statut === 404) return null;
    throw erreur;
  }
}

/** Choisir, changer ou débloquer : c'est la même demande, avec le mot de passe du compte. */
export const choisirCode = ({ motDePasse, code }: { motDePasse: string; code: string }) =>
  appeler("/epargne/code/", { methode: "POST", schema: schemaEtat, corps: { mot_de_passe: motDePasse, code } });

/** Même règle que le serveur : 0000, 1234 et 9876 sont les premiers codes qu'on essaie. */
export function tropSimple(code: string) {
  const ecarts = new Set([...code].slice(1).map((chiffre, rang) => Number(chiffre) - Number(code[rang])));
  return ecarts.size === 1 && [0, 1, -1].some((ecart) => ecarts.has(ecart));
}

/** Le code est refusé : soit il est faux, soit il faut en choisir un nouveau. */
export const refusDuCode = (erreur: unknown) =>
  erreur instanceof ErreurApi && ["faux", "bloque", "absent", "requis"].includes(erreur.champs.raison ?? "");
