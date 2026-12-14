import { useMutation, useQuery } from "@tanstack/react-query";

import { annulerRappel, lireRappel, programmerRappel } from "@/coeur/rappel";
import { requetes } from "@/coeur/requetes";

const CLE = ["rappel"];

// Tout se passe dans le téléphone : cela marche aussi sans réseau.
export const useRappel = () => useQuery({ queryKey: CLE, queryFn: lireRappel, networkMode: "always", staleTime: 0 });

/** Une heure, ou null pour ne plus avoir de rappel. Renvoie faux si les notifications sont interdites. */
export const useChoisirRappel = () =>
  useMutation({
    networkMode: "always",
    mutationFn: async (heure: number | null) => {
      if (heure !== null) return programmerRappel(heure);
      await annulerRappel();
      return true;
    },
    onSettled: () => requetes.invalidateQueries({ queryKey: CLE }),
  });
