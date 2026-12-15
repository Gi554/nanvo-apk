import { router } from "expo-router";
import { useState } from "react";

import { useSansCapture } from "@/coeur/capture";
import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { LONGUEUR, tropSimple } from "@/fonctionnalites/codeRetrait/api";
import { useChoisirCode, useEtatCode } from "@/fonctionnalites/codeRetrait/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";

const retour = () => (router.canGoBack() ? router.back() : router.replace("/profil"));
const garderChiffres = (texte: string) => texte.replace(/\D/g, "").slice(0, LONGUEUR);

/** Choisir, changer ou débloquer le code demandé à chaque retrait. */
export default function CodeRetrait() {
  useSansCapture();
  const [code, setCode] = useState("");
  const [encore, setEncore] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [essaye, setEssaye] = useState(false);
  const choisir = useChoisirCode();
  // Lu avant l'envoi : c'est l'attente que coûtera CE changement.
  const [attente, setAttente] = useState(0);
  const etat = useEtatCode();
  const attenteAnnoncee = etat.data?.attenteSiChange ?? 0;

  const { error } = choisir;
  const motFaux = error instanceof ErreurApi && error.champs.raison === "mot_de_passe";
  const fautes = {
    code: code.length !== LONGUEUR ? t("codeRetrait.court") : tropSimple(code) ? t("codeRetrait.simple") : null,
    encore: encore === code ? null : t("codeRetrait.different"),
    motDePasse: motDePasse ? null : t("champ.motDePasse.vide"),
  };

  function envoyer() {
    setEssaye(true);
    if (choisir.isPending || fautes.code || fautes.encore || fautes.motDePasse) return;
    setAttente(attenteAnnoncee);
    choisir.mutate({ motDePasse, code });
  }

  if (choisir.isSuccess) {
    return (
      <EcranFormulaire titre={t("codeRetrait.titre")} personnage="rachidatou-sourire" onRetour={retour}>
        <Message genre="info" texte={t("codeRetrait.fait")} />
        {attente > 0 && (
          <Message genre="info" texte={`${t("codeRetrait.attente.fait")} ${attente} ${t("codeRetrait.heures")}`} />
        )}
        <Bouton titre={t("codeRetrait.continuer")} onPress={retour} />
      </EcranFormulaire>
    );
  }

  return (
    <EcranFormulaire titre={t("codeRetrait.titre")} personnage="rachidatou-sourire" onRetour={retour}>
      <Texte>{t("codeRetrait.texte")}</Texte>
      {attenteAnnoncee > 0 && (
        <Message
          genre="info"
          texte={`${t("codeRetrait.attente.avant")} ${attenteAnnoncee} ${t("codeRetrait.attente.pourquoi")}`}
        />
      )}
      <Champ
        grand
        secret
        titre={t("codeRetrait.nouveau")}
        value={code}
        onChangeText={(texte) => setCode(garderChiffres(texte))}
        erreur={essaye ? fautes.code : null}
        keyboardType="number-pad"
        autoComplete="off"
        importantForAutofill="no"
      />
      <Champ
        grand
        secret
        titre={t("codeRetrait.encore")}
        value={encore}
        onChangeText={(texte) => setEncore(garderChiffres(texte))}
        erreur={essaye && !fautes.code ? fautes.encore : null}
        keyboardType="number-pad"
        autoComplete="off"
        importantForAutofill="no"
      />
      <Champ
        secret
        titre={t("codeRetrait.motDePasse")}
        value={motDePasse}
        onChangeText={(texte) => {
          setMotDePasse(texte);
          if (motFaux) choisir.reset();
        }}
        erreur={motFaux ? t("motDePasse.actuel.faux") : essaye ? fautes.motDePasse : null}
        autoComplete="current-password"
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={envoyer}
      />
      {choisir.isError && !motFaux && <Message genre="erreur" texte={messageErreur(error)} />}
      <Bouton titre={t("codeRetrait.bouton")} onPress={envoyer} enCours={choisir.isPending} />
    </EcranFormulaire>
  );
}
