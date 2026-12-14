import { appeler } from "@/coeur/client";

import { lireSuivi } from "./api";
import { ecrireRecu, lignesRecu } from "./recu";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

const lire = (extra: object = {}, transaction: object | null = {}) => {
  jest.mocked(appeler).mockImplementation(async (_, { schema }) => schema.parse({
    id: 9, tontine: 1, tontine_nom: "[sys:pension] 1", montant: "500.00", statut: "validee", payee_le: "2026-12-13T07:05:12+01:00",
    transaction: transaction && { statut: "approved", reseau: "mtn", reference_externe: "FX-12", ...transaction }, ...extra,
  }) as never);
  return lireSuivi(9);
};

it("écrit le reçu d'une pièce, sans donnée personnelle", async () => {
  expect(ecrireRecu(await lire({ objectif: 3, objectif_nom: "Moto" })).replace(/\u00a0/g, " ")).toBe(
    "Nanvo : 500 FCFA\nÉtat : Payé\nPour : Moto\nDate : 13 décembre 2026 à 07 h 05\nRéseau : MTN\nRéférence : FX-12",
  );
});

it("nomme la tontine, et n'invente pas ce qui manque", async () => {
  const suivi = await lire({ tontine: 7, tontine_nom: "Marché", statut: "en_attente", payee_le: null }, { statut: "declined", reseau: "", reference_externe: "" });
  expect(lignesRecu(suivi).map((x) => x.valeur)).toEqual(["Pas passé", "Marché"]);
});
