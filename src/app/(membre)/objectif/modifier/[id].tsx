import { Redirect, router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { FormulaireObjectif } from "@/fonctionnalites/objectif/FormulaireObjectif";
import { useModifierObjectif, useObjectifs } from "@/fonctionnalites/objectif/hooks";
import { Bouton } from "@/ui/Bouton";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { couleurs } from "@/ui/theme";

export default function ModifierObjectif() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, isFetching, refetch } = useObjectifs();
  const modifier = useModifierObjectif();
  const objectif = data?.find((x) => String(x.id) === id);

  // Supprimé entre-temps, peut-être depuis un autre téléphone.
  if (data !== undefined && !objectif && !isFetching) return <Redirect href="/accueil" />;

  return (
    <EcranFormulaire titre={t("objectif.modifier")} personnage="koffi-sourire">
      {!objectif && !error && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {!objectif && error && (
        <>
          <Message genre="erreur" texte={messageErreur(error)} />
          <Bouton titre={t("commun.reessayer")} onPress={() => void refetch()} enCours={isFetching} />
        </>
      )}
      {objectif && (
        <FormulaireObjectif
          depart={objectif}
          bouton={t("objectif.enregistrer")}
          enCours={modifier.isPending}
          erreur={modifier.isError ? messageErreur(modifier.error) : null}
          onEnvoyer={(apres) => modifier.mutate({ avant: objectif, apres }, { onSuccess: () => router.back() })}
        />
      )}
    </EcranFormulaire>
  );
}
