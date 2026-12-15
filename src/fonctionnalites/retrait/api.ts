import { z } from "zod";

import { appeler } from "@/coeur/client";
import { ErreurApi } from "@/coeur/erreurs";
import { schemaMontant, type Montant } from "@/coeur/montant";

const MANQUES = { identite_absente: "absente", identite_rejetee: "rejetee", identite_attente: "attente" } as const;

const schemaConditions = z
  .object({
    taux_penalite: z.coerce.number().min(0).max(100),
    age_retraite: z.number().int(),
    minimum: schemaMontant,
    solde_retirable: schemaMontant,
    // Absent tant que le serveur ne demande pas la pièce d'identité pour retirer.
    identite: z.enum(["identite_absente", "identite_rejetee", "identite_attente"]).nullish(),
    // Après un mot de passe oublié ou un changement de numéro. Absent sur un serveur plus ancien.
    attente_jusqua: z.iso.datetime({ offset: true }).nullish(),
  })
  .transform((x) => ({
    taux: x.taux_penalite,
    ageRetraite: x.age_retraite,
    minimum: x.minimum,
    solde: x.solde_retirable,
    manque: x.identite ? MANQUES[x.identite] : null,
    /** Heure du serveur, telle quelle : « 2026-12-17T14:05 ». */
    attente: x.attente_jusqua ? x.attente_jusqua.slice(0, 16) : null,
  }));

const schemaCalcul = z
  .object({ montant: schemaMontant, penalite: schemaMontant, montant_net: schemaMontant, taux_penalite: z.coerce.number() })
  .transform((x) => ({ montant: x.montant, retenue: x.penalite, recu: x.montant_net, taux: x.taux_penalite }));

export type Calcul = z.infer<typeof schemaCalcul>;

const ETATS = {
  demande: "demande",
  a_envoyer: "envoi",
  en_attente: "envoi",
  reussi: "recu",
  echoue: "bloque",
  refuse: "refuse",
  annule: "annule",
} as const;

const schemaRetrait = z
  .object({
    id: z.number().int(),
    objectif: z.number().int().nullish(),
    objectif_nom: z.string().nullish(),
    montant: schemaMontant,
    penalite: schemaMontant,
    montant_net: schemaMontant,
    phone: z.string(),
    statut: z.enum(["demande", "a_envoyer", "en_attente", "reussi", "echoue", "refuse", "annule"]),
    motif_decision: z.string(),
    created_at: z.string(),
  })
  .transform((x) => ({
    id: x.id,
    numeroObjectif: x.objectif ?? null,
    objectif: x.objectif_nom ?? null,
    montant: x.montant,
    retenue: x.penalite,
    recu: x.montant_net,
    telephone: x.phone,
    etat: ETATS[x.statut],
    motif: x.statut === "refuse" ? x.motif_decision.trim() || null : null,
    jour: x.created_at.slice(0, 10),
  }));

export type Retrait = z.infer<typeof schemaRetrait>;

/** Ce qui sort, et d'où : un objectif, ou l'épargne libre si c'est null. */
export type Demande = { montant: Montant; objectif: number | null };

/** Le code de retrait est null tant que le serveur ne le demande pas. */
export type DemandeSignee = Demande & { code: string | null };

export const lireConditions = (objectif: number | null) =>
  appeler(`/epargne/retraits/conditions/${objectif === null ? "" : `?objectif=${objectif}`}`, { schema: schemaConditions });

/** Retenue et montant reçu, calculés par le serveur : l'appli ne refait jamais ce calcul. */
export const calculer = ({ montant, objectif }: Demande) =>
  appeler(`/epargne/retraits/conditions/?montant=${montant}${objectif === null ? "" : `&objectif=${objectif}`}`, {
    schema: schemaCalcul,
  });

export const lireRetraits = () => appeler("/epargne/retraits/", { schema: z.array(schemaRetrait) });

/** La demande est peut-être enregistrée, mais on ne la retrouve pas. */
export class RetraitIncertain extends Error {
  override name = "RetraitIncertain";
}

const ATTENTE_RECHERCHE = 3_000;
const RECHERCHES = 4;
const patienter = (duree: number) => new Promise((suite) => setTimeout(suite, duree));

/**
 * Envoie une seule demande de retrait.
 *
 * Le serveur en crée une par clé d'envoi. Si la réponse se perd, on cherche
 * celle qui n'existait pas avant, sans jamais la renvoyer.
 */
export async function demanderRetrait({ montant, objectif, code }: DemandeSignee, cle?: string): Promise<void> {
  // Si cette lecture échoue, rien n'est parti : l'erreur remonte telle quelle.
  const connus = new Set((await lireRetraits()).map((retrait) => retrait.id));

  try {
    await appeler("/epargne/retraits/", {
      methode: "POST",
      corps: { montant, ...(objectif !== null && { objectif }), ...(code !== null && { code }) },
      schema: schemaRetrait,
      cle,
    });
    return;
  } catch (erreur) {
    const perdue = erreur instanceof ErreurApi && ["reseau", "serveur", "inattendu"].includes(erreur.genre);
    if (!perdue) throw erreur;
  }

  for (let essai = 0; essai < RECHERCHES; essai++) {
    await patienter(ATTENTE_RECHERCHE);
    const retraits = await lireRetraits().catch(() => []);
    const celuiCi = (retrait: Retrait) => retrait.montant === montant && retrait.numeroObjectif === objectif;
    if (retraits.some((retrait) => !connus.has(retrait.id) && celuiCi(retrait))) return;
  }
  throw new RetraitIncertain();
}

export const annulerRetrait = (id: number) =>
  appeler(`/epargne/retraits/${id}/annuler/`, { methode: "POST", schema: schemaRetrait });
