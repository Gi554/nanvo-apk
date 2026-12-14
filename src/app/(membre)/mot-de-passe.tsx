import { router } from "expo-router";
import { useRef, useState } from "react";

import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { useChangerMotDePasse, useDeconnecterPartout } from "@/fonctionnalites/session/hooks";
import { fauteMotDePasse } from "@/fonctionnalites/session/motDePasse";
import { Bouton } from "@/ui/Bouton";
import { Champ, type RefChamp } from "@/ui/Champ";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";

const versProfil = () => (router.canGoBack() ? router.back() : router.replace("/profil"));

export default function MotDePasse() {
  const [actuel, setActuel] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [essaye, setEssaye] = useState(false);
  const champNouveau = useRef<RefChamp>(null);
  const changer = useChangerMotDePasse();
  const partout = useDeconnecterPartout();

  const { error } = changer;
  const actuelFaux = error instanceof ErreurApi && "current_password" in error.champs;
  const sansReponse = error instanceof ErreurApi && (error.genre === "reseau" || error.genre === "serveur");
  const fautes = {
    actuel: actuel ? null : t("champ.motDePasse.vide"),
    nouveau: fauteMotDePasse(nouveau) ?? (nouveau === actuel ? t("motDePasse.pareil") : null),
  };

  function envoyer() {
    setEssaye(true);
    if (changer.isPending || fautes.actuel || fautes.nouveau) return;
    changer.mutate({ actuel, nouveau });
  }

  if (changer.isSuccess) {
    return (
      <EcranFormulaire titre={t("motDePasse.titre")} personnage="koffi-sourire" onRetour={versProfil}>
        <Message genre="info" texte={t("motDePasse.fait")} />
        <Bouton titre={t("motDePasse.profil")} onPress={versProfil} />
        <Texte>{t("motDePasse.partout")}</Texte>
        {partout.isError && <Message genre="erreur" texte={messageErreur(partout.error)} />}
        <Bouton
          genre="lien"
          titre={t("motDePasse.partout.bouton")}
          onPress={() => partout.mutate()}
          enCours={partout.isPending}
        />
      </EcranFormulaire>
    );
  }

  return (
    <EcranFormulaire titre={t("motDePasse.titre")} personnage="koffi-sourire" onRetour={versProfil}>
      <Champ
        secret
        titre={t("motDePasse.actuel")}
        value={actuel}
        onChangeText={(texte) => {
          setActuel(texte);
          if (actuelFaux) changer.reset();
        }}
        erreur={actuelFaux ? t("motDePasse.actuel.faux") : essaye ? fautes.actuel : null}
        autoComplete="current-password"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => champNouveau.current?.focus()}
      />
      <Champ
        ref={champNouveau}
        secret
        titre={t("motDePasse.nouveau")}
        aide={t("champ.motDePasse.aide")}
        value={nouveau}
        onChangeText={setNouveau}
        erreur={essaye ? fautes.nouveau : null}
        autoComplete="new-password"
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={envoyer}
      />
      {changer.isError && !actuelFaux && (
        <Message genre="erreur" texte={sansReponse ? t("motDePasse.incertain") : messageErreur(error)} />
      )}
      <Bouton titre={t("motDePasse.bouton")} onPress={envoyer} enCours={changer.isPending} />
    </EcranFormulaire>
  );
}
