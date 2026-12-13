import { QueryClient } from "@tanstack/react-query";

import { ErreurApi } from "./erreurs";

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
