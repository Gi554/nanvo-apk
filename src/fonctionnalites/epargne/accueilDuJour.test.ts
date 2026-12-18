import { decalerJour } from "@/coeur/date";

import { hoteDuJour, phraseDuJour } from "./accueilDuJour";

const MOIS = Array.from({ length: 31 }, (_, i) => decalerJour("2026-12-01", i));

it("a une phrase différente pour chaque jour du mois", () => {
  const phrases = MOIS.map((jour) => phraseDuJour(jour));
  expect(phrases.every((phrase) => phrase?.length > 0)).toBe(true);
  expect(new Set(phrases).size).toBe(31);
});

it("garde des phrases assez courtes pour deux lignes", () => {
  for (const jour of MOIS) expect(phraseDuJour(jour).length).toBeLessThanOrEqual(56);
});

it("fait accueillir le membre par la personne du jour", () => {
  expect(hoteDuJour("2026-12-18")).toBe("dossou-sourire");
  expect(hoteDuJour("2026-12-20")).toBe("mama-adjo-sourire");
  expect(hoteDuJour("2026-12-22")).toBe("koffi-sourire");
});
