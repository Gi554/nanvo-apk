const MOIS_ENTIERS = [
  "janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** « 2026-12-13 » devient « 13 déc. ». Sans objet Date, pour ne pas changer de jour avec le fuseau du téléphone. */
export function ecrireJour(jour: string): string {
  const [, mois, numero] = jour.split("-").map(Number);
  return `${numero} ${MOIS[(mois ?? 1) - 1]}`;
}

/** « 1990-03-05 » devient « 5 mars 1990 ». */
export function ecrireDate(jour: string): string {
  const numero = Number(jour.slice(8, 10));
  return `${numero === 1 ? "1er" : numero} ${ecrireMois(jour)}`;
}

/** « 2026-12-13T10:00:00+01:00 » devient « décembre 2026 ». */
export function ecrireMois(jour: string): string {
  return `${MOIS_ENTIERS[Number(jour.slice(5, 7)) - 1]} ${jour.slice(0, 4)}`;
}

/** Période d'un tour : « 13 déc. », « semaine du 7 déc. » ou « décembre 2026 ». */
export function ecrirePeriode(debut: string, frequence: "quotidienne" | "hebdomadaire" | "mensuelle"): string {
  if (frequence === "mensuelle") return ecrireMois(debut);
  return frequence === "hebdomadaire" ? `semaine du ${ecrireJour(debut)}` : ecrireJour(debut);
}

/** « 2026-12-13 », selon le calendrier du téléphone. */
export function aujourdhui(maintenant = new Date()): string {
  const deux = (n: number) => String(n).padStart(2, "0");
  return `${maintenant.getFullYear()}-${deux(maintenant.getMonth() + 1)}-${deux(maintenant.getDate())}`;
}

/** « 2026-12-31 » et 1 donnent « 2027-01-01 ». */
export function decalerJour(jour: string, nombre: number): string {
  const date = new Date(`${jour}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + nombre);
  return date.toISOString().slice(0, 10);
}

/** « 2027-01-31 » et 1 donnent « 2027-02-28 » : jamais un jour qui n'existe pas. */
export function decalerMois(jour: string, nombre: number): string {
  const [annee = 0, mois = 1, numero = 1] = jour.split("-").map(Number);
  const dernier = new Date(Date.UTC(annee, mois + nombre, 0)).getUTCDate();
  return new Date(Date.UTC(annee, mois - 1 + nombre, Math.min(numero, dernier))).toISOString().slice(0, 10);
}

/** Ajoute les barres pendant la saisie : « 0503 » devient « 05/03 ». */
export function mettreEnDate(saisie: string): string {
  const chiffres = saisie.replace(/\D/g, "").slice(0, 8);
  return [chiffres.slice(0, 2), chiffres.slice(2, 4), chiffres.slice(4)].filter(Boolean).join("/");
}

/** « 05/03/1990 » devient « 1990-03-05 ». Null si la date n'existe pas ou n'est pas passée. */
export function lireNaissance(saisie: string, maintenant = new Date()): string | null {
  const [, jour, mois, annee] = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(saisie) ?? [];
  if (!jour || !mois || !annee || Number(annee) < 1900) return null;
  const date = `${annee}-${mois}-${jour}`;
  const lue = new Date(`${date}T00:00:00Z`);
  // Le 31 février passe au mois suivant ou devient illisible, selon le téléphone.
  if (Number.isNaN(lue.getTime()) || lue.toISOString().slice(0, 10) !== date) return null;
  return date < maintenant.toISOString().slice(0, 10) ? date : null;
}
