import { appeler } from "@/coeur/client";

import {
  changerMotDePasse,
  choisirMotDePasse,
  demanderNouveauMotDePasse,
  lireProfil,
  modifierProfil,
  type Profil,
} from "./api";
import { changements } from "./hooks";

jest.mock("@/coeur/rappel", () => ({ annulerRappel: jest.fn() }));

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));
jest.mock("expo-secure-store", () => ({}));

const profil: Profil = {
  id: 1, phone: "+2290197000000", full_name: "Afi Dossa", email: null, profession: "",
  reseau_mobile_money: "mtn", date_naissance: null, created_at: "2026-12-13T10:00:00+01:00",
};
const saisie = {
  full_name: "Afi Dossa", email: null, profession: "", date_naissance: null, reseau_mobile_money: "mtn" as const,
};

beforeEach(() => {
  jest.mocked(appeler).mockReset().mockImplementation(async (_, { schema }) => schema.parse(profil) as never);
});

it("lit le profil d'un membre qui n'a rien complété", async () => {
  expect(await lireProfil()).toEqual(profil);
});

it("ne montre pas un réseau que le membre n'a pas choisi", async () => {
  jest.mocked(appeler).mockImplementation(async (_, { schema }) => schema.parse({ ...profil, reseau_confirme: false }) as never);
  const lu = await lireProfil();
  expect(lu).toEqual({ ...profil, reseau_mobile_money: null });
  // Choisir MTN compte alors comme un vrai choix, envoyé au serveur.
  expect(changements(lu, saisie)).toEqual({ reseau_mobile_money: "mtn" });
});

it("ne trouve aucun changement si rien n'a bougé", () => {
  expect(changements(profil, saisie)).toEqual({});
  expect(changements({ ...profil, profession: null }, saisie)).toEqual({});
});

it("ne garde que ce qui a changé, y compris ce qu'on efface", () => {
  const complet = { ...profil, email: "afi@exemple.bj", profession: "Couturière" };
  expect(changements(complet, { ...saisie, reseau_mobile_money: "moov" })).toEqual({
    email: null, profession: "", reseau_mobile_money: "moov",
  });
});

it("n'envoie jamais le numéro de téléphone", async () => {
  await modifierProfil(changements(profil, { ...saisie, full_name: "Afi D." }));
  expect(appeler).toHaveBeenCalledWith("/profil/", expect.objectContaining({ methode: "PATCH", corps: { full_name: "Afi D." } }));
});

it("envoie l'ancien et le nouveau mot de passe", async () => {
  await changerMotDePasse({ actuel: "ancien-mot", nouveau: "nouveau-mot" });
  expect(appeler).toHaveBeenCalledWith(
    "/auth/password/change/",
    expect.objectContaining({ methode: "POST", corps: { current_password: "ancien-mot", new_password: "nouveau-mot" } }),
  );
});

it("demande puis choisit un nouveau mot de passe sans session", async () => {
  await demanderNouveauMotDePasse("+2290197000000");
  await choisirMotDePasse({ telephone: "+2290197000000", code: "123456", motDePasse: "nouveau-mot" });
  expect(jest.mocked(appeler).mock.calls.map(([chemin, o]) => [chemin, o.connecte, o.corps])).toEqual([
    ["/auth/password/reset/", false, { identifier: "+2290197000000" }],
    ["/auth/password/reset/confirm/", false, { phone: "+2290197000000", code: "123456", new_password: "nouveau-mot" }],
  ]);
});
