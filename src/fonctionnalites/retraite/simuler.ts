import { lireMontant, type Montant } from "@/coeur/montant";

type Hypothese = {
  parJour: Montant;
  /** Épargne de départ, intérêts estimés compris : le serveur part du même chiffre. */
  depart: Montant;
  annees: number;
  /** En pourcentage par an. */
  rendement: number;
  /** Années pendant lesquelles l'argent est rendu. */
  duree: number;
};

const arrondirDessous = (valeur: number, pas: number) => lireMontant(Math.floor(valeur / pas) * pas);

/**
 * Ce que donnerait un autre rythme. Même calcul que le serveur (nanvo/epargne.py),
 * avec le rendement et les durées qu'il envoie. Arrondi en dessous : c'est un
 * ordre de grandeur, jamais un solde.
 */
export function simuler({ parJour, depart, annees, rendement, duree }: Hypothese) {
  const mois = annees * 12;
  const parMois = (parJour * 365) / 12;
  const taux = (1 + rendement / 100) ** (1 / 12) - 1;
  const croissance = (1 + taux) ** mois;
  const capital = depart * croissance + (taux === 0 ? parMois * mois : (parMois * (croissance - 1)) / taux);
  const versements = duree * 12;
  const revenu = taux === 0 ? capital / versements : (capital * taux) / (1 - (1 + taux) ** -versements);
  return {
    capital: arrondirDessous(capital, 1000),
    revenu: arrondirDessous(revenu, 100),
    /** Ce que le membre aura sorti de sa poche à ce rythme, sans intérêts. */
    pose: arrondirDessous(parMois * mois, 1000),
  };
}
