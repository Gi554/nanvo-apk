import { ecrireDate } from "@/coeur/date";
import { ecrireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";

import type { Suivi } from "./api";

/** Ce qu'on sait d'un paiement, dans l'ordre où on le lit. Ce qui manque n'est pas inventé. */
export function lignesRecu(suivi: Suivi): { nom: string; valeur: string }[] {
  const { payeLe } = suivi;
  return [
    { nom: t("recu.etat"), valeur: t(suivi.etat === "reussi" ? "recu.etat.reussi" : "recu.etat.echoue") },
    { nom: t("poser.pour"), valeur: suivi.pour ?? t("piece.epargne") },
    // Le serveur donne déjà l'heure du Bénin : on la recopie sans la convertir.
    payeLe && { nom: t("recu.date"), valeur: `${ecrireDate(payeLe)} ${t("recu.a")} ${payeLe.slice(11, 16).replace(":", "\u00a0h\u00a0")}` },
    suivi.reseau && { nom: t("poser.reseau"), valeur: t(`reseau.${suivi.reseau}`) },
    suivi.reference && { nom: t("recu.reference"), valeur: suivi.reference },
  ].filter((ligne) => !!ligne);
}

/** Texte à envoyer par WhatsApp ou SMS. Sans numéro de téléphone ni solde. */
export const ecrireRecu = (suivi: Suivi) =>
  [
    `Nanvo\u00a0: ${ecrireMontant(suivi.montant)}`,
    ...lignesRecu(suivi).map(({ nom, valeur }) => `${nom}\u00a0: ${valeur}`),
  ].join("\n");
