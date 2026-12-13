import { z } from "zod";

import { appeler } from "@/coeur/client";

export const TYPES = ["cni", "passeport", "permis_conduire", "autre"] as const;
export type TypePiece = (typeof TYPES)[number];

const STATUTS = { en_attente: "attente", valide: "validee", rejete: "rejetee" } as const;

const schemaDocument = z
  .object({
    id: z.number().int(),
    type_document: z.enum(TYPES).catch("autre"),
    statut: z.enum(["en_attente", "valide", "rejete"]),
    commentaire_admin: z.string().nullable(),
    created_at: z.iso.datetime({ offset: true }),
  })
  .transform((d) => ({
    id: d.id,
    type: d.type_document,
    etat: STATUTS[d.statut],
    raison: d.commentaire_admin?.trim() || null,
    jour: d.created_at.slice(0, 10),
  }));
export type Document = z.infer<typeof schemaDocument>;
export type EtatIdentite = "absente" | Document["etat"];

/** Une pièce validée suffit. Sinon, une pièce en attente passe avant une pièce refusée. */
function resumer(documents: Document[]): EtatIdentite {
  return (["validee", "attente", "rejetee"] as const).find((etat) => documents.some((d) => d.etat === etat)) ?? "absente";
}

export async function lireDocuments() {
  const documents = await appeler("/kyc/documents/", { schema: z.array(schemaDocument) });
  // Du plus récent au plus ancien : la raison affichée est celle du dernier refus.
  documents.sort((a, b) => b.id - a.id);
  return { documents, etat: resumer(documents) };
}

/** Assez long pour envoyer une photo sur un réseau lent. */
const DELAI_ENVOI = 90_000;

export function envoyerDocument(type: TypePiece, fichier: Blob) {
  const formulaire = new FormData();
  formulaire.append("type_document", type);
  formulaire.append("fichier", fichier);
  return appeler("/kyc/documents/", {
    methode: "POST",
    schema: schemaDocument,
    corps: formulaire,
    delai: DELAI_ENVOI,
  });
}
