import { useIsMutating, useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { suivreEnvoi } from "@/coeur/cleEnvoi";
import { demanderEmpreinte } from "@/coeur/empreinte";
import { requetes } from "@/coeur/requetes";
import { t } from "@/coeur/textes";

import * as api from "./api";

const CLE_ENVOI = ["retrait-envoi"];

// Rangé sous « epargne » : poser une pièce ou retirer change les deux.
export const useConditions = (objectif: number | null) =>
  useQuery({ queryKey: ["epargne", "conditions", objectif], queryFn: () => api.lireConditions(objectif), staleTime: 0 });
export const useRetraits = () =>
  useQuery({ queryKey: ["epargne", "retraits"], queryFn: api.lireRetraits, staleTime: 0 });

export const useCalculer = () => useMutation({ mutationFn: api.calculer });

/** Le membre a refusé ou raté l'empreinte : rien n'est parti. */
export class EmpreinteRefusee extends Error {
  override name = "EmpreinteRefusee";
}

const relire = () => requetes.invalidateQueries({ queryKey: ["epargne"] });

export function useDemanderRetrait() {
  const [envoi] = useState(suivreEnvoi);
  const mutation = useMutation({
    mutationKey: CLE_ENVOI,
    mutationFn: async (demande: api.DemandeSignee) => {
      // L'empreinte est redemandée même si l'appli vient d'être ouverte (règle « Sécurité », point 4).
      if ((await demanderEmpreinte(t("retirer.empreinte"))) === "non") throw new EmpreinteRefusee();
      // Sans le code : le corriger ne fait pas un autre retrait.
      const { montant, objectif } = demande;
      await api.demanderRetrait(demande, envoi.cle({ montant, objectif }));
    },
    onSuccess: envoi.fini,
    onSettled: relire,
  });
  const enCours = useIsMutating({ mutationKey: CLE_ENVOI }) > 0;

  const demander = (...parametres: Parameters<typeof mutation.mutate>) => {
    // Lu directement dans la file : deux appuis très rapprochés ne passent pas.
    if (requetes.isMutating({ mutationKey: CLE_ENVOI }) === 0) mutation.mutate(...parametres);
  };
  return { demander, enCours, erreur: mutation.error };
}

export const useAnnulerRetrait = () => useMutation({ mutationFn: api.annulerRetrait, onSettled: relire });
