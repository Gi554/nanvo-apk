import { AppState } from "react-native";
import { create } from "zustand";

import { demanderEmpreinte } from "./empreinte";
import { t } from "./textes";

/** Temps hors de l'appli avant de redemander l'empreinte : assez pour confirmer un paiement Mobile Money. */
const DELAI = 2 * 60_000;

// « couvert » cache les écrans pendant que l'appli est en arrière-plan, sans rien redemander.
type Etat = { etat: "ouvert" | "couvert" | "verrouille" };

/** Verrouillé au départ : une session retrouvée à l'ouverture demande toujours l'empreinte. */
export const useVerrou = create<Etat>(() => ({ etat: "verrouille" }));

/** Après une connexion, le membre vient de prouver qui il est. */
export const ouvrir = () => useVerrou.setState({ etat: "ouvert" });

export function suivreVerrou(): () => void {
  let depart = 0;
  const ecoute = AppState.addEventListener("change", (appli) => {
    const { etat } = useVerrou.getState();
    if (appli === "background" && etat === "ouvert") {
      depart = Date.now();
      useVerrou.setState({ etat: "couvert" });
    }
    if (appli === "active" && etat === "couvert") {
      const duree = Date.now() - depart;
      // Une durée négative veut dire que l'heure du téléphone a été reculée.
      useVerrou.setState({ etat: duree >= 0 && duree < DELAI ? "ouvert" : "verrouille" });
    }
  });
  return () => ecoute.remove();
}

/** Un téléphone sans empreinte ni code s'ouvre sans rien demander : il n'a rien à vérifier. */
export async function deverrouiller(): Promise<void> {
  const reponse = await demanderEmpreinte(t("verrou.demande")).catch(() => "non" as const);
  if (reponse !== "non") ouvrir();
}
