export type Raison = "solde" | "refuse" | "delai" | "limite";

// Codes des opérateurs Mobile Money, transmis par FeexPay sous plusieurs formes.
const FORMES: readonly [Raison, RegExp][] = [
  ["solde", /not enough funds|insufficient (funds|balance)|solde insuffisant/],
  ["refuse", /approval rejected|(rejected|cancell?ed|declined) by (the )?(user|payer|customer)/],
  ["delai", /\bexpired\b|\btime ?out\b|\btimed out\b/],
  ["limite", /payer limit reached/],
];

/**
 * Pourquoi un paiement n'est pas passé. Null dans le doute : mieux vaut un
 * conseil général qu'une cause fausse. Le texte reçu ne s'affiche jamais tel quel.
 */
export function lireRaison(texte: string | null | undefined): Raison | null {
  const propre = (texte ?? "").toLowerCase().replace(/[_\s-]+/g, " ");
  const trouvees = FORMES.filter(([, forme]) => forme.test(propre));
  return trouvees.length === 1 ? (trouvees[0]?.[0] ?? null) : null;
}
