import { lireMontant } from "@/coeur/montant";

import { simuler } from "./simuler";

const base = { parJour: lireMontant(500), depart: lireMontant(0), annees: 24, rendement: 6, duree: 20 };

it("sans rendement, rend exactement ce qui est posé", () => {
  // 500 × 365 × 24 = 4 380 000, rendus sur 240 mois.
  expect(simuler({ ...base, rendement: 0 })).toEqual({ capital: 4380000, revenu: 18200, pose: 4380000 });
});

it("fait grandir l'épargne de départ au taux annuel", () => {
  const un = simuler({ ...base, parJour: lireMontant(0), depart: lireMontant(100500), annees: 1 });
  expect([un.capital, un.pose]).toEqual([106000, 0]); // 106 530, au millier en dessous
});

it("donne plus quand on pose plus, et montre la part des intérêts", () => {
  const peu = simuler(base);
  const plus = simuler({ ...base, parJour: lireMontant(1000) });
  expect(plus.capital).toBeGreaterThan(peu.capital);
  expect(plus.revenu).toBeGreaterThan(peu.revenu);
  expect(peu.capital).toBeGreaterThan(peu.pose);
});
