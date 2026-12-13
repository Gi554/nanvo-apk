import { ErreurApi } from "@/coeur/erreurs";
import { lireMontant } from "@/coeur/montant";

import { datesDuCoffre, datesPlusTard, lireObjectifs, parJour } from "./api";

const mockAppeler = jest.fn();
jest.mock("@/coeur/client", () => ({
  appeler: async (chemin: string, options: { schema: { parse: (x: unknown) => unknown } }) =>
    options.schema.parse(await mockAppeler(chemin, options)),
}));

const objectif = (autres = {}) => ({
  id: 3, nom: "École", genre: "ecole", montant_cible: "50000.00", date_cible: null, solde: "12500.00",
  est_verrouille: false, coffre_jusquau: null, ouverture_prevue_le: null, created_at: "", ...autres,
});

it("lit un objectif et sa progression", async () => {
  mockAppeler.mockResolvedValue([objectif()]);
  expect(await lireObjectifs()).toEqual([
    { id: 3, nom: "École", genre: "ecole", but: 50000, pour: null, solde: 12500, part: 0.25, coffre: null },
  ]);
});

it("suit le serveur pour dire si le coffre-fort est fermé", async () => {
  const dates = { coffre_jusquau: "2027-03-13", ouverture_prevue_le: "2026-12-20T09:30:00+01:00" };
  mockAppeler.mockResolvedValue([
    objectif({ est_verrouille: true, ...dates }),
    objectif({ est_verrouille: false, ...dates }),
    objectif({ solde: "60000.00", genre: "fusee" }),
  ]);
  const lus = await lireObjectifs();
  expect(lus?.map((x) => x.coffre)).toEqual([{ jusquau: "2027-03-13", ouverture: "2026-12-20" }, null, null]);
  expect(lus?.[2]).toMatchObject({ part: 1, genre: "autre" });
});

it("se tait si le serveur ne connaît pas les objectifs, mais pas en cas de panne", async () => {
  mockAppeler.mockRejectedValueOnce(new ErreurApi("refus", 404));
  expect(await lireObjectifs()).toBeNull();
  mockAppeler.mockRejectedValueOnce(new ErreurApi("serveur", 503));
  await expect(lireObjectifs()).rejects.toThrow();
});

it("propose des dates de coffre-fort que le serveur accepte", () => {
  expect(datesDuCoffre({ pour: null }, "2026-12-13")).toEqual(["2027-01-13", "2027-03-13", "2027-06-13", "2027-12-13"]);
  expect(datesDuCoffre({ pour: "2027-02-01" }, "2026-12-13")).toContain("2027-02-01");
  expect(datesDuCoffre({ pour: "2026-12-20" }, "2026-12-13")).not.toContain("2026-12-20");
  expect(datesDuCoffre({ pour: "2027-01-13" }, "2026-12-13")).toHaveLength(4);
});

it("calcule un rythme par jour", () => {
  const cas = (but: number, solde: number, pour: string | null) =>
    parJour({ but: lireMontant(but), solde: lireMontant(solde), pour }, "2026-12-13");
  expect(cas(10000, 0, "2026-12-23")).toBe(1000);
  expect(cas(10000, 1, "2027-01-12")).toBe(350);
  expect(cas(10000, 10000, "2026-12-23")).toBeNull();
  expect(cas(10000, 0, null)).toBeNull();
  expect(cas(10000, 0, "2026-12-13")).toBeNull();
});

it("repousse un coffre, sans date plus proche ni au-delà de ce que le serveur accepte", () => {
  const cas = (jusquau: string, pour: string | null = null) => datesPlusTard({ pour, jusquau }, "2026-12-13");
  expect(cas("2027-03-13")).toEqual(["2027-04-13", "2027-06-13", "2027-09-13", "2028-03-13"]);
  expect(cas("2027-03-13", "2027-05-01")).toContain("2027-05-01");
  expect(cas("2027-03-13", "2027-01-01")).toHaveLength(4);
  expect(cas("2031-10-13")).toEqual(["2031-11-13"]);
  expect(cas("2031-12-01")).toEqual([]);
});
