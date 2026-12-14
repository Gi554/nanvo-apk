import { appeler } from "@/coeur/client";
import { erreurDepuisReponse, ErreurApi } from "@/coeur/erreurs";

import { lireEtatCode, refusDuCode, tropSimple } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

it("se passe du code si le serveur ne le connaît pas", async () => {
  jest.mocked(appeler).mockRejectedValueOnce(new ErreurApi("refus", 404));
  expect(await lireEtatCode()).toBeNull();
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
