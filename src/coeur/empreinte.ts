import { authenticateAsync, getEnrolledLevelAsync, SecurityLevel } from "expo-local-authentication";

import { t } from "./textes";

/** « sans-protection » : ce téléphone n'a ni empreinte ni code, il ne peut rien vérifier. */
export type Reponse = "oui" | "non" | "sans-protection";

/** Demande l'empreinte, le visage ou le code du téléphone. */
export async function demanderEmpreinte(demande: string): Promise<Reponse> {
  if ((await getEnrolledLevelAsync()) === SecurityLevel.NONE) return "sans-protection";
  const { success } = await authenticateAsync({
    promptMessage: demande,
    cancelLabel: t("verrou.annuler"),
    requireConfirmation: false,
  });
  return success ? "oui" : "non";
}
