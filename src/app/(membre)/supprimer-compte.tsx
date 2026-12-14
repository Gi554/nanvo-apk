import { useState } from "react";
import { ActivityIndicator } from "react-native";

import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { useOublierCompte } from "@/fonctionnalites/session/hooks";
import { useObstacles, useSupprimerCompte } from "@/fonctionnalites/suppression/hooks";
import { Obstacles } from "@/fonctionnalites/suppression/Obstacles";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { Confirmer } from "@/ui/Confirmer";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs } from "@/ui/theme";

export default function SupprimerCompte() {
  const { data: obstacles, error, isFetching, isRefetching, refetch } = useObstacles();
  const supprimer = useSupprimerCompte();
  const oublier = useOublierCompte();
  const [motDePasse, setMotDePasse] = useState("");
  const motFaux = supprimer.error instanceof ErreurApi && supprimer.error.champs.raison === "mot_de_passe";

  if (supprimer.isSuccess) {
    return (
      <EcranFormulaire titre={t("supprimer.fait")} personnage="afi-sourire" onRetour={() => oublier.mutate()}>
        <Texte>{t("supprimer.fait.texte")}</Texte>
        <Bouton titre={t("supprimer.fermer")} onPress={() => oublier.mutate()} enCours={oublier.isPending} />
      </EcranFormulaire>
    );
  }

  return (
    <EcranFormulaire
      titre={t("supprimer.titre")}
      personnage="senan-inquiet"
      recharge={isRefetching}
      onRecharger={() => void refetch()}
    >
      {obstacles === undefined && !error && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {error && (
        <>
          <Message genre="erreur" texte={messageErreur(error)} />
          <Bouton titre={t("commun.reessayer")} onPress={() => void refetch()} enCours={isFetching} />
        </>
      )}
      {obstacles === null && <Message genre="info" texte={t("supprimer.impossible")} />}
      {!error && !!obstacles?.length && (
        <>
          <Texte>{t("supprimer.avant")}</Texte>
          <Obstacles obstacles={obstacles} />
        </>
      )}
      {!error && obstacles?.length === 0 && (
        <>
          <Texte>{t("supprimer.texte")}</Texte>
          <Texte>{t("supprimer.garde")}</Texte>
          <Champ
            secret
            titre={t("codeRetrait.motDePasse")}
            value={motDePasse}
            onChangeText={(texte) => {
              setMotDePasse(texte);
              if (motFaux) supprimer.reset();
            }}
            erreur={motFaux ? t("motDePasse.actuel.faux") : null}
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {supprimer.isError && !motFaux && <Message genre="erreur" texte={messageErreur(supprimer.error)} />}
          {motDePasse ? (
            <Confirmer
              titre={t("supprimer.bouton")}
              question={t("supprimer.question")}
              oui={t("supprimer.oui")}
              enCours={supprimer.isPending}
              onConfirmer={() => supprimer.mutate(motDePasse)}
            />
          ) : (
            <Bouton genre="lien" titre={t("supprimer.bouton")} onPress={() => undefined} inactif />
          )}
        </>
      )}
    </EcranFormulaire>
  );
}
