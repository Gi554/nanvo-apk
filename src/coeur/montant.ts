// Un montant est toujours un nombre entier de FCFA (règle « Argent », point 2).
// Le serveur envoie du texte (« 500.00 ») : la conversion se fait ici et nulle part ailleurs.
export type Montant = number & { readonly __fcfa: unique symbol };

const FORME = /^(-?\d+)(?:\.0+)?$/;

export function lireMontant(valeur: string | number): Montant {
  const trouve = FORME.exec(String(valeur).trim());
  const entier = trouve ? Number(trouve[1]) : NaN;
  if (!Number.isSafeInteger(entier)) throw new Error("Montant illisible reçu du serveur");
  return entier as Montant;
}

/** « 182 500 FCFA », avec des espaces qui ne se coupent pas en fin de ligne. */
export function ecrireMontant(montant: Montant): string {
  const chiffres = String(Math.abs(montant)).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  return `${montant < 0 ? "-" : ""}${chiffres}\u00a0FCFA`;
}
