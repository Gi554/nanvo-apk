import { z } from "zod";
import { create } from "zustand";

import * as coffre from "./coffre";

const CLE = "nanvo.jetons";

export const schemaJetons = z.object({ access: z.string().min(1), refresh: z.string().min(1) });
export type Jetons = z.infer<typeof schemaJetons>;

type Etat = {
  etat: "chargement" | "anonyme" | "connecte";
  jetons: Jetons | null;
  /** Vrai si le serveur a mis fin à la session, pour l'expliquer à l'écran de connexion. */
  expiree: boolean;
};

export const useJetons = create<Etat>(() => ({ etat: "chargement", jetons: null, expiree: false }));

export async function restaurerJetons(): Promise<void> {
  let jetons: Jetons | null = null;
  try {
    const brut = await coffre.lire(CLE);
    if (brut) jetons = schemaJetons.parse(JSON.parse(brut));
  } catch {
    // Coffre illisible (téléphone restauré, données abîmées) : on repart d'une connexion propre.
    await coffre.effacer(CLE).catch(() => undefined);
  }
  useJetons.setState({ jetons, etat: jetons ? "connecte" : "anonyme", expiree: false });
}

export async function garderJetons(jetons: Jetons): Promise<void> {
  // En mémoire d'abord : si l'écriture échoue, le membre reste connecté jusqu'à la fermeture.
  useJetons.setState({ jetons, etat: "connecte", expiree: false });
  await coffre.ecrire(CLE, JSON.stringify(jetons)).catch(() => undefined);
}

export async function oublierJetons({ expiree = false } = {}): Promise<void> {
  useJetons.setState({ jetons: null, etat: "anonyme", expiree });
  await coffre.effacer(CLE).catch(() => undefined);
}
