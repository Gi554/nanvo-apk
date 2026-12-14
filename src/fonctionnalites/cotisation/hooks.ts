import { useIsMutating, useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { suivreEnvoi } from "@/coeur/cleEnvoi";
import { requetes } from "@/coeur/requetes";

import * as api from "./api";

const CLE_ENVOI = ["paiement-envoi"];

// Le profil aussi : un paiement réussi apprend au serveur le réseau du membre.
const relireComptes = () =>
  Promise.all(["epargne", "tontines", "profil"].map((cle) => requetes.invalidateQueries({ queryKey: [cle] })));

/**
 * Envoie un paiement. `enCours` reste vrai si le membre quitte l'écran puis y
 * revient pendant l'envoi : il ne peut pas en lancer un deuxième.
 */
function useEnvoi<Demande>(envoyer: (demande: Demande, cle: string) => Promise<number>) {
  const [envoi] = useState(suivreEnvoi);
  const mutation = useMutation({
    mutationKey: CLE_ENVOI,
    mutationFn: (demande: Demande) => envoyer(demande, envoi.cle(demande)),
    onSuccess: envoi.fini,
    onSettled: relireComptes,
  });
  const enCours = useIsMutating({ mutationKey: CLE_ENVOI }) > 0;

  const payer = (...parametres: Parameters<typeof mutation.mutate>) => {
    // Lu directement dans la file : deux appuis très rapprochés ne passent pas.
    if (requetes.isMutating({ mutationKey: CLE_ENVOI }) === 0) mutation.mutate(...parametres);
  };
  return { payer, enCours, erreur: mutation.error };
}

export const usePoserPiece = () => useEnvoi(api.poserPiece);
// Le serveur ne crée qu'une part par tour : elle n'a pas besoin de clé.
export const usePayerPart = () => useEnvoi((demande: Parameters<typeof api.payerPart>[0]) => api.payerPart(demande));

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
    if (etat && etat !== "attente") void relireComptes();
  }, [etat]);

  useEffect(() => {
    const minuteur = setTimeout(() => setLong(true), LONGUE_ATTENTE);
    return () => clearTimeout(minuteur);
  }, []);

  return { ...suivi, long };
}

/** Un paiement de l'historique. Lu une fois : c'est `useSuivi` qui attend un résultat. */
export const useRecu = (id: number | null) =>
  useQuery({ queryKey: ["paiement", id], queryFn: () => api.lireSuivi(id ?? 0), enabled: id !== null });

export const usePaiementEnAttente = (tontine: number, actif: boolean) =>
  useQuery({
    queryKey: ["epargne", "attente", tontine],
    queryFn: () => api.lirePaiementEnAttente(tontine),
    enabled: actif,
    staleTime: 0,
  });
