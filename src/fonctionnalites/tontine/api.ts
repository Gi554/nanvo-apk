import { z } from "zod";

import { appeler } from "@/coeur/client";
import { aujourdhui } from "@/coeur/date";
import { lireMontant, schemaMontant, type Montant } from "@/coeur/montant";
import { PREFIXE_EPARGNE } from "@/fonctionnalites/epargne/api";

export const FREQUENCES = ["quotidienne", "hebdomadaire", "mensuelle"] as const;
export type Frequence = (typeof FREQUENCES)[number];

const tontineBrute = z.object({
  id: z.number().int(),
  nom: z.string(),
  frequence: z.enum(FREQUENCES),
  montant_cotisation: schemaMontant,
  statut: z.enum(["active", "en_pause", "terminee"]),
  nb_membres: z.number().int(),
  nb_demandes: z.number().int().default(0),
  est_demarree: z.boolean(),
});

export type EtatTontine = "preparation" | "enCours" | "pause" | "terminee";

function etatTontine(statut: "active" | "en_pause" | "terminee", demarree: boolean): EtatTontine {
  if (statut === "terminee") return "terminee";
  if (statut === "en_pause") return "pause";
  return demarree ? "enCours" : "preparation";
}

const lireResume = (x: z.infer<typeof tontineBrute>) => ({
  id: x.id,
  nom: x.nom,
  frequence: x.frequence,
  part: x.montant_cotisation,
  etat: etatTontine(x.statut, x.est_demarree),
  nombre: x.nb_membres,
  /** Personnes qui attendent ma réponse. Toujours 0 si je n'organise pas. */
  aRepondre: x.nb_demandes,
  /** Ce que réunit chaque tour si tout le monde paie. */
  cagnotte: lireMontant(x.montant_cotisation * x.nb_membres),
});

const schemaResume = tontineBrute.transform(lireResume);

const schemaMembre = z
  .object({
    id: z.number().int(),
    phone: z.string(),
    full_name: z.string().nullish(),
    role: z.enum(["admin", "membre"]),
    ordre_passage: z.number().int().nullable(),
  })
  .transform((m) => ({
    id: m.id,
    nom: m.full_name?.trim() || null,
    telephone: m.phone,
    organise: m.role === "admin",
    rang: m.ordre_passage,
  }));

const schemaPersonne = z
  .object({ id: z.number().int(), phone: z.string(), full_name: z.string().nullish() })
  .transform((p) => ({ id: p.id, nom: p.full_name?.trim() || null, telephone: p.phone }));

const schemaTontine = tontineBrute
  .extend({
    membres: z.array(schemaMembre),
    // Donnés seulement à la personne qui organise, avant le démarrage.
    code_invitation: z.string().nullish(),
    demandes: z.array(schemaPersonne).default([]),
    taux_commission: z.coerce.number().min(0).max(100).default(0),
    sans_piece_validee: z.array(z.number().int()).default([]),
  })
  .transform((x) => ({
    ...lireResume(x),
    membres: x.membres,
    code: x.code_invitation ?? null,
    demandes: x.demandes,
    /** Part que Nanvo garde sur chaque cagnotte, en %. Figée au démarrage. */
    commission: x.taux_commission,
    /** Membres qui empêchent le démarrage. Vide si je n'organise pas. */
    sansIdentite: x.membres.filter(({ id }) => x.sans_piece_validee.includes(id)),
  }));

export type ResumeTontine = z.infer<typeof schemaResume>;
export type Tontine = z.infer<typeof schemaTontine>;
export type Membre = z.infer<typeof schemaMembre>;

/** Le serveur range l'épargne personnelle dans une tontine : elle n'a pas sa place ici. */
const estEpargne = ({ nom }: { nom: string }) => nom.startsWith(PREFIXE_EPARGNE);

export const lireTontines = async () =>
  (await appeler("/tontines/", { schema: z.array(schemaResume) })).filter((x) => !estEpargne(x));

export const lireTontine = (id: number) => appeler(`/tontines/${id}/`, { schema: schemaTontine });

export type NouvelleTontine = { nom: string; part: Montant; frequence: Frequence };

export const creerTontine = ({ nom, part, frequence }: NouvelleTontine) =>
  appeler("/tontines/", {
    methode: "POST",
    schema: schemaResume,
    // Le premier tour part au démarrage, choisi plus tard par l'organisateur.
    corps: { nom, montant_cotisation: part, frequence, date_debut: aujourdhui() },
  });

/** Null : l'ordre est tiré au sort par le serveur. */
export const fixerOrdre = ({ id, ordre }: { id: number; ordre: number[] | null }) =>
  appeler(`/tontines/${id}/ordre/`, {
    methode: "POST",
    schema: schemaTontine,
    corps: ordre ? { ordre } : { tirage_au_sort: true },
  });

