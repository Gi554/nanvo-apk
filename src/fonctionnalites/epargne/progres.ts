import { aujourdhui, decalerJour } from "@/coeur/date";
import { lireMontant, type Montant } from "@/coeur/montant";

import type { Piece } from "./api";

export type Palier = {
  but: Montant;
  reste: Montant;
  /** De 0 à 1. */
  part: number;
};

/** Le prochain chiffre rond à atteindre : 1 000, 2 500, 5 000, 10 000, 25 000… */
export function prochainPalier(solde: Montant): Palier {
  for (let unite = 1000; ; unite *= 10) {
    for (const facteur of [1, 2.5, 5]) {
      const but = unite * facteur;
      if (but > solde) return { but: lireMontant(but), reste: lireMontant(but - solde), part: Math.max(0, solde) / but };
    }
  }
}

export type JourDeSemaine = { jour: string; pieces: number; moment: "passe" | "aujourdhui" | "avenir" };

/**
 * Les sept jours de la semaine, du lundi au dimanche, avec les pièces posées.
 * Les parts de tontine n'y sont pas : le serveur les date du début du tour,
 * pas du jour où elles ont été payées.
 */
export function maSemaine(pieces: readonly Piece[], cejour = aujourdhui()): JourDeSemaine[] {
  const rang = (new Date(`${cejour}T00:00:00Z`).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => {
    const jour = decalerJour(cejour, i - rang);
    return {
      jour,
      pieces: pieces.filter((piece) => piece.tontine === null && piece.etat === "posee" && piece.jour === jour).length,
      moment: i < rang ? "passe" : i === rang ? "aujourdhui" : "avenir",
    };
  });
}
