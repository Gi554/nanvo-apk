import { aujourdhui } from "@/coeur/date";
import { t, type CleTexte } from "@/coeur/textes";
import type { NomPersonnage } from "@/ui/Personnage";

/** Une personne différente accueille le membre chaque jour, du dimanche au samedi. */
const HOTES: readonly NomPersonnage[] = [
  "mama-adjo-sourire", "afi-sourire", "koffi-sourire", "senan-sourire", "rachidatou-sourire", "dossou-sourire",
  "afi-sourire",
];

export const hoteDuJour = (cejour = aujourdhui()): NomPersonnage =>
  HOTES[new Date(`${cejour}T00:00:00Z`).getUTCDay()] ?? "mama-adjo-sourire";

/** Une phrase par jour du mois : elle ne change pas tant que la journée n'est pas finie. */
export const phraseDuJour = (cejour = aujourdhui()): string => t(`jour.${Number(cejour.slice(8, 10))}` as CleTexte);
