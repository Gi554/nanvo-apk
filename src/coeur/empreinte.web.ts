// Le navigateur ne sert qu'à prévisualiser les écrans. « apercu-empreinte » y simule la réponse du téléphone.
import type { Reponse } from "./empreinte";

export const demanderEmpreinte = async (_demande: string): Promise<Reponse> =>
  (window.localStorage.getItem("apercu-empreinte") as Reponse | null) ?? "sans-protection";
