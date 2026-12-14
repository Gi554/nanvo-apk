import { lireRaison } from "./raison";

it.each([
  ["NOT_ENOUGH_FUNDS", "solde"],
  ["Insufficient balance", "solde"],
  ["APPROVAL_REJECTED", "refuse"],
  ["Transaction cancelled by user", "refuse"],
  ["EXPIRED", "delai"],
  ["Request timeout", "delai"],
  ["PAYER_LIMIT_REACHED", "limite"],
])("reconnaît %s", (texte, raison) => expect(lireRaison(texte)).toBe(raison));

it.each([
  "", null, undefined, "INTERNAL_PROCESSING_ERROR", "Transaction declined",
  // Ce code peut vouloir dire trois choses : on ne choisit pas à la place de l'opérateur.
  "LOW_BALANCE_OR_PAYEE_LIMIT_REACHED_OR_NOT_ALLOWED",
  "EXPIRED: NOT_ENOUGH_FUNDS",
])("ne devine pas (%s)", (texte) => expect(lireRaison(texte)).toBeNull());
