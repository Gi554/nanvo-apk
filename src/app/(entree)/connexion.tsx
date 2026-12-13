import { router } from "expo-router";
import { useRef, useState } from "react";

import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { useJetons } from "@/coeur/jetons";
import { lireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import { useConnecter, useNumeroSaisi } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ, type RefChamp } from "@/ui/Champ";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";

const messageConnexion = (erreur: unknown) =>
  erreur instanceof ErreurApi && erreur.statut === 401 ? t("connexion.refus") : messageErreur(erreur);

export default function Connexion() {
  const [saisie, setSaisie] = useState(() => useNumeroSaisi.getState().numero);
  const [motDePasse, setMotDePasse] = useState("");
  const [essaye, setEssaye] = useState(false);
  const champMotDePasse = useRef<RefChamp>(null);
  const expiree = useJetons((s) => s.expiree);
  const connecter = useConnecter();
  const telephone = lireTelephone(saisie);

  function envoyer() {
    setEssaye(true);
    if (connecter.isPending || !telephone || !motDePasse) return;
    // Une fois connecté, la navigation change d'elle-même (voir _layout).
    connecter.mutate(
      { telephone, motDePasse },
      { onSuccess: (suite) => suite === "a-verifier" && router.push("/code") },
    );
  }

  return (
    <EcranFormulaire titre={t("connexion.titre")} personnage="afi-sourire">
      {expiree && !connecter.isError && <Message genre="info" texte={t("connexion.expiree")} />}
      <Champ
        titre={t("champ.telephone")}
        prefixe="+229"
        placeholder={t("champ.telephone.exemple")}
        value={saisie}
        onChangeText={setSaisie}
        erreur={essaye && !telephone ? t("champ.telephone.erreur") : null}
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={24}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => champMotDePasse.current?.focus()}
      />
      <Champ
        ref={champMotDePasse}
        secret
        titre={t("champ.motDePasse")}
        value={motDePasse}
        onChangeText={setMotDePasse}
        erreur={essaye && !motDePasse ? t("champ.motDePasse.vide") : null}
        autoComplete="current-password"
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={envoyer}
      />
      {connecter.isError && <Message genre="erreur" texte={messageConnexion(connecter.error)} />}
      <Bouton titre={t("connexion.bouton")} onPress={envoyer} enCours={connecter.isPending} />
      <Bouton
        titre={t("connexion.oublie")}
        genre="lien"
        onPress={() => {
          useNumeroSaisi.setState({ numero: saisie });
          router.push("/mot-de-passe-oublie");
        }}
      />
      <Bouton titre={t("connexion.versInscription")} genre="lien" onPress={() => router.replace("/inscription")} />
    </EcranFormulaire>
  );
}
