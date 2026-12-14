import { z } from "zod";

import { appeler } from "@/coeur/client";
import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import type { Reseau } from "@/fonctionnalites/cotisation/api";

export type NouveauNumero = { telephone: string; reseau: Reseau; motDePasse: string };

/** Envoie un code au nouveau numéro. Rien ne change avant la confirmation. */
export const demanderNumero = ({ telephone, reseau, motDePasse }: NouveauNumero) =>
  appeler("/profil/numero/", {
    methode: "POST",
    schema: z.unknown(),
    corps: { phone: telephone, reseau, mot_de_passe: motDePasse },
  });

export const confirmerNumero = (code: string) =>
  appeler("/profil/numero/confirmer/", { methode: "POST", schema: z.unknown(), corps: { code } });

export const motDePasseFaux = (erreur: unknown) =>
  erreur instanceof ErreurApi && erreur.champs.raison === "mot_de_passe";

export function messageConfirmation(erreur: unknown): string {
  const raison = erreur instanceof ErreurApi ? erreur.champs.raison : undefined;
  if (raison === "code") return t("code.faux");
  if (raison === "expire" || raison === "bloque") return t("code.perime");
  return messageErreur(erreur);
}
