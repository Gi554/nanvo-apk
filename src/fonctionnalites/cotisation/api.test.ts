import { appeler } from "@/coeur/client";
import { ErreurApi } from "@/coeur/erreurs";
import { lireMontant } from "@/coeur/montant";

import { lireSuivi, PaiementIncertain, payerPart, poserPiece } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

const ligne = (id: number, montant = "500.00", nom = "[sys:pension] 1") => ({
  id, tontine: nom.startsWith("[sys") ? 1 : 7, tontine_nom: nom, montant, date_echeance: "2026-12-13", statut: "initiee", a_transaction: true,
});
const reponse = (id: number, statut = "initiee", transaction: string | null = "pending") => ({
  id, tontine: 1, tontine_nom: "[sys:pension] 1", montant: "500.00", statut, transaction: transaction && { statut: transaction },
});

let envois: number;
/** `listes` : ce que le serveur renvoie à chaque lecture des cotisations, la dernière étant répétée. */
function serveur(listes: unknown[][], payer: () => unknown) {
  envois = 0;
  let lecture = 0;
  jest.mocked(appeler).mockImplementation(async (chemin, { schema }) => {
    if (chemin.endsWith("/cotiser/")) {
      envois++;
      return schema.parse(payer()) as never;
    }
    return schema.parse({ results: listes[Math.min(lecture++, listes.length - 1)] }) as never;
  });
}
const echec = (genre: "reseau" | "serveur" | "refus") => () => {
  throw new ErreurApi(genre);
};

async function poser(objectif: number | null = null) {
  const issue = poserPiece({ montant: lireMontant(500), reseau: "mtn", objectif }).then(
    (id) => ({ id }),
    (erreur: unknown) => ({ erreur }),
  );
  await jest.advanceTimersByTimeAsync(60_000);
  return issue;
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it("renvoie la cotisation créée", async () => {
  serveur([[ligne(1)]], () => reponse(2));
  expect(await poser()).toEqual({ id: 2 });
  expect(envois).toBe(1);
});

it.each(["reseau", "serveur"] as const)("réponse perdue (%s) : retrouve le paiement sans le renvoyer", async (genre) => {
  serveur([[ligne(1)], [ligne(1)], [ligne(2), ligne(1)]], echec(genre));
  expect(await poser()).toEqual({ id: 2 });
  expect(envois).toBe(1);
});

it("réponse perdue : ne confond pas avec une pièce du même montant posée ailleurs", async () => {
  serveur([[], [ligne(2)], [{ ...ligne(3), objectif: 4, objectif_nom: "École" }, ligne(2)]], echec("reseau"));
  expect(await poser(4)).toEqual({ id: 3 });
});

it("réponse perdue et aucune trace : le dit, sans jamais renvoyer", async () => {
  serveur([[ligne(1)]], echec("reseau"));
  expect(await poser()).toEqual({ erreur: expect.any(PaiementIncertain) });
  expect(envois).toBe(1);
});

it("ne confond pas avec une tontine ou un autre montant", async () => {
  serveur([[], [ligne(3, "500.00", "Marché"), ligne(4, "200.00")]], echec("reseau"));
  expect(await poser()).toEqual({ erreur: expect.any(PaiementIncertain) });
});

it("un refus du serveur remonte tout de suite", async () => {
  serveur([[]], echec("refus"));
  expect(await poser()).toEqual({ erreur: expect.objectContaining({ genre: "refus" }) });
});

it("n'envoie rien si les cotisations sont illisibles avant l'envoi", async () => {
  jest.mocked(appeler).mockRejectedValue(new ErreurApi("reseau"));
  expect(await poser()).toEqual({ erreur: expect.objectContaining({ genre: "reseau" }) });
  expect(appeler).not.toHaveBeenCalledWith("/epargne/cotiser/", expect.anything());
});

describe("part d'une tontine", () => {
  const part = (id: number, statut: string, a_transaction = true) => ({ ...ligne(id, "5000.00", "Marché"), statut, a_transaction });
  async function payer() {
    const issue = payerPart({ tontine: 7, reseau: "moov" }).then((id) => ({ id }), (erreur: unknown) => ({ erreur }));
    await jest.advanceTimersByTimeAsync(60_000);
    return issue;
  }

  it("réponse perdue : retrouve la part qui était à payer, sans renvoyer", async () => {
    serveur([[part(3, "en_attente", false), part(2, "validee")], [part(3, "initiee"), part(2, "validee")]], echec("reseau"));
    expect(await payer()).toEqual({ id: 3 });
    expect(envois).toBe(1);
  });

  it("réponse perdue et rien de payé : le dit, sans renvoyer", async () => {
    serveur([[part(3, "en_attente", false), part(2, "validee"), ligne(9)]], echec("serveur"));
    expect(await payer()).toEqual({ erreur: expect.any(PaiementIncertain) });
    expect(envois).toBe(1);
  });

  it("le suivi sait qu'il s'agit d'une tontine", async () => {
    jest.mocked(appeler).mockImplementation(
      async (_, { schema }) => schema.parse({ ...reponse(9), tontine: 7, tontine_nom: "Marché" }) as never,
    );
    expect((await lireSuivi(9)).tontine).toBe(7);
  });
});

it.each([
  ["initiee", "pending", "attente"],
  ["initiee", "approved", "attente"], // pas encore validée par le serveur
  ["validee", "approved", "reussi"],
  ["en_attente", "declined", "echoue"],
  ["en_attente", null, "attente"],
])("cotisation %s, transaction %s : %s", async (statut, transaction, etat) => {
  jest.mocked(appeler).mockImplementation(async (_, { schema }) => schema.parse(reponse(9, statut, transaction)) as never);
  expect((await lireSuivi(9)).etat).toBe(etat);
});

beforeEach(() => jest.mocked(appeler).mockReset());
