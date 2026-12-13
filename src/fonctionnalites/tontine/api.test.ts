import { appeler } from "@/coeur/client";
import { ErreurApi } from "@/coeur/erreurs";

import { lireTontines, rejoindreTontine } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

const brute = (id: number, nom: string, autres = {}) => ({
  id, nom, frequence: "mensuelle", montant_cotisation: "5000.00", statut: "active", nb_membres: 3, est_demarree: false,
  membres: [{ id: 1, phone: "+2290197000000", full_name: " ", role: "admin", ordre_passage: null }], ...autres,
});

const appels: string[] = [];
function serveur(reponses: Record<string, unknown>) {
  appels.length = 0;
  jest.mocked(appeler).mockImplementation(async (chemin, { schema }) => {
    appels.push(chemin);
    const reponse = reponses[chemin];
    if (reponse instanceof Error) throw reponse;
    return schema.parse(reponse) as never;
  });
}

it("liste les tontines sans l'épargne personnelle", async () => {
  serveur({
    "/tontines/": [
      brute(1, "[sys:pension] 1"), brute(2, "Marché"), brute(3, "Famille", { est_demarree: true }),
      brute(4, "Finie", { est_demarree: true, statut: "terminee" }),
    ],
  });
  expect((await lireTontines()).map((x) => [x.nom, x.etat, x.cagnotte])).toEqual([
    ["Marché", "preparation", 15000], ["Famille", "enCours", 15000], ["Finie", "terminee", 15000],
  ]);
});

it("rejoint et ouvre la tontine", async () => {
  serveur({ "/tontines/2/rejoindre/": {}, "/tontines/2/": brute(2, "Marché") });
  expect((await rejoindreTontine(2)).membres[0]).toMatchObject({ nom: null, organise: true });
});

it.each(["reseau", "refus"] as const)("déjà membre malgré une erreur (%s) : ouvre la tontine", async (genre) => {
  serveur({ "/tontines/2/rejoindre/": new ErreurApi(genre), "/tontines/2/": brute(2, "Marché") });
  expect((await rejoindreTontine(2)).nom).toBe("Marché");
});

it("garde la première raison du refus", async () => {
  serveur({
    "/tontines/2/rejoindre/": new ErreurApi("refus", 400, {}, "Adhésions closes."),
    "/tontines/2/": new ErreurApi("refus", 403),
  });
  await expect(rejoindreTontine(2)).rejects.toMatchObject({ detail: "Adhésions closes." });
});

it("ressort aussitôt de l'épargne personnelle de quelqu'un", async () => {
  serveur({ "/tontines/9/rejoindre/": {}, "/tontines/9/": brute(9, "[sys:pension] 5"), "/tontines/9/quitter/": {} });
  await expect(rejoindreTontine(9)).rejects.toMatchObject({ statut: 404 });
  expect(appels).toContain("/tontines/9/quitter/");
});
