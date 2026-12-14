import { adresseMiseAJour, tropVieille } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

const version = (version_minimale: number) => ({ version_minimale, lien: "" });

it.each([
  ["trop vieille", 3, version(4), true],
  ["juste à la limite", 4, version(4), false],
  ["plus récente", 5, version(4), false],
  ["rien n'est imposé", 1, version(0), false],
  ["le serveur n'a pas répondu", 1, undefined, false],
  ["version installée inconnue", Number(null), version(4), false],
])("%s", (_, installee, minimale, attendu) => expect(tropVieille(installee, minimale)).toBe(attendu));

it("n'ouvre qu'une adresse sûre", () => {
  expect(adresseMiseAJour("https://exemple.bj/nanvo.apk", "app.nanvo")).toBe("https://exemple.bj/nanvo.apk");
  for (const lien of ["", "http://exemple.bj/a.apk", "javascript:alert(1)"]) {
    expect(adresseMiseAJour(lien, "app.nanvo")).toBe("https://play.google.com/store/apps/details?id=app.nanvo");
  }
});
