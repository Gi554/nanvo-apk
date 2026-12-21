import { t } from "@/coeur/textes";
import { PlaqueMontant } from "@/ui/PlaqueMontant";

import { useEpargne } from "./hooks";

/** L'épargne du membre, à poser dans l'en-tête d'un écran. */
export function PlaqueEpargne() {
  const { data, isPending } = useEpargne();
  return <PlaqueMontant nom={t("accueil.epargne")} montant={data?.solde ?? null} enCharge={isPending} />;
}
