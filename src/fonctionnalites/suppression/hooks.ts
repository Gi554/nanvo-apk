import { useMutation, useQuery } from "@tanstack/react-query";

import { requetes } from "@/coeur/requetes";

import * as api from "./api";

const CLE = ["suppression"];

/** Toujours relu : le membre revient ici après avoir retiré ou fermé une tontine. */
export const useObstacles = () => useQuery({ queryKey: CLE, queryFn: api.lireObstacles, staleTime: 0 });

// Réponse perdue ou obstacle apparu : on relit. Si le compte n'existe plus, la session se ferme d'elle-même.
export const useSupprimerCompte = () =>
  useMutation({ mutationFn: api.supprimerCompte, onError: () => requetes.invalidateQueries({ queryKey: CLE }) });
