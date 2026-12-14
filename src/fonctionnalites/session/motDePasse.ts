import { t } from "@/coeur/textes";

/** Ce qui ne va pas dans un nouveau mot de passe, ou null. Le serveur refuse aussi les plus courants. */
export function fauteMotDePasse(texte: string): string | null {
  if (texte.length < 8) return t("champ.motDePasse.erreur");
  return /^\d+$/.test(texte) ? t("champ.motDePasse.chiffres") : null;
}
