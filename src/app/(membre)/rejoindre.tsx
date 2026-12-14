import { router } from "expo-router";
import { useState } from "react";

import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { AvecPieceEnvoyee } from "@/fonctionnalites/identite/PieceRequise";
import { LONGUEUR_CODE, nettoyerCode } from "@/fonctionnalites/tontine/code";
import { useRejoindreTontine } from "@/fonctionnalites/tontine/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";

const versTontines = () => (router.canGoBack() ? router.back() : router.replace("/tontines"));

function Formulaire() {
  const [code, setCode] = useState("");
  const [essaye, setEssaye] = useState(false);
  const rejoindre = useRejoindreTontine();
  const introuvable = rejoindre.error instanceof ErreurApi && rejoindre.error.statut === 404;
  const complet = code.length === LONGUEUR_CODE;

  function envoyer() {
    setEssaye(true);
    if (rejoindre.isPending || !complet) return;
    rejoindre.mutate(code, {
      onSuccess: ({ tontine, dedans }) => {
        if (dedans) router.replace({ pathname: "/tontine/[id]", params: { id: tontine } });
      },
    });
  }

  if (rejoindre.data && !rejoindre.data.dedans) {
    return (
      <EcranFormulaire titre={t("rejoindre.envoye")} personnage="afi-sourire">
        <Texte genre="sousTitre">{rejoindre.data.nom}</Texte>
        <Message genre="info" texte={t("rejoindre.envoye.texte")} />
        <Bouton titre={t("rejoindre.compris")} onPress={versTontines} />
      </EcranFormulaire>
    );
  }

  return (
    <EcranFormulaire titre={t("rejoindre.titre")} personnage="afi-sourire">
      <Texte>{t("rejoindre.texte")}</Texte>
      <Champ
        grand
        titre={t("rejoindre.code")}
        value={code}
        onChangeText={(texte) => {
          setCode(nettoyerCode(texte));
          if (rejoindre.isError) rejoindre.reset();
        }}
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        erreur={essaye && !complet ? t("rejoindre.erreur") : null}
        onSubmitEditing={envoyer}
      />
      {rejoindre.isError && (
        <Message genre="erreur" texte={introuvable ? t("rejoindre.introuvable") : messageErreur(rejoindre.error)} />
      )}
      <Bouton titre={t("rejoindre.bouton")} onPress={envoyer} enCours={rejoindre.isPending} />
    </EcranFormulaire>
  );
}

export default function Rejoindre() {
  return (
    <AvecPieceEnvoyee titre={t("rejoindre.titre")}>
      <Formulaire />
    </AvecPieceEnvoyee>
  );
}
