import { router } from "expo-router";

import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { FormulaireObjectif } from "@/fonctionnalites/objectif/FormulaireObjectif";
import { useCreerObjectif } from "@/fonctionnalites/objectif/hooks";
import { EcranFormulaire } from "@/ui/EcranFormulaire";

export default function NouvelObjectif() {
  const creer = useCreerObjectif();
  const perdue = creer.error instanceof ErreurApi && ["reseau", "serveur", "inattendu"].includes(creer.error.genre);

  return (
    <EcranFormulaire titre={t("objectif.nouveau")} personnage="koffi-sourire">
      <FormulaireObjectif
        bouton={t("objectif.creer")}
        enCours={creer.isPending}
        erreur={creer.isError ? (perdue ? t("objectif.incertain") : messageErreur(creer.error)) : null}
        onEnvoyer={(objectif) =>
          creer.mutate(objectif, {
            onSuccess: ({ id }) => router.replace({ pathname: "/objectif/[id]", params: { id } }),
          })
        }
      />
    </EcranFormulaire>
  );
}
