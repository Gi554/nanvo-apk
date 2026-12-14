import { appeler } from "@/coeur/client";

import { lireTontine, lireTontines, lireTours, ordreFixe, rejoindreTontine, repondreDemande, retirerMembre, tourAPayer } from "./api";
import { ecrireCode, nettoyerCode } from "./code";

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

it("le code envoie une demande sans faire entrer", async () => {
  serveur({ "/tontines/rejoindre/": { id: 8, tontine: 2, nom: "Marché", statut: "demandee", rejoint_le: "2026-12-14T08:00:00Z" } });
  expect(await rejoindreTontine("K7M2QX")).toEqual({ tontine: 2, nom: "Marché", dedans: false });
});

it("montre le code et les demandes à la personne qui organise", async () => {
  const demandes = [{ id: 4, phone: "+2290197000004", full_name: " ", demandee_le: "2026-12-14T08:00:00Z" }];
  serveur({ "/tontines/2/": brute(2, "Marché", { code_invitation: "K7M2QX", nb_demandes: 1, demandes }) });
  expect(await lireTontine(2)).toMatchObject({
    code: "K7M2QX", aRepondre: 1, demandes: [{ id: 4, nom: null, telephone: "+2290197000004" }],
  });
});

it("dit à la personne qui organise qui empêche le démarrage", async () => {
  serveur({ "/tontines/2/": brute(2, "Marché", { sans_piece_validee: [1] }), "/tontines/3/": brute(3, "Famille") });
  expect((await lireTontine(2)).sansIdentite.map(({ id }) => id)).toEqual([1]);
  expect((await lireTontine(3)).sansIdentite).toEqual([]);
});

it.each([["accepter", true], ["refuser", false]])("sait %s une demande", async (action, accepter) => {
  serveur({ [`/tontines/2/demandes/4/${action}/`]: brute(2, "Marché", { code_invitation: null }) });
  expect(await repondreDemande({ tontine: 2, membre: 4, accepter })).toMatchObject({ code: null, demandes: [] });
});

it("retire un membre et lit la commission", async () => {
  serveur({
    "/tontines/2/membres/4/retirer/": brute(2, "Marché", { taux_commission: "2.50" }),
    "/tontines/2/": brute(2, "Marché"),
  });
  expect(await retirerMembre({ tontine: 2, membre: 4 })).toMatchObject({ commission: 2.5 });
  expect((await lireTontine(2)).commission).toBe(0);
});

it("nettoie un code tapé ou collé", () => {
  expect(nettoyerCode(" k7m 2qx. ")).toBe("K7M2QX");
  expect(nettoyerCode(ecrireCode("K7M2QX"))).toBe("K7M2QX");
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
