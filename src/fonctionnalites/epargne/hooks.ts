import { useQuery } from "@tanstack/react-query";

import * as api from "./api";

export const useEpargne = () => useQuery({ queryKey: ["epargne", "solde"], queryFn: api.lireEpargne });
export const usePieces = () => useQuery({ queryKey: ["epargne", "pieces"], queryFn: () => api.lirePieces() });
