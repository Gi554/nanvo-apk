import { appeler } from "@/coeur/client";

import { lireCarnet } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

test("lit le carnet tel que le serveur l'envoie", async () => {
  const reponse = {
    identite: { verifiee: true, nom: "Afi Dossa" },
    tontines: [{ nom: "Les dames" }],
    totaux: { parts_a_lheure: 3, parts_en_retard: 1, parts_non_payees: 0, cagnottes_recues: 1 },
    epargne: { mois_avec_piece: 4, mois_comptes: 12 },
    partages: [
      {
        id: "0b9f8a3e-62c4-4c47-9d07-5d1c0f1b2a11", montrer_epargne: false, cree_le: "2026-12-15T10:00:00+01:00",
        expire_le: "2026-12-22T10:00:00+01:00", nb_ouvertures: 0, derniere_ouverture: null,
      },
    ],
    peut_partager: true,
  };
  jest.mocked(appeler).mockImplementation(async (_chemin, { schema }) => schema.parse(reponse));
  const carnet = await lireCarnet();
  expect(carnet).toMatchObject({ tontines: 1, aLheure: 3, moisEpargne: 4, moisComptes: 12, peutPartager: true });
  expect(carnet.partages[0]).toMatchObject({ jusquau: "2026-12-22", lien: null, ouvertures: 0 });
});
