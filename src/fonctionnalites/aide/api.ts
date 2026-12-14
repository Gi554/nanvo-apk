import { z } from "zod";

import { appeler } from "@/coeur/client";

export const LONGUEUR_MINIMUM = 10;
export const LONGUEUR_MAXIMUM = 2000;

export type MessageAide = { nom: string; telephone: string; email: string; message: string };

/** Le message part à l'équipe, qui répond par e-mail. */
export const ecrireEquipe = ({ nom, telephone, email, message }: MessageAide) =>
  appeler("/contact/", {
    methode: "POST",
    schema: z.unknown(),
    // Le serveur exige un nom : sans lui, l'équipe reconnaît le membre à son numéro.
    corps: { nom: nom.trim().slice(0, 100) || telephone, telephone, email: email.trim(), message: message.trim() },
  });

/** Contrôle léger : le serveur vérifie vraiment. */
export const emailPossible = (email: string) => /^\S+@\S+\.\S+$/.test(email.trim());
