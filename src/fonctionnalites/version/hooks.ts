import { useQuery } from "@tanstack/react-query";
import { applicationId, nativeBuildVersion } from "expo-application";

import { requetes } from "@/coeur/requetes";

import * as api from "./api";

const HEURE = 60 * 60 * 1000;

/** Adresse de la nouvelle version si celle-ci n'est plus acceptée, sinon null. */
export function useMiseAJour(): string | null {
  // Le client est donné à la main : ce crochet sert au-dessus du fournisseur.
  const { data } = useQuery({ queryKey: ["version"], queryFn: api.lireVersion, staleTime: HEURE }, requetes);
  if (!data || !api.tropVieille(Number(nativeBuildVersion), data)) return null;
  return api.adresseMiseAJour(data.lien, applicationId ?? "");
}
