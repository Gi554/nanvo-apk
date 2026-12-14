import { z } from "zod";

import { appeler } from "@/coeur/client";

const schemaVersion = z.object({ version_minimale: z.number().int(), lien: z.string() });

export type Version = z.infer<typeof schemaVersion>;

export const lireVersion = () => appeler("/application/", { schema: schemaVersion, connecte: false });

/** Sans réponse du serveur, on ne bloque personne. */
export const tropVieille = (installee: number, version: Version | undefined) =>
  !!installee && !!version && installee < version.version_minimale;

/** Seule une adresse sûre est ouverte : sinon, la page de l'appli sur le Play Store. */
export const adresseMiseAJour = (lien: string, paquet: string) =>
  lien.startsWith("https://") ? lien : `https://play.google.com/store/apps/details?id=${paquet}`;
