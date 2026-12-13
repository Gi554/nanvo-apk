import { appeler } from "@/coeur/client";

import { lireEpargne, lireHistorique, lirePieces } from "./api";
import { parMois, sansDoublon } from "./parMois";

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

it("compte aussi l'argent des objectifs", async () => {
  repondre({ solde_retirable: "10000.00", solde_total: "16000.00" });
  expect(await lireEpargne()).toEqual({ solde: 16000 });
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
    id: 7, montant: 500, jour: "2026-12-13", numeroTontine: 1, tontine: "Marché Dantokpa", numeroObjectif: null, objectif: null, etat,
  });
});

it("reconnaît l'épargne personnelle", async () => {
  repondre({ results: [{ ...cotisation, tontine_nom: "[sys:pension] 42" }] });
  expect((await lirePieces())[0]?.tontine).toBeNull();
});

it("sait s'il reste des pièces plus anciennes", async () => {
  repondre({ next: "https://serveur.test/?page=3", results: [cotisation] });
  expect((await lireHistorique(2)).suite).toBe(3);
  repondre({ next: null, results: [] });
  expect((await lireHistorique(3)).suite).toBeNull();
});

it("range par mois, sans répéter une pièce arrivée sur deux pages", async () => {
  repondre({
    next: null,
    results: [
      { ...cotisation, id: 3 }, { ...cotisation, id: 2 }, { ...cotisation, id: 1, date_echeance: "2026-11-30" },
    ],
  });
  const { pieces } = await lireHistorique(1);
  const groupes = parMois(sansDoublon([pieces.slice(0, 2), pieces.slice(1)]));
  expect(groupes.map((x) => [x.mois, x.pieces.map((piece) => piece.id)])).toEqual([["2026-12", [3, 2]], ["2026-11", [1]]]);
});
