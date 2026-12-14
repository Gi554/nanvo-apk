import { z } from "zod";

import { appeler } from "@/coeur/client";
import { ErreurApi } from "@/coeur/erreurs";
import { schemaMontant, type Montant } from "@/coeur/montant";
import { lirePieces, PREFIXE_EPARGNE, type Piece } from "@/fonctionnalites/epargne/api";

import { lireRaison } from "./raison";

export const RESEAUX = ["mtn", "moov", "celtiis"] as const;
export type Reseau = (typeof RESEAUX)[number];

export const MONTANT_MINIMUM = 100;

/** Le serveur attend FeexPay jusqu'à 20 secondes : on patiente plus longtemps que lui. */
const DELAI_PAIEMENT = 45_000;
const ATTENTE_RECHERCHE = 5_000;
const RECHERCHES = 5;

const schemaSuivi = z
  .object({
    id: z.number().int(),
    tontine: z.number().int(),
    tontine_nom: z.string(),
    montant: schemaMontant,
    objectif: z.number().int().nullish(),
    objectif_nom: z.string().nullish(),
    payee_le: z.string().nullish(),
    statut: z.enum(["en_attente", "initiee", "validee", "echouee"]),
    transaction: z
      .object({
        statut: z.enum(["pending", "approved", "transferred", "declined", "refunded"]),
        raison_echec: z.string().nullish(),
        reseau: z.enum(RESEAUX).nullish().catch(null),
        reference_externe: z.string().nullish(),
      })
      .nullable(),
  })
  .transform((c) => ({
    id: c.id,
    montant: c.montant,
    /** Numéro de la tontine, ou null pour l'épargne personnelle. */
    tontine: c.tontine_nom.startsWith(PREFIXE_EPARGNE) ? null : c.tontine,
    objectif: c.objectif ?? null,
    etat: etatPaiement(c.statut, c.transaction?.statut),
    raison: lireRaison(c.transaction?.raison_echec),
    /** Nom de la tontine ou de l'objectif, ou null pour l'épargne libre. */
    pour: c.tontine_nom.startsWith(PREFIXE_EPARGNE) ? (c.objectif_nom ?? null) : c.tontine_nom,
    payeLe: c.payee_le ?? null,
    reseau: c.transaction?.reseau ?? null,
    reference: c.transaction?.reference_externe || null,
  }));

export type Suivi = z.infer<typeof schemaSuivi>;

export type EtatPaiement = "attente" | "reussi" | "echoue";

/** « Réussi » demande la validation du serveur. Dans le doute, le paiement reste « en attente ». */
function etatPaiement(cotisation: string, transaction: string | undefined): EtatPaiement {
  if (cotisation === "validee") return "reussi";
  if (cotisation === "echouee" || transaction === "declined" || transaction === "refunded") return "echoue";
  return "attente";
}

export const lireSuivi = (id: number) => appeler(`/cotisations/${id}/statut/`, { schema: schemaSuivi });

/** La demande est peut-être partie, mais le serveur n'en a pas gardé la trace. */
export class PaiementIncertain extends Error {
  override name = "PaiementIncertain";
}

const patienter = (duree: number) => new Promise((suite) => setTimeout(suite, duree));

type Envoi = {
  chemin: string;
  corps: Record<string, unknown>;
  cle?: string;
  /** Nombre de cotisations à relire pour retrouver un paiement dont la réponse s'est perdue. */
  lues: number;
  /** Cotisations d'avant l'envoi, qui ne peuvent pas être celle qu'on cherche. */
  ancienne: (piece: Piece) => boolean;
  /** Cotisations qui peuvent venir de cet envoi. */
  possible: (piece: Piece) => boolean;
};

/**
 * Envoie une seule demande de paiement et renvoie le numéro de la cotisation.
 *
 * Si la réponse se perd, on ne renvoie rien : on cherche dans les cotisations
 * celle qui a changé depuis l'envoi.
 */
async function envoyer({ chemin, corps, cle, lues, ancienne, possible }: Envoi): Promise<number> {
  // Si cette lecture échoue, rien n'est parti : l'erreur remonte telle quelle.
  const connues = new Set((await lirePieces(lues)).filter(ancienne).map((piece) => piece.id));

  try {
    return (await appeler(chemin, { methode: "POST", corps, cle, schema: schemaSuivi, delai: DELAI_PAIEMENT })).id;
  } catch (erreur) {
    const perdue =
      erreur instanceof ErreurApi && ["reseau", "serveur", "inattendu"].includes(erreur.genre);
    if (!perdue) throw erreur;
  }

  for (let essai = 0; essai < RECHERCHES; essai++) {
    await patienter(ATTENTE_RECHERCHE);
    const pieces = await lirePieces(lues).catch(() => []);
    const trouvee = pieces.find((piece) => !connues.has(piece.id) && possible(piece));
    if (trouvee) return trouvee.id;
  }
  throw new PaiementIncertain();
}

/** Le serveur crée une cotisation par clé d'envoi : celle qu'on cherche n'existait pas avant. */
type NouvellePiece = { montant: Montant; reseau: Reseau; objectif?: number | null };

export const poserPiece = ({ montant, reseau, objectif = null }: NouvellePiece, cle?: string) =>
  envoyer({
    chemin: "/epargne/cotiser/",
    corps: { montant, reseau, ...(objectif !== null && { objectif }) },
    cle,
    lues: 20,
    ancienne: () => true,
    possible: (piece) => piece.tontine === null && piece.montant === montant && piece.numeroObjectif === objectif,
  });

const payeeOuEnCours = ({ etat }: Piece) => etat === "posee" || etat === "attente";

/** La part d'un tour existe parfois déjà, « à payer » : on cherche celle qui vient d'être payée. */
export const payerPart = ({ tontine, reseau }: { tontine: number; reseau: Reseau }) =>
  envoyer({
    chemin: `/tontines/${tontine}/cotiser/`,
    corps: { reseau },
    lues: 100,
    ancienne: payeeOuEnCours,
    possible: (piece) => piece.numeroTontine === tontine && payeeOuEnCours(piece),
  });

/** Numéro du paiement en attente pour cette tontine, s'il y en a un. */
export const lirePaiementEnAttente = async (tontine: number) =>
  (await lirePieces(100)).find((piece) => piece.numeroTontine === tontine && piece.etat === "attente")?.id ?? null;
