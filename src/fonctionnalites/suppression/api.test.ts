import { appeler } from "@/coeur/client";
import { ErreurApi } from "@/coeur/erreurs";

import { lireObstacles } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

const repondre = (obstacles: unknown) =>
  jest.mocked(appeler).mockImplementationOnce(async (_, { schema }) => schema.parse({ obstacles }) as never);

it("lit chaque obstacle", async () => {
  repondre([
    { raison: "epargne", detail: "x", montant: "5000.00" },
    { raison: "tontine", detail: "x", tontine: 4, nom: "Marché" },
    { raison: "retrait", detail: "x" },
  ]);
  expect(await lireObstacles()).toEqual([
    { raison: "epargne", montant: 5000 }, { raison: "tontine", tontine: 4, nom: "Marché" }, { raison: "retrait" },
  ]);
});

it("n'ignore jamais un obstacle inconnu", async () => {
  repondre([{ raison: "nouveau", detail: "x" }]);
  await expect(lireObstacles()).rejects.toThrow();
});

it("ne propose rien si le serveur ne sait pas supprimer un compte", async () => {
  jest.mocked(appeler).mockRejectedValueOnce(new ErreurApi("refus", 404));
  expect(await lireObstacles()).toBeNull();
});
