import { appeler } from "@/coeur/client";
import { erreurDepuisReponse, ErreurApi } from "@/coeur/erreurs";

import { lireEtatCode, refusDuCode, tropSimple } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

it("se passe du code si le serveur ne le connaît pas", async () => {
  jest.mocked(appeler).mockRejectedValueOnce(new ErreurApi("refus", 404));
  expect(await lireEtatCode()).toBeNull();
});

it("lit l'attente que coûterait un nouveau code, 0 si le serveur ne la donne pas", async () => {
  jest.mocked(appeler).mockImplementation(async (_, { schema }) => schema.parse(corps) as never);
  let corps: unknown = { defini: true, bloque: false, attente_si_change_heures: 24 };
  expect(await lireEtatCode()).toEqual({ defini: true, bloque: false, attenteSiChange: 24 });
  corps = { defini: false, bloque: false };
  expect(await lireEtatCode()).toEqual({ defini: false, bloque: false, attenteSiChange: 0 });
  corps = { defini: true, bloque: false, attente_si_change_heures: -3 };
  await expect(lireEtatCode()).rejects.toThrow();
});

it("ne se passe jamais du code à cause d'une panne", async () => {
  jest.mocked(appeler).mockRejectedValueOnce(new ErreurApi("reseau"));
  await expect(lireEtatCode()).rejects.toThrow();
});

it.each([["0000", true], ["1234", true], ["9876", true], ["2580", false], ["1123", false], ["1357", false]])(
  "code %s trop simple : %s",
  (code, attendu) => expect(tropSimple(code)).toBe(attendu),
);

it("reconnaît un code refusé parmi les autres refus", () => {
  expect(refusDuCode(erreurDepuisReponse(400, { detail: "Code incorrect.", raison: "faux" }))).toBe(true);
  expect(refusDuCode(erreurDepuisReponse(400, { detail: "Solde insuffisant." }))).toBe(false);
});
