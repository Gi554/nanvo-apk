import { z } from "zod";

import { appeler } from "@/coeur/client";
import { aujourdhui } from "@/coeur/date";
import { ErreurApi } from "@/coeur/erreurs";
import { lireMontant, schemaMontant, type Montant } from "@/coeur/montant";
import { PREFIXE_EPARGNE } from "@/fonctionnalites/epargne/api";

export const FREQUENCES = ["quotidienne", "hebdomadaire", "mensuelle"] as const;
export type Frequence = (typeof FREQUENCES)[number];

const tontineBrute = z.object({
  id: z.number().int(),
  nom: z.string(),
  frequence: z.enum(FREQUENCES),
  montant_cotisation: schemaMontant,
  statut: z.enum(["active", "en_pause", "terminee"]),
  nb_membres: z.number().int(),
  est_demarree: z.boolean(),
});

export type EtatTontine = "preparation" | "enCours" | "pause" | "terminee";

function etatTontine(statut: "active" | "en_pause" | "terminee", demarree: boolean): EtatTontine {
  if (statut === "terminee") return "terminee";
  if (statut === "en_pause") return "pause";
  return demarree ? "enCours" : "preparation";
}

const lireResume = (x: z.infer<typeof tontineBrute>) => ({
  id: x.id,
  nom: x.nom,
  frequence: x.frequence,
  part: x.montant_cotisation,
  etat: etatTontine(x.statut, x.est_demarree),
  nombre: x.nb_membres,
  /** Ce que réunit chaque tour si tout le monde paie. */
  cagnotte: lireMontant(x.montant_cotisation * x.nb_membres),
});

const schemaResume = tontineBrute.transform(lireResume);

const schemaMembre = z
  .object({
    id: z.number().int(),
    phone: z.string(),
    full_name: z.string().nullish(),
    role: z.enum(["admin", "membre"]),
    ordre_passage: z.number().int().nullable(),
  })
  .transform((m) => ({
    id: m.id,
    nom: m.full_name?.trim() || null,
    telephone: m.phone,
    organise: m.role === "admin",
    rang: m.ordre_passage,
  }));

const schemaTontine = tontineBrute
  .extend({ membres: z.array(schemaMembre) })
  .transform((x) => ({ ...lireResume(x), membres: x.membres }));

export type ResumeTontine = z.infer<typeof schemaResume>;
export type Tontine = z.infer<typeof schemaTontine>;
export type Membre = z.infer<typeof schemaMembre>;

/** Le serveur range l'épargne personnelle dans une tontine : elle n'a pas sa place ici. */
const estEpargne = ({ nom }: { nom: string }) => nom.startsWith(PREFIXE_EPARGNE);

export const lireTontines = async () =>
  (await appeler("/tontines/", { schema: z.array(schemaResume) })).filter((x) => !estEpargne(x));

export const lireTontine = (id: number) => appeler(`/tontines/${id}/`, { schema: schemaTontine });

export type NouvelleTontine = { nom: string; part: Montant; frequence: Frequence };

export const creerTontine = ({ nom, part, frequence }: NouvelleTontine) =>
  appeler("/tontines/", {
    methode: "POST",
    schema: schemaResume,
    // Le premier tour part au démarrage, choisi plus tard par l'organisateur.
    corps: { nom, montant_cotisation: part, frequence, date_debut: aujourdhui() },
  });

export const quitterTontine = (id: number) =>
  appeler(`/tontines/${id}/quitter/`, { methode: "POST", schema: z.unknown() });

export const fermerTontine = (id: number) => appeler(`/tontines/${id}/`, { methode: "DELETE", schema: z.unknown() });

export async function rejoindreTontine(id: number): Promise<Tontine> {
  const refus = await appeler(`/tontines/${id}/rejoindre/`, { methode: "POST", schema: z.unknown() }).then(
    () => null,
    (erreur: unknown) => erreur,
  );
  // Réponse perdue ou « déjà membre » : si la tontine s'ouvre, le membre y est bien.
  const tontine = await lireTontine(id).catch((erreur: unknown) => {
    throw refus ?? erreur;
  });
  if (estEpargne(tontine)) {
    // Un numéro mal tapé peut tomber sur l'épargne personnelle de quelqu'un : on en ressort aussitôt.
    await quitterTontine(id).catch(() => undefined);
    throw new ErreurApi("refus", 404);
  }
  return tontine;
}
