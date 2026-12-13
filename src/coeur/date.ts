const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** « 2026-12-13 » devient « 13 déc. ». Sans objet Date, pour ne pas changer de jour avec le fuseau du téléphone. */
export function ecrireJour(jour: string): string {
  const [, mois, numero] = jour.split("-").map(Number);
  return `${numero} ${MOIS[(mois ?? 1) - 1]}`;
}
