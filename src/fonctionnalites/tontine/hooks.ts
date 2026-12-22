import { useMutation, useQueries, useQuery } from "@tanstack/react-query";

import { requetes } from "@/coeur/requetes";

import * as api from "./api";

const CLE = ["tontines"];
const LISTE = [...CLE, "liste"];
const relire = () => requetes.invalidateQueries({ queryKey: CLE });

export const useTontines = () => useQuery({ queryKey: LISTE, queryFn: api.lireTontines });

/** Toujours relue à l'ouverture : d'autres membres ont pu arriver entre-temps. */
export const useTontine = (id: number) =>
  useQuery({ queryKey: [...CLE, id], queryFn: () => api.lireTontine(id), staleTime: 0 });

// Même sans réponse, le serveur a pu agir : on relit dans tous les cas.
export const useCreerTontine = () => useMutation({ mutationFn: api.creerTontine, onSettled: relire });
export const useRejoindreTontine = () => useMutation({ mutationFn: api.rejoindreTontine, onSettled: relire });
export const useFermerTontine = () => useMutation({ mutationFn: api.fermerTontine, onSettled: relire });

// Une tontine quittée ne s'ouvre plus : seule la liste est relue.
export const useQuitterTontine = () =>
  useMutation({ mutationFn: api.quitterTontine, onSettled: () => requetes.invalidateQueries({ queryKey: LISTE }) });

export const useMesDemandes = () => useQuery({ queryKey: [...CLE, "demandes"], queryFn: api.lireMesDemandes });
export const useRetirerDemande = () => useMutation({ mutationFn: api.quitterTontine, onSettled: relire });
export const useRepondreDemande = () => useMutation({ mutationFn: api.repondreDemande, onSettled: relire });
export const useRetirerMembre = () => useMutation({ mutationFn: api.retirerMembre, onSettled: relire });
export const useChangerCode = () => useMutation({ mutationFn: api.changerCode, onSettled: relire });

export const useFixerOrdre = () => useMutation({ mutationFn: api.fixerOrdre, onSettled: relire });
export const useDemarrerTontine = () => useMutation({ mutationFn: api.demarrerTontine, onSettled: relire });

const lectureTours = (id: number) => ({
  queryKey: [...CLE, id, "tours"],
  queryFn: () => api.lireTours(id),
  staleTime: 0,
});

export const useTours = (id: number) => useQuery(lectureTours(id));
export const useToursDe = (ids: number[]) => useQueries({ queries: ids.map(lectureTours) });

/** Relit tout ce que l'écran montre. */
export const relireTontines = () => requetes.refetchQueries({ queryKey: CLE, type: "active" });
