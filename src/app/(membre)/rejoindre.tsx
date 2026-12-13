import { router } from "expo-router";
import { useState } from "react";

import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { useRejoindreTontine } from "@/fonctionnalites/tontine/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";

export default function Rejoindre() {
  const [numero, setNumero] = useState("");
  const [essaye, setEssaye] = useState(false);
  const rejoindre = useRejoindreTontine();
  const introuvable = rejoindre.error instanceof ErreurApi && rejoindre.error.statut === 404;

  function envoyer() {
    setEssaye(true);
    if (rejoindre.isPending || !numero) return;
    rejoindre.mutate(Number(numero), {
      onSuccess: ({ id }) => router.replace({ pathname: "/tontine/[id]", params: { id, bienvenue: "1" } }),
    });
  }

  return (
    <EcranFormulaire titre={t("rejoindre.titre")} personnage="afi-sourire">
      <Texte>{t("rejoindre.texte")}</Texte>
      <Champ
        grand
        titre={t("rejoindre.numero")}
        value={numero}
        onChangeText={(texte) => {
          setNumero(texte.replace(/\D/g, "").slice(0, 9));
          if (rejoindre.isError) rejoindre.reset();
        }}
        keyboardType="number-pad"
        erreur={essaye && !numero ? t("rejoindre.erreur") : null}
        onSubmitEditing={envoyer}
      />
      {rejoindre.isError && (
        <Message genre="erreur" texte={introuvable ? t("rejoindre.introuvable") : messageErreur(rejoindre.error)} />
      )}
      <Bouton titre={t("rejoindre.bouton")} onPress={envoyer} enCours={rejoindre.isPending} />
    </EcranFormulaire>
  );
}
