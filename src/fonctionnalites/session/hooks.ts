import { useMutation, useQuery } from "@tanstack/react-query";
import { create } from "zustand";

import { ErreurApi } from "@/coeur/erreurs";
import { garderJetons, oublierJetons } from "@/coeur/jetons";
import { annulerRappel } from "@/coeur/rappel";
import { requetes } from "@/coeur/requetes";
import { ouvrir } from "@/coeur/verrou";

import * as api from "./api";
import type { Informations, Profil } from "./api";

/** Numéro en cours de vérification. Gardé en mémoire seulement. */
type Verification = { telephone: string; parEmail: boolean } | null;
export const useVerification = create<{ enCours: Verification }>(() => ({ enCours: null }));

/** Numéro tapé à la connexion, repris par « Mot de passe oublié ». Gardé en mémoire seulement. */
export const useNumeroSaisi = create(() => ({ numero: "" }));

const verifier = (enCours: Verification) => useVerification.setState({ enCours });

/** Le serveur ne donne pas de code d'erreur : on reconnaît ces refus à leur texte. */
export const numeroDejaPris = (erreur: unknown) =>
  erreur instanceof ErreurApi && /déjà utilisé/i.test(erreur.champs.phone ?? "");
const compteNonVerifie = (erreur: unknown) =>
  erreur instanceof ErreurApi && erreur.statut === 403 && /vérifiez votre numéro/i.test(erreur.detail ?? "");

export const useInscrire = () =>
  useMutation({
    mutationFn: api.inscrire,
    onSuccess: (_, { telephone, email }) => verifier({ telephone, parEmail: email !== null }),
  });

type Identifiants = { telephone: string; motDePasse: string };

/** Renvoie « a-verifier » si l'inscription avait été interrompue avant le code. */
export const useConnecter = () =>
  useMutation({
    mutationFn: async ({ telephone, motDePasse }: Identifiants): Promise<"connecte" | "a-verifier"> => {
      try {
        const { tokens } = await api.connecter(telephone, motDePasse);
        requetes.clear();
        ouvrir();
        await garderJetons(tokens);
        return "connecte";
      } catch (erreur) {
        if (!compteNonVerifie(erreur)) throw erreur;
        await api.renvoyerCode(telephone);
        verifier({ telephone, parEmail: false });
        return "a-verifier";
      }
    },
  });

export const useVerifierCode = () =>
  useMutation({
    mutationFn: async ({ telephone, code }: { telephone: string; code: string }) => {
      const { tokens } = await api.verifierCode(telephone, code);
      requetes.clear();
      ouvrir();
      await garderJetons(tokens);
      verifier(null);
    },
  });

export const useRenvoyerCode = () => useMutation({ mutationFn: api.renvoyerCode });

export const useDeconnecter = () =>
  useMutation({
    mutationFn: async () => {
      // Même sans réseau, le membre doit pouvoir fermer sa session sur ce téléphone.
      await api.deconnecter().catch(() => undefined);
      // Le téléphone peut passer à quelqu'un d'autre.
      await annulerRappel().catch(() => undefined);
      await oublierJetons();
      requetes.clear();
    },
  });

/** Le compte n'existe plus sur le serveur : il n'y a plus de session à fermer là-bas. */
export const useOublierCompte = () =>
  useMutation({
    mutationFn: async () => {
      await annulerRappel().catch(() => undefined);
      await oublierJetons();
      requetes.clear();
    },
  });

export const useProfil = () => useQuery({ queryKey: ["profil"], queryFn: api.lireProfil });

/** Ce que le membre a vraiment modifié. */
export function changements(profil: Profil, saisie: Informations): Partial<Informations> {
  const noms = Object.keys(saisie) as (keyof Informations)[];
  return Object.fromEntries(noms.filter((nom) => (saisie[nom] || null) !== (profil[nom] || null)).map((nom) => [nom, saisie[nom]]));
}

export const useModifierProfil = () =>
  useMutation({
    mutationFn: api.modifierProfil,
    onSuccess: (profil) => requetes.setQueryData(["profil"], profil),
  });

export const useChangerMotDePasse = () => useMutation({ mutationFn: api.changerMotDePasse });

/** Contrairement à la déconnexion simple, il faut la réponse du serveur : sinon les autres téléphones restent ouverts. */
export const useDeconnecterPartout = () =>
  useMutation({
    mutationFn: async () => {
      await api.deconnecterPartout();
      await annulerRappel().catch(() => undefined);
      await oublierJetons();
      requetes.clear();
    },
  });

export const useDemanderNouveauMotDePasse = () => useMutation({ mutationFn: api.demanderNouveauMotDePasse });
export const useChoisirMotDePasse = () => useMutation({ mutationFn: api.choisirMotDePasse });
