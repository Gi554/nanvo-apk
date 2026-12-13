import Constants from "expo-constants";
import { z } from "zod";

// Défini dans app.json. L'appli refuse de démarrer sur une adresse non chiffrée.
export const { serveur: SERVEUR } = z
  .object({ serveur: z.string().startsWith("https://") })
  .parse(Constants.expoConfig?.extra);