/** Vrai si chaque membre a son rang. L'arrivée ou le départ d'un membre oblige à refaire l'ordre. */
export const ordreFixe = ({ membres }: Tontine) =>
  membres.every((membre) => membre.rang !== null) &&
  new Set(membres.map((membre) => membre.rang)).size === membres.length &&
  Math.max(...membres.map((membre) => membre.rang ?? 0)) === membres.length;

export const demarrerTontine = (id: number) =>
  appeler(`/tontines/${id}/demarrer/`, { methode: "POST", schema: schemaTontine });

/** Un paiement refusé laisse la part « à payer ». */
const PARTS = { validee: "payee", initiee: "attente", en_attente: "due", echouee: "due" } as const;

const ETATS_TOUR = {
  en_collecte: "collecte",
  pret: "versement",
  en_versement: "versement",
  verse: "verse",
  echec: "echec",
} as const;

const schemaTour = z
  .object({
    id: z.number().int(),
    numero: z.number().int(),
    beneficiaire: z.object({ id: z.number().int(), full_name: z.string().nullish(), phone: z.string() }),
    date_echeance: z.iso.date(),
    statut: z.enum(["en_collecte", "pret", "en_versement", "verse", "echec"]),
    est_en_cours: z.boolean(),
    nb_cotisations_attendues: z.number().int(),
    nb_cotisations_validees: z.number().int(),
    ma_cotisation: z.enum(["en_attente", "initiee", "validee", "echouee"]).nullable(),
    versement: z.object({ montant_net: schemaMontant }).nullable(),
  })
  .transform((x) => ({
    id: x.id,
    numero: x.numero,
    recoit: {
      id: x.beneficiaire.id,
      nom: x.beneficiaire.full_name?.trim() || null,
      telephone: x.beneficiaire.phone,
    },
    debut: x.date_echeance,
    etat: ETATS_TOUR[x.statut],
    /** Cagnotte complète, pas encore envoyée. */
    prete: x.statut === "pret",
    enCours: x.est_en_cours,
    attendues: x.nb_cotisations_attendues,
    payees: x.nb_cotisations_validees,
    maPart: PARTS[x.ma_cotisation ?? "en_attente"],
    recu: x.versement?.montant_net ?? null,
  }));

export type Tour = z.infer<typeof schemaTour>;

export const lireTours = (id: number) => appeler(`/tontines/${id}/tours/`, { schema: z.array(schemaTour) });

/** Le tour que le serveur fera payer : le plus ancien déjà commencé que je n'ai pas réglé. */
export const tourAPayer = (tours: Tour[], jour = aujourdhui()) =>
  tours.find((tour) => tour.etat === "collecte" && tour.debut <= jour && tour.maPart !== "payee") ?? null;

/** Mes parts des tours déjà commencés, retards compris. Une part en attente n'est ni payée, ni à repayer. */
export function partsDues(tours: Tour[], jour = aujourdhui()) {
  const ouverts = tours.filter((tour) => tour.etat === "collecte" && tour.debut <= jour);
  return {
    aPayer: ouverts.filter((tour) => tour.maPart === "due").length,
    enAttente: ouverts.filter((tour) => tour.maPart === "attente").length,
  };
}

/** Retire aussi une demande qui attend encore. */
export const quitterTontine = (id: number) =>
  appeler(`/tontines/${id}/quitter/`, { methode: "POST", schema: z.unknown() });

export const fermerTontine = (id: number) => appeler(`/tontines/${id}/`, { methode: "DELETE", schema: z.unknown() });

const schemaDemande = z
  .object({ tontine: z.number().int(), nom: z.string(), statut: z.string() })
  .transform((x) => ({ tontine: x.tontine, nom: x.nom, dedans: x.statut === "active" }));

/** Le code ne fait pas entrer : il envoie une demande à la personne qui organise. La répéter ne change rien. */
export const rejoindreTontine = (code: string) =>
  appeler("/tontines/rejoindre/", { methode: "POST", schema: schemaDemande, corps: { code } });

export const lireMesDemandes = () => appeler("/tontines/demandes/", { schema: z.array(schemaDemande) });

export const repondreDemande = ({ tontine, membre, accepter }: { tontine: number; membre: number; accepter: boolean }) =>
  appeler(`/tontines/${tontine}/demandes/${membre}/${accepter ? "accepter" : "refuser"}/`, {
    methode: "POST",
    schema: schemaTontine,
  });

export const changerCode = (id: number) =>
  appeler(`/tontines/${id}/code/`, { methode: "POST", schema: schemaTontine });

/** Seulement avant le démarrage. La personne pourra redemander à entrer. */
export const retirerMembre = ({ tontine, membre }: { tontine: number; membre: number }) =>
  appeler(`/tontines/${tontine}/membres/${membre}/retirer/`, { methode: "POST", schema: schemaTontine });
