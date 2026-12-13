import { ecrireMontant, lireMontant } from "./montant";

describe("lireMontant", () => {
  it.each([["500.00", 500], ["500", 500], [100, 100], [" 25000.0 ", 25000], ["0", 0]])("lit %p", (entree, attendu) => {
    expect(lireMontant(entree)).toBe(attendu);
  });

  it.each(["500.50", "", "abc", "1e3", "NaN", "12 000", "99999999999999999999"])("refuse %p", (entree) => {
    expect(() => lireMontant(entree)).toThrow("Montant illisible");
  });
});

describe("ecrireMontant", () => {
  it.each([["100", "100 FCFA"], ["1000", "1 000 FCFA"], ["182500", "182 500 FCFA"], ["1234567", "1 234 567 FCFA"], ["-500", "-500 FCFA"]])(
    "écrit %p",
    (entree, attendu) => {
      expect(ecrireMontant(lireMontant(entree)).replace(/\u00a0/g, " ")).toBe(attendu);
    },
  );
});
