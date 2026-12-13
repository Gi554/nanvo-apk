import { focusManager, QueryClient } from "@tanstack/react-query";
import { AppState } from "react-native";

import { ErreurApi } from "./erreurs";

// Le membre quitte l'appli pour taper son code Mobile Money : au retour, on relit le serveur.
focusManager.setEventListener((prevenir) => {
  const ecoute = AppState.addEventListener("change", (etat) => prevenir(etat === "active"));
  return () => ecoute.remove();
});

export const requetes = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Une lecture peut être retentée une fois si le réseau ou le serveur flanche.
      retry: (essais, erreur) =>
        essais < 1 && erreur instanceof ErreurApi && (erreur.genre === "reseau" || erreur.genre === "serveur"),
    },
    // Un envoi n'est jamais relancé tout seul, et jamais mis en file hors connexion.
    mutations: { retry: false, networkMode: "always" },
  },
});
