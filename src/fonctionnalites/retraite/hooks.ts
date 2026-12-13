import { useMutation, useQuery } from "@tanstack/react-query";

import { partagerPdf } from "@/coeur/partage";
import { requetes } from "@/coeur/requetes";

import * as api from "./api";

const ATTESTATIONS = ["attestations"];

/** Rangée sous « epargne » : une pièce posée ou un retrait change l'estimation. */
export const useEstimation = (actif: boolean) =>
  useQuery({ queryKey: ["epargne", "estimation"], queryFn: api.lireEstimation, enabled: actif });

export const useAttestations = () => useQuery({ queryKey: ATTESTATIONS, queryFn: api.lireAttestations });

export const useCreerAttestation = () =>
  useMutation({
    mutationFn: api.creerAttestation,
    // Même sans réponse, le document a pu être créé : on relit la liste.
    onSettled: () => requetes.invalidateQueries({ queryKey: ATTESTATIONS }),
  });

export const usePartagerAttestation = () =>
  useMutation({
    mutationFn: async ({ id, jour }: api.Attestation) =>
      partagerPdf(await api.telechargerAttestation(id), `attestation-nanvo-${jour}.pdf`),
  });
