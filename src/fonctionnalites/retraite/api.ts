import { z } from "zod";

import { appeler } from "@/coeur/client";
import { schemaMontantEstime } from "@/coeur/montant";

const schemaEstimation = z
  .object({
    age_retraite: z.number().int(),
    annees_avant_retraite: z.number().int(),
    cotisation_mensuelle_moyenne: schemaMontantEstime,
    taux_rendement_annuel: z.coerce.number(),
    capital_estime_a_la_retraite: schemaMontantEstime,
    revenu_mensuel_estime_a_la_retraite: schemaMontantEstime,
    duree_versement_annees: z.number().int(),
  })
  .transform((x) => ({
    age: x.age_retraite,
    annees: x.annees_avant_retraite,
    parMois: x.cotisation_mensuelle_moyenne,
    /** En pourcentage, arrondi au dixième : 0.06 devient 6. */
    rendement: Math.round(x.taux_rendement_annuel * 1000) / 10,
    capital: x.capital_estime_a_la_retraite,
    revenu: x.revenu_mensuel_estime_a_la_retraite,
    duree: x.duree_versement_annees,
  }));

export const lireEstimation = () => appeler("/epargne/projection-retraite/", { schema: schemaEstimation });

const schemaAttestation = z
  .object({
    id: z.uuid(),
    montant_garanti: schemaMontantEstime,
    statut: z.enum(["valide", "revoquee"]),
    created_at: z.string(),
  })
  .transform((x) => ({
    id: x.id,
    montant: x.montant_garanti,
    valable: x.statut === "valide",
    jour: x.created_at.slice(0, 10),
  }));

export type Attestation = z.infer<typeof schemaAttestation>;

export const lireAttestations = () => appeler("/attestations/", { schema: z.array(schemaAttestation) });

export const creerAttestation = () => appeler("/attestations/", { methode: "POST", schema: schemaAttestation });

export const telechargerAttestation = (id: string) =>
  appeler(`/attestations/${id}/telecharger/`, { schema: z.instanceof(Uint8Array), brut: true });
