import { useMutation } from "@tanstack/react-query";

import { requetes } from "@/coeur/requetes";

import * as api from "./api";

export const useDemanderNumero = () => useMutation({ mutationFn: api.demanderNumero });

// Relu même après une erreur : si la réponse s'est perdue, le profil dit si le numéro a changé.
export const useConfirmerNumero = () =>
  useMutation({
    mutationFn: api.confirmerNumero,
    onSettled: () => requetes.invalidateQueries({ queryKey: ["profil"] }),
  });
