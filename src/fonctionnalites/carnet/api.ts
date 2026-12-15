import { z } from "zod";

import { appeler } from "@/coeur/client";

const schemaPartage = z
  .object({
    id: z.uuid(),
    montrer_epargne: z.boolean(),
    expire_le: z.string(),
    nb_ouvertures: z.number().int(),
    derniere_ouverture: z.string().nullable(),
    lien: z.url().optional(),
  })
  .transform((x) => ({
    id: x.id,
    avecEpargne: x.montrer_epargne,
    jusquau: x.expire_le.slice(0, 10),
    ouvertures: x.nb_ouvertures,
    /** Donné une seule fois, à la création : le serveur ne le garde pas. */
    lien: x.lien ?? null,
  }));

export type Partage = z.infer<typeof schemaPartage>;

const schemaCarnet = z
  .object({
    identite: z.object({ verifiee: z.boolean() }),
    tontines: z.array(z.unknown()),
    totaux: z.object({
      parts_a_lheure: z.number().int(),
      parts_en_retard: z.number().int(),
      parts_non_payees: z.number().int(),
      cagnottes_recues: z.number().int(),
    }),
    epargne: z.object({ mois_avec_piece: z.number().int(), mois_comptes: z.number().int() }),
    partages: z.array(schemaPartage),
    peut_partager: z.boolean(),
  })
  .transform((x) => ({
    tontines: x.tontines.length,
    aLheure: x.totaux.parts_a_lheure,
    enRetard: x.totaux.parts_en_retard,
    nonPayees: x.totaux.parts_non_payees,
    cagnottes: x.totaux.cagnottes_recues,
    moisEpargne: x.epargne.mois_avec_piece,
    moisComptes: x.epargne.mois_comptes,
    partages: x.partages,
    peutPartager: x.peut_partager,
  }));

export type Carnet = z.infer<typeof schemaCarnet>;

export const DUREES = [1, 7, 30] as const;
export type Duree = (typeof DUREES)[number];

export const lireCarnet = () => appeler("/carnet/", { schema: schemaCarnet });

export const partagerCarnet = ({ duree, avecEpargne }: { duree: Duree; avecEpargne: boolean }) =>
  appeler("/carnet/partages/", {
    methode: "POST",
    corps: { duree_jours: duree, montrer_epargne: avecEpargne },
    schema: schemaPartage,
  });

export const arreterPartage = (id: string) =>
  appeler(`/carnet/partages/${id}/arreter/`, { methode: "POST", schema: schemaPartage });
