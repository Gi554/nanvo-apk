import { z } from "zod";

import { appeler } from "@/coeur/client";
import { ErreurApi } from "@/coeur/erreurs";
import { schemaMontant, type Montant } from "@/coeur/montant";
import { lirePieces } from "@/fonctionnalites/epargne/api";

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
    montant: schemaMontant,
    statut: z.enum(["en_attente", "initiee", "validee", "echouee"]),
    transaction: z
      .object({ statut: z.enum(["pending", "approved", "transferred", "declined", "refunded"]) })
      .nullable(),
  })
  .transform(({ id, montant, statut, transaction }) => ({ id, montant, etat: etatPaiement(statut, transaction?.statut) }));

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

type Demande = { montant: Montant; reseau: Reseau };

/**
 * Envoie une seule demande de paiement et renvoie le numéro de la cotisation.
 *
 * Le serveur crée un paiement à chaque envoi. Si la réponse se perd, on ne
 * renvoie donc rien : on cherche dans les cotisations celle qui n'existait pas
 * avant l'envoi.
 */
export async function poserPiece({ montant, reseau }: Demande): Promise<number> {
  // Si cette lecture échoue, rien n'est parti : l'erreur remonte telle quelle.
  const connues = new Set((await lirePieces(20)).map((piece) => piece.id));

  try {
    const { id } = await appeler("/epargne/cotiser/", {
      methode: "POST",
      corps: { montant, reseau },
      schema: schemaSuivi,
      delai: DELAI_PAIEMENT,
    });
    return id;
  } catch (erreur) {
    const perdue =
      erreur instanceof ErreurApi && ["reseau", "serveur", "inattendu"].includes(erreur.genre);
    if (!perdue) throw erreur;
  }

  for (let essai = 0; essai < RECHERCHES; essai++) {
    await patienter(ATTENTE_RECHERCHE);
    const pieces = await lirePieces(20).catch(() => []);
    const trouvee = pieces.find((p) => !connues.has(p.id) && p.tontine === null && p.montant === montant);
    if (trouvee) return trouvee.id;
  }
  throw new PaiementIncertain();
}
