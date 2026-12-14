import { z } from "zod";

import { appeler } from "@/coeur/client";
import { schemaJetons, useJetons } from "@/coeur/jetons";

const schemaCodeEnvoye = z.object({
  expires_at: z.iso.datetime({ offset: true }),
});
const schemaSession = z.object({ tokens: schemaJetons });
const schemaProfil = z
  .object({
    id: z.number().int(),
    phone: z.string(),
    full_name: z.string().nullable(),
    reseau_mobile_money: z
      .enum(["mtn", "moov", "celtiis"])
      .nullable()
      .catch(null),
    email: z.string().nullable(),
    profession: z.string().nullable(),
    date_naissance: z.iso.date().nullable(),
    created_at: z.iso.datetime({ offset: true }),
    // Faux : le serveur a mis MTN sans demander. Absent : ancien serveur.
    reseau_confirme: z.boolean().default(true),
  })
  // Un réseau que le membre n'a pas choisi n'est pas montré comme le sien : son argent y serait envoyé.
  .transform(({ reseau_confirme, ...profil }) => ({
    ...profil,
    reseau_mobile_money: reseau_confirme ? profil.reseau_mobile_money : null,
  }));
export type Profil = z.infer<typeof schemaProfil>;

export type Inscription = {
  nom: string;
  telephone: string;
  email: string | null;
  motDePasse: string;
};

export const inscrire = ({ nom, telephone, email, motDePasse }: Inscription) =>
  appeler("/auth/register/", {
    methode: "POST",
    connecte: false,
    schema: schemaCodeEnvoye,
    corps: {
      full_name: nom,
      phone: telephone,
      password: motDePasse,
      ...(email && { email }),
    },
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

/** Le numéro n'en fait pas partie : l'argent du membre y est envoyé, il ne se change pas ici. */
export type Informations = Pick<
  Profil,
  | "full_name"
  | "email"
  | "profession"
  | "date_naissance"
  | "reseau_mobile_money"
>;

/** N'envoie que ce qui a été modifié, avec le mot de passe si l'email en fait partie. */
export const modifierProfil = (changements: Partial<Informations> & { mot_de_passe?: string }) =>
  appeler("/profil/", {
    methode: "PATCH",
    schema: schemaProfil,
    corps: changements,
  });

export const changerMotDePasse = ({
  actuel,
  nouveau,
}: {
  actuel: string;
  nouveau: string;
}) =>
  appeler("/auth/password/change/", {
    methode: "POST",
    schema: z.unknown(),
    corps: { current_password: actuel, new_password: nouveau },
  });

export const deconnecterPartout = () =>
  appeler("/auth/logout/all/", { methode: "POST", schema: z.unknown() });

/** Le serveur répond la même chose que le compte existe ou non. */
export const demanderNouveauMotDePasse = (telephone: string) =>
  appeler("/auth/password/reset/", {
    methode: "POST",
    connecte: false,
    schema: z.unknown(),
    corps: { identifier: telephone },
  });

type NouveauMotDePasse = {
  telephone: string;
  code: string;
  motDePasse: string;
};

export const choisirMotDePasse = ({
  telephone,
  code,
  motDePasse,
}: NouveauMotDePasse) =>
  appeler("/auth/password/reset/confirm/", {
    methode: "POST",
    connecte: false,
    schema: z.unknown(),
    corps: { phone: telephone, code, new_password: motDePasse },
  });
