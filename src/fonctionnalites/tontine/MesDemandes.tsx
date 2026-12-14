import { View } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { Confirmer } from "@/ui/Confirmer";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { espaces } from "@/ui/theme";

import { useMesDemandes, useRetirerDemande } from "./hooks";

/** Les tontines où le membre attend l'accord de la personne qui organise. */
export function MesDemandes() {
  const { data } = useMesDemandes();
  const retirer = useRetirerDemande();
  if (!data?.length) return null;
  return (
    <View style={{ gap: espaces.s }}>
      <Texte genre="fort" accessibilityRole="header">
        {t("mesDemandes.titre")}
      </Texte>
      {retirer.isError && <Message genre="erreur" texte={messageErreur(retirer.error)} />}
      {data.map(({ tontine, nom }) => (
        <View key={tontine}>
          <Message genre="info" texte={`${nom}. ${t("mesDemandes.attente")}`} />
          <Confirmer
            titre={t("mesDemandes.retirer")}
            question={t("mesDemandes.retirer.question")}
            oui={t("mesDemandes.retirer.oui")}
            enCours={retirer.isPending}
            onConfirmer={() => retirer.mutate(tontine)}
          />
        </View>
      ))}
    </View>
  );
}
