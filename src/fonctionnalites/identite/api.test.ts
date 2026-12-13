import { appeler } from "@/coeur/client";

import { envoyerDocument, lireDocuments } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

const document = (id: number, statut: string, commentaire_admin = "") => ({
  id, type_document: "cni", nom_fichier_original: "x.jpg", content_type: "image/jpeg", taille_octets: 10,
  statut, commentaire_admin, created_at: "2026-12-13T10:00:00+01:00", updated_at: "2026-12-13T10:00:00+01:00",
});
const repondre = (corps: unknown) =>
  jest.mocked(appeler).mockImplementation(async (_, { schema }) => schema.parse(corps) as never);

it.each([
  [[], "absente"],
  [["rejete"], "rejetee"],
  [["rejete", "en_attente"], "attente"],
  [["valide", "rejete", "en_attente"], "validee"],
])("avec %j, l'identité est %s", async (statuts, etat) => {
  repondre(statuts.map((statut, i) => document(i + 1, statut)));
  expect((await lireDocuments()).etat).toBe(etat);
});

it("met le document le plus récent en premier, avec la raison du refus", async () => {
  repondre([document(1, "rejete", "Photo floue"), document(4, "rejete", " Carte expirée ")]);
  const { documents } = await lireDocuments();
  expect(documents.map((d) => d.raison)).toEqual(["Carte expirée", "Photo floue"]);
});

it("envoie la photo dans un formulaire, avec le temps d'un réseau lent", async () => {
  repondre(document(5, "en_attente"));
  const photo = new Blob(["x"], { type: "image/jpeg" });
  expect((await envoyerDocument("passeport", photo)).etat).toBe("attente");
  const [chemin, options] = jest.mocked(appeler).mock.lastCall ?? [];
  expect(chemin).toBe("/kyc/documents/");
  expect(options?.corps).toBeInstanceOf(FormData);
  expect(options?.delai).toBeGreaterThanOrEqual(60_000);
});
