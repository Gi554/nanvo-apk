import { nouvelleCle, suivreEnvoi } from "./cleEnvoi";

it("fabrique des UUID v4 tous différents", () => {
  const cles = Array.from({ length: 500 }, nouvelleCle);
  for (const cle of cles) expect(cle).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  expect(new Set(cles).size).toBe(500);
});

it("garde la clé tant que la même demande n'est pas arrivée", () => {
  const envoi = suivreEnvoi();
  const premiere = envoi.cle({ montant: 500 });
  expect(envoi.cle({ montant: 500 })).toBe(premiere);
  expect(envoi.cle({ montant: 1000 })).not.toBe(premiere);
  const derniere = envoi.cle({ montant: 500 });
  envoi.fini();
  expect(envoi.cle({ montant: 500 })).not.toBe(derniere);
});
