import { useMutation, useQuery } from "@tanstack/react-query";

import { requetes } from "@/coeur/requetes";

import * as api from "./api";
import { effacerPhotos, fichier, type Photo } from "./photo";

export const useDocuments = () => useQuery({ queryKey: ["documents"], queryFn: api.lireDocuments });

export const useEnvoyerDocument = () =>
  useMutation({
    mutationFn: async ({ type, photo }: { type: api.TypePiece; photo: Photo }) =>
      api.envoyerDocument(type, await fichier(photo)),
    onSuccess: effacerPhotos,
    // Même sans réponse, la photo a pu arriver : on relit la liste dans tous les cas.
    // Le droit de retirer en dépend aussi.
    onSettled: () =>
      Promise.all([
        requetes.invalidateQueries({ queryKey: ["documents"] }),
        requetes.invalidateQueries({ queryKey: ["epargne", "conditions"] }),
      ]),
  });
