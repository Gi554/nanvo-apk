import { decalerMois, ecrireDate, ecrireMois, lireNaissance, mettreEnDate } from "./date";

const maintenant = new Date("2026-12-13T10:00:00Z");

it.each([
  ["05/03/1990", "1990-03-05"],
  ["29/02/2000", "2000-02-29"],
  ["12/12/2026", "2026-12-12"],
  ["31/02/1990", null],
  ["29/02/1990", null],
  ["10/13/1990", null],
  ["00/01/1990", null],
  ["13/12/2026", null],
  ["05/03/1890", null],
  ["05/03/90", null],
  ["", null],
])("lit la date de naissance %p : %p", (saisie, attendu) => {
  expect(lireNaissance(saisie, maintenant)).toBe(attendu);
});

it("met les barres pendant la saisie et se laisse effacer", () => {
  expect(["0", "05", "050", "05031990", "05/03/19901", "05/"].map(mettreEnDate)).toEqual([
    "0", "05", "05/0", "05/03/1990", "05/03/1990", "05",
  ]);
});

it("écrit les dates en toutes lettres", () => {
  expect(ecrireDate("1990-03-05")).toBe("5 mars 1990");
  expect(ecrireDate("1990-08-01")).toBe("1er août 1990");
  expect(ecrireMois("2026-12-13T10:00:00+01:00")).toBe("décembre 2026");
});

it.each([
  ["2026-12-13", 1, "2027-01-13"],
  ["2027-01-31", 1, "2027-02-28"],
  ["2026-12-31", 14, "2028-02-29"],
  ["2026-08-31", 12, "2027-08-31"],
])("%s plus %i mois donne %s", (jour, nombre, attendu) => expect(decalerMois(jour, nombre)).toBe(attendu));
