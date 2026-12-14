import { appeler } from "@/coeur/client";

import { lireAttestations, lireEstimation } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

const repondre = (corps: unknown) =>
  jest.mocked(appeler).mockImplementation(async (_, { schema }) => schema.parse(corps) as never);

const estimation = {
  age_actuel: 36, age_retraite: 60, annees_avant_retraite: 24, cotisation_mensuelle_moyenne: "4999.99",
  capital_actuel: "12731.42", taux_rendement_annuel: 0.06, capital_estime_a_la_retraite: "3104877.95",
  revenu_mensuel_estime_a_la_retraite: "21987.10", duree_versement_annees: 20,
};

it("arrondit les estimations en dessous, jamais au-dessus", async () => {
  repondre(estimation);
  expect(await lireEstimation()).toEqual({
    age: 60, annees: 24, actuel: 12731, parMois: 4999, rendement: 6, capital: 3104877, revenu: 21987, duree: 20,
  });
});

it.each(["", "abc", null])("refuse un montant illisible (%s)", async (valeur) => {
  repondre({ ...estimation, capital_estime_a_la_retraite: valeur });
  await expect(lireEstimation()).rejects.toThrow();
});

it("lit une attestation et sa validité", async () => {
  const id = "3f2b8c1a-5d4e-4f6a-9b7c-8d9e0f1a2b3c";
  repondre([{ id, montant_garanti: "12731.42", statut: "revoquee", code_verification: "x", created_at: "2026-12-13T10:00:00+01:00" }]);
  expect(await lireAttestations()).toEqual([{ id, montant: 12731, coffre: null, ancienne: false, valable: false, jour: "2026-12-13" }]);
});

it("lit la part au coffre-fort, et reconnaît un ancien document", async () => {
  const base = { id: "3f2b8c1a-5d4e-4f6a-9b7c-8d9e0f1a2b3c", montant_garanti: "9000.00", statut: "valide", created_at: "2026-12-14T10:00:00+01:00" };
  repondre([
    { ...base, montant_coffre: "4000.00", coffre_jusquau: "2027-06-13" },
    { ...base, montant_coffre: "0.00", coffre_jusquau: null },
    { ...base, montant_coffre: null, coffre_jusquau: null },
  ]);
  expect((await lireAttestations()).map((x) => [x.coffre, x.ancienne])).toEqual([
    [{ montant: 4000, jusquau: "2027-06-13" }, false], [null, false], [null, true],
  ]);
});
