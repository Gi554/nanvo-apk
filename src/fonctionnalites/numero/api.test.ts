import { appeler } from "@/coeur/client";
import { ErreurApi, erreurDepuisReponse } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";

import { demanderNumero, messageConfirmation, motDePasseFaux } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

const refus = (raison: string) => erreurDepuisReponse(400, { detail: "Phrase du serveur.", raison });

it("demande un code avec le mot de passe", () => {
  void demanderNumero({ telephone: "+2290161000000", reseau: "moov", motDePasse: "secret" });
  expect(appeler).toHaveBeenCalledWith(
    "/profil/numero/",
    expect.objectContaining({
      methode: "POST",
      corps: { phone: "+2290161000000", reseau: "moov", mot_de_passe: "secret" },
    }),
  );
});

it("reconnaît un mauvais mot de passe", () => {
  expect(motDePasseFaux(refus("mot_de_passe"))).toBe(true);
  expect(motDePasseFaux(refus("pris"))).toBe(false);
});

it.each([
  ["code", t("code.faux")],
  ["expire", t("code.perime")],
  ["bloque", t("code.perime")],
  ["pris", "Phrase du serveur."],
])("explique le refus « %s »", (raison, texte) => expect(messageConfirmation(refus(raison))).toBe(texte));

it("ne dit pas que le code est faux quand le réseau manque", () => {
  expect(messageConfirmation(new ErreurApi("reseau"))).toBe(t("erreur.reseau"));
});
