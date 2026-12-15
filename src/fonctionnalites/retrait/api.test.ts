import { appeler } from "@/coeur/client";
import { ErreurApi } from "@/coeur/erreurs";
import { lireMontant } from "@/coeur/montant";

import { calculer, demanderRetrait, lireConditions, lireRetraits, RetraitIncertain } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

const retrait = (id: number, montant = "1000.00", statut = "demande", motif_decision = "") => ({
  id, montant, penalite: "50.00", montant_net: "950.00", phone: "+2290197000000", statut, motif_decision,
  created_at: "2026-12-13T10:00:00+01:00",
});

let envois: number;
/** `listes` : ce que le serveur renvoie à chaque lecture, la dernière étant répétée. */
function serveur(listes: unknown[][], demander: () => unknown) {
  envois = 0;
  let lecture = 0;
  jest.mocked(appeler).mockImplementation(async (_, { schema, methode }) => {
    if (methode === "POST") {
      envois++;
      return schema.parse(demander()) as never;
    }
    return schema.parse(listes[Math.min(lecture++, listes.length - 1)]) as never;
  });
}
const echec = (genre: "reseau" | "serveur" | "refus") => () => {
  throw new ErreurApi(genre);
};
async function demander() {
  const issue = demanderRetrait({ montant: lireMontant(1000), objectif: null, code: null }).then(() => "ok", (erreur: unknown) => erreur);
  await jest.advanceTimersByTimeAsync(30_000);
  return issue;
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it("envoie une seule demande", async () => {
  serveur([[retrait(1)]], () => retrait(2));
  expect(await demander()).toBe("ok");
  expect(envois).toBe(1);
});

it.each(["reseau", "serveur"] as const)("réponse perdue (%s) : retrouve la demande sans la renvoyer", async (genre) => {
  serveur([[retrait(1)], [retrait(1)], [retrait(2), retrait(1)]], echec(genre));
  expect(await demander()).toBe("ok");
  expect(envois).toBe(1);
});

it("réponse perdue et rien de nouveau : le dit, sans renvoyer", async () => {
  serveur([[retrait(1)]], echec("reseau"));
  expect(await demander()).toBeInstanceOf(RetraitIncertain);
  expect(envois).toBe(1);
});

it("un refus du serveur remonte tout de suite", async () => {
  serveur([[]], echec("refus"));
  expect(await demander()).toMatchObject({ genre: "refus" });
});

it("n'envoie rien si la liste est illisible avant l'envoi", async () => {
  jest.mocked(appeler).mockRejectedValue(new ErreurApi("reseau"));
  expect(await demander()).toMatchObject({ genre: "reseau" });
  expect(appeler).not.toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ methode: "POST" }));
});

it("reprend la retenue calculée par le serveur", async () => {
  serveur([{ montant: "1000.00", penalite: "50", montant_net: "950.00", taux_penalite: "5.0" }] as never, echec("refus"));
  expect(await calculer({ montant: lireMontant(1000), objectif: null })).toEqual({ montant: 1000, retenue: 50, recu: 950, taux: 5 });
});

it.each([
  ["demande", "demande", null],
  ["a_envoyer", "envoi", null],
  ["en_attente", "envoi", null],
  ["reussi", "recu", null],
  ["echoue", "bloque", null],
  ["refuse", "refuse", "Numéro inactif"],
  ["annule", "annule", null],
])("statut %s : %s", async (statut, etat, motif) => {
  serveur([[retrait(1, "1000.00", statut, "Numéro inactif")]], echec("refus"));
  expect((await lireRetraits())[0]).toMatchObject({ etat, motif, jour: "2026-12-13" });
});

beforeEach(() => jest.mocked(appeler).mockReset());

it("dit au serveur dans quel objectif prendre l'argent", async () => {
  serveur([[]], () => retrait(1));
  const montant = lireMontant(1000);
  await demanderRetrait({ montant, objectif: 4, code: "2580" });
  expect(appeler).toHaveBeenCalledWith("/epargne/retraits/", expect.objectContaining({ corps: { montant, objectif: 4, code: "2580" } }));
  jest.mocked(appeler).mockResolvedValue({} as never);
  await calculer({ montant, objectif: 4 });
  expect(appeler).toHaveBeenLastCalledWith("/epargne/retraits/conditions/?montant=1000&objectif=4", expect.anything());
});

test("lit l'attente après un mot de passe oublié, sans gêner un serveur plus ancien", async () => {
  const conditions = { taux_penalite: "5", age_retraite: 60, minimum: "500.00", solde_retirable: "10000.00", identite: null };
  jest.mocked(appeler).mockImplementation(async (_, { schema }) => schema.parse(conditions) as never);
  expect((await lireConditions(null)).attente).toBeNull();
  jest
    .mocked(appeler)
    .mockImplementation(async (_, { schema }) =>
      schema.parse({ ...conditions, attente_jusqua: "2026-12-17T14:05:33.120000+01:00" }) as never,
    );
  expect((await lireConditions(null)).attente).toBe("2026-12-17T14:05");
});
