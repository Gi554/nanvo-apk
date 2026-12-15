import { useMutation, useQuery } from "@tanstack/react-query";

import { requetes } from "@/coeur/requetes";

import * as api from "./api";

// Rangé sous « epargne » : relu après chaque retrait, réussi ou non.
const CLE = ["epargne", "code"];

export const useEtatCode = () => useQuery({ queryKey: CLE, queryFn: api.lireEtatCode, staleTime: 0 });

// Tout « epargne » est relu : un nouveau code peut faire attendre les retraits.
export const useChoisirCode = () =>
  useMutation({ mutationFn: api.choisirCode, onSettled: () => requetes.invalidateQueries({ queryKey: ["epargne"] }) });
