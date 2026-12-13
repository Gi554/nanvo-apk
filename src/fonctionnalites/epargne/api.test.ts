import { appeler } from "@/coeur/client";

import { lireEpargne, lirePieces } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

/** Passe la réponse du serveur dans le vrai schéma. */
const repondre = (corps: unknown) =>
  jest.mocked(appeler).mockImplementation(async (_, { schema }) => schema.parse(corps) as never);

const cotisation = {
  id: 7, tontine: 1, tontine_nom: "Marché Dantokpa", tour: null, membre: 1, montant: "500.00",
  date_echeance: "2026-12-13", statut: "validee", payee_le: null, canal: null, a_transaction: true,
};

it("affiche le solde retirable, sans les intérêts estimés", async () => {
  repondre({ solde_retirable: "12500.00", capital_total: "12731.42", interets_generes: "231.42" });
  expect(await lireEpargne()).toEqual({ solde: 12500 });
});

it("refuse un solde illisible au lieu d'afficher un faux montant", async () => {
  repondre({ solde_retirable: "12500.50" });
  await expect(lireEpargne()).rejects.toThrow();
});

it.each([
  ["validee", true, "posee"],
  ["initiee", true, "attente"],
  ["en_attente", true, "ratee"],
  ["echouee", true, "ratee"],
  ["en_attente", false, "due"],
])("statut %s, transaction %s : %s", async (statut, a_transaction, etat) => {
  repondre({ results: [{ ...cotisation, statut, a_transaction }] });
  expect((await lirePieces())[0]).toEqual({
    id: 7, montant: 500, jour: "2026-12-13", numeroTontine: 1, tontine: "Marché Dantokpa", etat,
  });
});

it("reconnaît l'épargne personnelle", async () => {
  repondre({ results: [{ ...cotisation, tontine_nom: "[sys:pension] 42" }] });
  expect((await lirePieces())[0]?.tontine).toBeNull();
});
