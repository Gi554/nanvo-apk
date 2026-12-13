import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import * as api from "./api";
import { sansDoublon } from "./parMois";

export const useEpargne = () => useQuery({ queryKey: ["epargne", "solde"], queryFn: api.lireEpargne });
export const usePieces = () => useQuery({ queryKey: ["epargne", "pieces"], queryFn: () => api.lirePieces() });

export const useHistorique = () =>
  useInfiniteQuery({
    queryKey: ["epargne", "historique"],
    queryFn: ({ pageParam }) => api.lireHistorique(pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ suite }) => suite,
    select: ({ pages }) => sansDoublon(pages.map((page) => page.pieces)),
  });
