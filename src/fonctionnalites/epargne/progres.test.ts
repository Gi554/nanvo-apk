import { lireMontant } from "@/coeur/montant";

import type { Piece } from "./api";
import { maSemaine, prochainPalier } from "./progres";

it.each([
  [0, 1000, 1000, 0],
  [999, 1000, 1, 0.999],
  [1000, 2500, 1500, 0.4],
  [12500, 25000, 12500, 0.5],
  [50000, 100000, 50000, 0.5],
  [3104877, 5000000, 1895123, 0.62],
])("avec %i FCFA, le prochain palier est %i", (solde, but, reste, part) => {
  const palier = prochainPalier(lireMontant(solde));
  expect(palier).toMatchObject({ but, reste });
  expect(palier.part).toBeCloseTo(part, 2);
});

const piece = (jour: string, autres: Partial<Piece> = {}): Piece => ({
  id: 1, montant: lireMontant(500), jour, numeroTontine: 1, tontine: null, numeroObjectif: null, objectif: null, etat: "posee", ...autres,
});

it("range les pièces posées du lundi au dimanche", () => {
  const semaine = maSemaine(
    [
      piece("2026-12-30"),
      piece("2026-12-30"),
      piece("2027-01-01"),
      piece("2026-12-27"), // dimanche d'avant
      piece("2026-12-29", { etat: "attente" }),
      piece("2026-12-28", { tontine: "Marché" }),
    ],
    "2027-01-01",
  );
  expect(semaine.map((x) => [x.jour.slice(5), x.pieces, x.moment])).toEqual([
    ["12-28", 0, "passe"], ["12-29", 0, "passe"], ["12-30", 2, "passe"], ["12-31", 0, "passe"],
    ["01-01", 1, "aujourdhui"], ["01-02", 0, "avenir"], ["01-03", 0, "avenir"],
  ]);
});

it("garde le dimanche à la fin de sa semaine", () => {
  const semaine = maSemaine([], "2026-12-13");
  expect(semaine[0]?.jour).toBe("2026-12-07");
  expect(semaine[6]?.moment).toBe("aujourdhui");
});
