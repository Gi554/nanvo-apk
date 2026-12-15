import { useMutation, useQuery } from "@tanstack/react-query";

import { requetes } from "@/coeur/requetes";

import * as api from "./api";

const CARNET = ["carnet"];
const relire = () => requetes.invalidateQueries({ queryKey: CARNET });

export const useCarnet = () => useQuery({ queryKey: CARNET, queryFn: api.lireCarnet });

/** Sans réponse, le lien a pu être créé : on relit la liste. Il ne se montre alors pas, il faut en créer un autre. */
export const usePartagerCarnet = () => useMutation({ mutationFn: api.partagerCarnet, onSettled: relire });

export const useArreterPartage = () => useMutation({ mutationFn: api.arreterPartage, onSettled: relire });
