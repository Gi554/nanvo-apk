import { useIsMutating, useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { requetes } from "@/coeur/requetes";

import * as api from "./api";

const CLE_ENVOI = ["poser-piece"];

/**
 * Pose une pièce. `enCours` reste vrai si le membre quitte l'écran puis y
 * revient pendant l'envoi : il ne peut pas lancer un deuxième paiement.
 */
export function usePoserPiece() {
  const mutation = useMutation({
    mutationKey: CLE_ENVOI,
    mutationFn: api.poserPiece,
    onSettled: () => requetes.invalidateQueries({ queryKey: ["epargne"] }),
  });
  const enCours = useIsMutating({ mutationKey: CLE_ENVOI }) > 0;

  const poser = (...parametres: Parameters<typeof mutation.mutate>) => {
    // Lu directement dans la file : deux appuis très rapprochés ne passent pas.
    if (requetes.isMutating({ mutationKey: CLE_ENVOI }) === 0) mutation.mutate(...parametres);
  };
  return { poser, enCours, erreur: mutation.error };
}

const UNE_MINUTE = 60_000;
const LONGUE_ATTENTE = 3 * UNE_MINUTE;

/** Suit un paiement jusqu'à son issue : toutes les 3 secondes, puis toutes les 10 après une minute. */
export function useSuivi(id: number) {
  const [debut] = useState(() => Date.now());
  const [long, setLong] = useState(false);
  const suivi = useQuery({
    queryKey: ["paiement", id],
    queryFn: () => api.lireSuivi(id),
    staleTime: 0,
    refetchInterval: ({ state }) => {
      if (state.data && state.data.etat !== "attente") return false;
      return Date.now() - debut < UNE_MINUTE ? 3_000 : 10_000;
    },
  });

  const etat = suivi.data?.etat;
  useEffect(() => {
    if (etat && etat !== "attente") void requetes.invalidateQueries({ queryKey: ["epargne"] });
  }, [etat]);

  useEffect(() => {
    const minuteur = setTimeout(() => setLong(true), LONGUE_ATTENTE);
    return () => clearTimeout(minuteur);
  }, []);

  return { ...suivi, long };
}
