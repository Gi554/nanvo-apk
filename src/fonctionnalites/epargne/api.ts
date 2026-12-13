import { z } from "zod";

import { appeler } from "@/coeur/client";
import { schemaMontant } from "@/coeur/montant";

/** Le serveur range l'épargne personnelle dans une tontine dont le nom commence ainsi. */
export const PREFIXE_EPARGNE = "[sys:pension]";

// Le solde affiché est l'argent du membre. Les intérêts estimés n'y sont pas :
// ils ne sont pas garantis.
const schemaEpargne = z
  // « solde_total » compte aussi les objectifs. Un serveur plus ancien ne l'envoie pas : tout y est retirable.
  .object({ solde_retirable: schemaMontant, solde_total: schemaMontant.optional() })
  .transform((e) => ({ solde: e.solde_total ?? e.solde_retirable }));

const schemaPiece = z
  .object({
    id: z.number().int(),
    tontine: z.number().int(),
    tontine_nom: z.string(),
    montant: schemaMontant,
    date_echeance: z.iso.date(),
    statut: z.enum(["en_attente", "initiee", "validee", "echouee"]),
    a_transaction: z.boolean(),
    objectif: z.number().int().nullish(),
    objectif_nom: z.string().nullish(),
  })
  .transform((c) => ({
    id: c.id,
    montant: c.montant,
    jour: c.date_echeance,
    numeroTontine: c.tontine,
    tontine: c.tontine_nom.startsWith(PREFIXE_EPARGNE) ? null : c.tontine_nom,
    numeroObjectif: c.objectif ?? null,
    objectif: c.objectif_nom ?? null,
    etat: etatPiece(c.statut, c.a_transaction),
  }));

export type EtatPiece = "posee" | "attente" | "ratee" | "due";
export type Piece = z.infer<typeof schemaPiece>;

function etatPiece(statut: "en_attente" | "initiee" | "validee" | "echouee", aTransaction: boolean): EtatPiece {
  if (statut === "validee") return "posee";
  if (statut === "initiee") return "attente";
  // Après un paiement refusé, le serveur remet la cotisation « en attente » mais garde la transaction.
  if (statut === "echouee" || aTransaction) return "ratee";
  return "due";
}

export const lireEpargne = () => appeler("/epargne/capital/", { schema: schemaEpargne });

/** Une page de l'historique, de la plus récente à la plus ancienne. */
export const lireHistorique = (page: number) =>
  appeler(`/mes-cotisations/?page=${page}&page_size=30`, {
    schema: z
      .object({ next: z.string().nullable(), results: z.array(schemaPiece) })
      .transform((x) => ({ pieces: x.results, suite: x.next === null ? null : page + 1 })),
  });

export const lirePieces = async (nombre = 5) =>
  (await appeler(`/mes-cotisations/?page_size=${nombre}`, { schema: z.object({ results: z.array(schemaPiece) }) })).results;
