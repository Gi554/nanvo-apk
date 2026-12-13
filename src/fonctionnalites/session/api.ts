import { z } from "zod";

import { appeler } from "@/coeur/client";
import { schemaJetons, useJetons } from "@/coeur/jetons";

const schemaCodeEnvoye = z.object({ expires_at: z.iso.datetime({ offset: true }) });
const schemaSession = z.object({ tokens: schemaJetons });
const schemaProfil = z.object({
  id: z.number().int(),
  phone: z.string(),
  full_name: z.string().nullable(),
  reseau_mobile_money: z.enum(["mtn", "moov", "celtiis"]).nullable().catch(null),
});

export type Inscription = { nom: string; telephone: string; email: string | null; motDePasse: string };

export const inscrire = ({ nom, telephone, email, motDePasse }: Inscription) =>
  appeler("/auth/register/", {
    methode: "POST",
    connecte: false,
    schema: schemaCodeEnvoye,
    corps: { full_name: nom, phone: telephone, password: motDePasse, ...(email && { email }) },
  });

export const verifierCode = (telephone: string, code: string) =>
  appeler("/auth/otp/verify/", {
    methode: "POST",
    connecte: false,
    schema: schemaSession,
    corps: { phone: telephone, code },
  });

export const renvoyerCode = (telephone: string) =>
  appeler("/auth/otp/resend/", {
    methode: "POST",
    connecte: false,
    schema: schemaCodeEnvoye,
    corps: { phone: telephone },
  });

export const connecter = (telephone: string, motDePasse: string) =>
  appeler("/auth/login/", {
    methode: "POST",
    connecte: false,
    schema: schemaSession,
    corps: { identifier: telephone, password: motDePasse },
  });

export const deconnecter = () =>
  appeler("/auth/logout/", {
    methode: "POST",
    schema: z.unknown(),
    corps: () => ({ refresh: useJetons.getState().jetons?.refresh }),
  });

export const lireProfil = () => appeler("/profil/", { schema: schemaProfil });
