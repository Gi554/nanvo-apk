import { z } from "zod";

import { appeler } from "@/coeur/client";
import { aujourdhui, decalerJour, decalerMois } from "@/coeur/date";
import { ErreurApi } from "@/coeur/erreurs";
import { lireMontant, schemaMontant, type Montant } from "@/coeur/montant";

export const GENRES = ["ecole", "transport", "maison", "commerce", "fete", "sante", "autre"] as const;
export type Genre = (typeof GENRES)[number];

export const BUT_MINIMUM = 500;

/** Jours d'attente entre la demande d'ouverture d'un coffre-fort et son ouverture. Fixé par le serveur. */
export const DELAI_OUVERTURE = 7;

const schemaObjectif = z
  .object({
    id: z.number().int(),
    nom: z.string(),
    genre: z.enum(GENRES).catch("autre"),
    montant_cible: schemaMontant,
    date_cible: z.iso.date().nullable(),
    solde: schemaMontant,
    est_verrouille: z.boolean(),
    coffre_jusquau: z.iso.date().nullable(),
    ouverture_prevue_le: z.string().nullable(),
  })
  .transform((x) => ({
    id: x.id,
    nom: x.nom,
    genre: x.genre,
    but: x.montant_cible,
    pour: x.date_cible,
    solde: x.solde,
    /** De 0 à 1. */
    part: Math.min(1, Math.max(0, x.solde / Math.max(1, x.montant_cible))),
    /** Null si l'argent peut sortir. C'est toujours le serveur qui le dit. */
    coffre:
      x.est_verrouille && x.coffre_jusquau
        ? { jusquau: x.coffre_jusquau, ouverture: x.ouverture_prevue_le?.slice(0, 10) ?? null }
        : null,
  }));

export type Objectif = z.infer<typeof schemaObjectif>;

/** Null si le serveur ne connaît pas encore les objectifs : l'appli ne les montre alors nulle part. */
export async function lireObjectifs(): Promise<Objectif[] | null> {
  try {
    return await appeler("/epargne/objectifs/", { schema: z.array(schemaObjectif) });
  } catch (erreur) {
    if (erreur instanceof ErreurApi && erreur.statut === 404) return null;
    throw erreur;
  }
}

export type NouvelObjectif = { nom: string; genre: Genre; but: Montant; pour: string | null };

const enCorps = ({ nom, genre, but, pour }: NouvelObjectif) => ({ nom, genre, montant_cible: but, date_cible: pour });

export const creerObjectif = (objectif: NouvelObjectif) =>
  appeler("/epargne/objectifs/", { methode: "POST", schema: schemaObjectif, corps: enCorps(objectif) });

/** Ne touche ni à l'argent ni au coffre-fort. */
export function modifierObjectif({ avant, apres }: { avant: Objectif; apres: NouvelObjectif }) {
  const { date_cible, ...corps } = enCorps(apres);
  return appeler(`/epargne/objectifs/${avant.id}/`, {
    methode: "PATCH",
    schema: schemaObjectif,
    // Le serveur refuse une date passée, même inchangée : on ne l'envoie que si elle change.
    corps: date_cible === avant.pour ? corps : { ...corps, date_cible },
  });
}

/** L'argent revient dans l'épargne libre. */
export const supprimerObjectif = (id: number) =>
  appeler(`/epargne/objectifs/${id}/`, { methode: "DELETE", schema: z.unknown() });

const coffre = (action: "fermer" | "ouvrir" | "garder") => (id: number, corps: object = {}) =>
  appeler(`/epargne/objectifs/${id}/coffre/${action}/`, { methode: "POST", schema: schemaObjectif, corps });

const fermer = coffre("fermer");
export const fermerCoffre = ({ id, jusquau }: { id: number; jusquau: string }) => fermer(id, { jusquau });
export const ouvrirCoffre = (id: number) => coffre("ouvrir")(id);
export const garderCoffre = (id: number) => coffre("garder")(id);

/** Durées proposées pour le coffre-fort, en mois, avec la date de l'objectif si elle convient. */
export function datesDuCoffre({ pour }: Pick<Objectif, "pour">, jour = aujourdhui()): string[] {
  const dates = [1, 3, 6, 12].map((mois) => decalerMois(jour, mois));
  if (pour && pour > decalerJour(jour, DELAI_OUVERTURE) && pour <= decalerMois(jour, 48)) dates.push(pour);
  return [...new Set(dates)].sort();
}

/** Un coffre fermé peut l'être plus longtemps, jamais moins. Le serveur refuse au-delà de 5 ans. */
export function datesPlusTard({ pour, jusquau }: { pour: string | null; jusquau: string }, jour = aujourdhui()): string[] {
  const dates = [1, 3, 6, 12].map((mois) => decalerMois(jusquau, mois));
  if (pour && pour > jusquau) dates.push(pour);
  return [...new Set(dates)].filter((date) => date <= decalerMois(jour, 59)).sort();
}

/** Ce qu'il faudrait poser par jour pour arriver à temps, arrondi à 50 FCFA au-dessus. Un repère, pas une obligation. */
export function parJour({ but, solde, pour }: Pick<Objectif, "but" | "solde" | "pour">, jour = aujourdhui()): Montant | null {
  if (!pour || pour <= jour || solde >= but) return null;
  const jours = Math.round((Date.parse(pour) - Date.parse(jour)) / 86_400_000);
  return lireMontant(Math.ceil((but - solde) / jours / 50) * 50);
}
