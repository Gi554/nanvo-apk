import { z } from "zod";

import { appeler } from "@/coeur/client";
import { ErreurApi } from "@/coeur/erreurs";
import { schemaMontant } from "@/coeur/montant";

const schemaObstacle = z.discriminatedUnion("raison", [
  z.object({ raison: z.enum(["epargne", "reste"]), montant: schemaMontant }),
  z.object({ raison: z.enum(["tontine", "organise"]), tontine: z.number().int(), nom: z.string() }),
  z.object({ raison: z.enum(["paiement", "retrait", "equipe"]) }),
]);

export type Obstacle = z.infer<typeof schemaObstacle>;

/** Ce que le membre doit régler avant. Null si le serveur ne sait pas encore supprimer un compte. */
export async function lireObstacles(): Promise<Obstacle[] | null> {
  try {
    const { obstacles } = await appeler("/profil/suppression/", {
      schema: z.object({ obstacles: z.array(schemaObstacle) }),
    });
    return obstacles;
  } catch (erreur) {
    if (erreur instanceof ErreurApi && erreur.statut === 404) return null;
    throw erreur;
  }
}

export const supprimerCompte = (motDePasse: string) =>
  appeler("/profil/suppression/", { methode: "POST", schema: z.unknown(), corps: { mot_de_passe: motDePasse } });
