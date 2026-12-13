import { appeler } from "@/coeur/client";
import { ErreurApi } from "@/coeur/erreurs";

import { lireTontine, lireTontines, lireTours, ordreFixe, rejoindreTontine, tourAPayer } from "./api";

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

describe("ordre", () => {
  const membre = (id: number, ordre_passage: number | null) => ({
    id, phone: "+2290197000000", full_name: "A", role: "membre", ordre_passage,
  });
  it.each([
    ["chacun a son tour", [membre(1, 2), membre(2, 1)], true],
    ["un membre vient d'arriver", [membre(1, 1), membre(2, null)], false],
    ["un membre est parti", [membre(1, 1), membre(2, 3)], false],
  ])("%s", async (_, membres, attendu) => {
    serveur({ "/tontines/2/": brute(2, "Marché", { membres }) });
    expect(ordreFixe(await lireTontine(2))).toBe(attendu);
  });
});

describe("tour à payer le 13 novembre", () => {
  const tour = (numero: number, ma_cotisation: string | null, statut = "en_collecte") => ({
    id: numero, numero, date_echeance: `2026-1${numero}-01`, statut, ma_cotisation, est_en_cours: numero === 1,
    beneficiaire: { id: numero, full_name: "A", phone: "+2290197000000" },
    nb_cotisations_attendues: 3, nb_cotisations_validees: 1, versement: null,
  });
  it.each([
    ["commence par le plus ancien en retard", [tour(0, null), tour(1, null), tour(2, null)], 0],
    ["reprend un paiement refusé", [tour(0, "validee"), tour(1, "echouee")], 1],
    ["ne fait pas payer un tour à venir", [tour(0, "validee"), tour(1, "validee"), tour(2, null)], null],
    ["ne fait pas payer un tour déjà versé", [tour(0, null, "verse"), tour(1, "validee")], null],
  ])("%s", async (_, tours, attendu) => {
    serveur({ "/tontines/2/tours/": tours });
    expect(tourAPayer(await lireTours(2), "2026-11-13")?.numero ?? null).toBe(attendu);
  });
});
