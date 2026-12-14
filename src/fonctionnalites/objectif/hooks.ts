import { useMutation, useQuery } from "@tanstack/react-query";

import { requetes } from "@/coeur/requetes";

import * as api from "./api";

// Rangé sous « epargne » : une pièce ou un retrait change aussi les objectifs.
export const useObjectifs = () => useQuery({ queryKey: ["epargne", "objectifs"], queryFn: api.lireObjectifs });

// Même sans réponse, le serveur a pu agir : on relit dans tous les cas.
const relire = () => requetes.invalidateQueries({ queryKey: ["epargne"] });

export const useCreerObjectif = () => useMutation({ mutationFn: api.creerObjectif, onSettled: relire });
export const useModifierObjectif = () => useMutation({ mutationFn: api.modifierObjectif, onSettled: relire });
export const useSupprimerObjectif = () => useMutation({ mutationFn: api.supprimerObjectif, onSettled: relire });
export const useFermerCoffre = () => useMutation({ mutationFn: api.fermerCoffre, onSettled: relire });
export const useOuvrirCoffre = () => useMutation({ mutationFn: api.ouvrirCoffre, onSettled: relire });
export const useGarderCoffre = () => useMutation({ mutationFn: api.garderCoffre, onSettled: relire });
