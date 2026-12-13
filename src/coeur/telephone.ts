// Numéros béninois : 10 chiffres commençant par 01 depuis novembre 2024.
// Un ancien numéro à 8 chiffres devient valable en ajoutant 01 devant.

/** Renvoie « +22901XXXXXXXX », ou null si le numéro n'est pas valable. */
export function lireTelephone(saisie: string): string | null {
  const chiffres = saisie.replace(/\D/g, "").replace(/^(?:00)?229(?=\d{8}(?:\d{2})?$)/, "");
  if (/^01\d{8}$/.test(chiffres)) return `+229${chiffres}`;
  if (/^[2-9]\d{7}$/.test(chiffres)) return `+22901${chiffres}`;
  return null;
}

/** « +2290197000000 » devient « 01 97 00 00 00 ». */
export function ecrireTelephone(numero: string): string {
  return numero.replace(/^\+229/, "").replace(/(\d{2})(?=\d)/g, "$1 ");
}
