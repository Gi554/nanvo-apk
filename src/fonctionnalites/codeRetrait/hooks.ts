import { useMutation, useQuery } from "@tanstack/react-query";

import { requetes } from "@/coeur/requetes";

import * as api from "./api";

// Rangé sous « epargne » : relu après chaque retrait, réussi ou non.
const CLE = ["epargne", "code"];

export const useEtatCode = () => useQuery({ queryKey: CLE, queryFn: api.lireEtatCode, staleTime: 0 });

export const useChoisirCode = () =>
  useMutation({ mutationFn: api.choisirCode, onSettled: () => requetes.invalidateQueries({ queryKey: CLE }) });
