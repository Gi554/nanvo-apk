import { Redirect } from "expo-router";
import { useEffect, useState } from "react";

import { useSansCapture } from "@/coeur/capture";
import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { ecrireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import { useRenvoyerCode, useVerification, useVerifierCode } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";

/** Code faux, ou bien expiré ou bloqué après trop d'essais : dans ce cas il en faut un nouveau. */
function messageCode(erreur: unknown): string {
  const refus = erreur instanceof ErreurApi ? erreur.champs.code : undefined;
  if (!refus) return messageErreur(erreur);
  return t(/incorrect/i.test(refus) ? "code.faux" : "code.perime");
}

const ATTENTE = 60_000;

/** Secondes restantes, calculées sur l'horloge : justes même si l'appli est passée en arrière-plan. */
function useCompteARebours() {
  const [fin, setFin] = useState(() => Date.now() + ATTENTE);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const reste = Math.max(0, Math.ceil((fin - maintenant) / 1000));
  useEffect(() => {
    if (reste === 0) return;
    const minuteur = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(minuteur);
  }, [reste]);
  const relancer = () => {
    setMaintenant(Date.now());
    setFin(Date.now() + ATTENTE);
  };
  return { reste, relancer };
}

export default function Code() {
  useSansCapture();
  const enCours = useVerification((s) => s.enCours);
  const [code, setCode] = useState("");
  const { reste, relancer } = useCompteARebours();
  const verifier = useVerifierCode();
  const renvoyer = useRenvoyerCode();

  if (!enCours) return <Redirect href="/" />;
  const { telephone, parEmail } = enCours;

  function envoyer(valeur: string) {
    if (valeur.length !== 6 || verifier.isPending) return;
    renvoyer.reset();
    verifier.mutate({ telephone, code: valeur });
  }

  function changer(texte: string) {
    const chiffres = texte.replace(/\D/g, "").slice(0, 6);
    setCode(chiffres);
    if (verifier.isError) verifier.reset();
    envoyer(chiffres);
  }

  function demanderNouveau() {
    setCode("");
    verifier.reset();
    renvoyer.mutate(telephone, { onSuccess: relancer });
  }

  const erreur = verifier.error ?? renvoyer.error;

  return (
    <EcranFormulaire titre={t("code.titre")} personnage="koffi-sourire">
      <Texte>
        {t("code.envoye")} <Texte genre="fort">{ecrireTelephone(telephone)}</Texte>. {parEmail && t("code.envoyeEmail")}
      </Texte>
      <Champ
        grand
        autoFocus
        titre={t("code.champ")}
        value={code}
        onChangeText={changer}
        editable={!verifier.isPending}
        keyboardType="number-pad"
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
      />
      {erreur && <Message genre="erreur" texte={messageCode(erreur)} />}
      {renvoyer.isSuccess && !erreur && <Message genre="info" texte={t("code.renvoye")} />}
      <Bouton
        titre={t("code.bouton")}
        onPress={() => envoyer(code)}
        enCours={verifier.isPending}
        inactif={code.length !== 6}
      />
      <Bouton
        genre="lien"
        titre={reste > 0 ? `${t("code.attendre")} ${reste} s` : t("code.renvoyer")}
        onPress={demanderNouveau}
        inactif={reste > 0}
        enCours={renvoyer.isPending}
      />
    </EcranFormulaire>
  );
}
