import { router } from "expo-router";
import { useState } from "react";

import { useSansCapture } from "@/coeur/capture";
import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { ecrireTelephone, lireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import { messageCode, useCompteARebours } from "@/fonctionnalites/session/code";
import {
  useChoisirMotDePasse,
  useConnecter,
  useDemanderNouveauMotDePasse,
  useNumeroSaisi,
} from "@/fonctionnalites/session/hooks";
import { fauteMotDePasse } from "@/fonctionnalites/session/motDePasse";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";

function Demande({ onEnvoye }: { onEnvoye: (telephone: string) => void }) {
  const [saisie, setSaisie] = useState(() => useNumeroSaisi.getState().numero);
  const [essaye, setEssaye] = useState(false);
  const demander = useDemanderNouveauMotDePasse();
  const telephone = lireTelephone(saisie);

  function envoyer() {
    setEssaye(true);
    if (demander.isPending || !telephone) return;
    demander.mutate(telephone, { onSuccess: () => onEnvoye(telephone) });
  }

  return (
    <>
      <Texte>{t("oublie.texte")}</Texte>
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
        onSubmitEditing={envoyer}
      />
      {demander.isError && <Message genre="erreur" texte={messageErreur(demander.error)} />}
      <Bouton titre={t("oublie.bouton")} onPress={envoyer} enCours={demander.isPending} />
    </>
  );
}

function Choix({ telephone }: { telephone: string }) {
  const [code, setCode] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [essaye, setEssaye] = useState(false);
  const { reste, relancer } = useCompteARebours();
  const redemander = useDemanderNouveauMotDePasse();
  const choisir = useChoisirMotDePasse();
  const connecter = useConnecter();

  const enCours = choisir.isPending || connecter.isPending;
  const sansReponse =
    choisir.error instanceof ErreurApi && (choisir.error.genre === "reseau" || choisir.error.genre === "serveur");
  const erreur = choisir.error ?? redemander.error;

  function envoyer() {
    setEssaye(true);
    if (enCours || code.length !== 6 || fauteMotDePasse(motDePasse)) return;
    redemander.reset();
    choisir.mutate(
      { telephone, code, motDePasse },
      {
        onSuccess: () =>
          connecter.mutate(
            { telephone, motDePasse },
            { onSuccess: (suite) => suite === "a-verifier" && router.replace("/code") },
          ),
      },
    );
  }

  // Le code a servi : il ne reste qu'à se connecter.
  if (choisir.isSuccess && connecter.isError) {
    return (
      <>
        <Message genre="info" texte={t("oublie.change")} />
        <Bouton titre={t("oublie.connexion")} onPress={() => router.replace("/connexion")} />
      </>
    );
  }

  return (
    <>
      <Texte>
        {t("oublie.envoye")} <Texte genre="fort">{ecrireTelephone(telephone)}</Texte>. {t("code.envoyeEmail")}
      </Texte>
      <Champ
        grand
        autoFocus
        titre={t("code.champ")}
        value={code}
        onChangeText={(texte) => {
          setCode(texte.replace(/\D/g, "").slice(0, 6));
          if (choisir.isError) choisir.reset();
        }}
        erreur={essaye && code.length !== 6 ? t("oublie.code.erreur") : null}
        keyboardType="number-pad"
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
      />
      <Champ
        secret
        titre={t("motDePasse.nouveau")}
        aide={t("champ.motDePasse.aide")}
        value={motDePasse}
        onChangeText={setMotDePasse}
        erreur={essaye ? fauteMotDePasse(motDePasse) : null}
        autoComplete="new-password"
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={envoyer}
      />
      {erreur && <Message genre="erreur" texte={sansReponse ? t("oublie.incertain") : messageCode(erreur)} />}
      {redemander.isSuccess && !erreur && <Message genre="info" texte={t("code.renvoye")} />}
      <Bouton titre={t("oublie.choisir")} onPress={envoyer} enCours={enCours} />
      {sansReponse && (
        <Bouton genre="lien" titre={t("oublie.connexion")} onPress={() => router.replace("/connexion")} />
      )}
      <Bouton
        genre="lien"
        titre={reste > 0 ? `${t("code.attendre")} ${reste} s` : t("code.renvoyer")}
        onPress={() => {
          setCode("");
          setEssaye(false);
          choisir.reset();
          redemander.mutate(telephone, { onSuccess: relancer });
        }}
        inactif={reste > 0 || enCours}
        enCours={redemander.isPending}
      />
    </>
  );
}

export default function MotDePasseOublie() {
  useSansCapture();
  const [telephone, setTelephone] = useState<string | null>(null);
  return (
    <EcranFormulaire titre={t("oublie.titre")} personnage="koffi-sourire">
      {telephone ? <Choix telephone={telephone} /> : <Demande onEnvoye={setTelephone} />}
    </EcranFormulaire>
  );
}
