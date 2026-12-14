import { router } from "expo-router";
import { useState } from "react";

import { useSansCapture } from "@/coeur/capture";
import { messageErreur } from "@/coeur/erreurs";
import { ecrireTelephone, lireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import { RESEAUX, type Reseau } from "@/fonctionnalites/cotisation/api";
import { messageConfirmation, motDePasseFaux, type NouveauNumero } from "@/fonctionnalites/numero/api";
import { useConfirmerNumero, useDemanderNumero } from "@/fonctionnalites/numero/hooks";
import { useCompteARebours } from "@/fonctionnalites/session/code";
import { useProfil } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { Choix } from "@/ui/Choix";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";

const OPTIONS_RESEAU = RESEAUX.map((valeur) => ({ valeur, texte: t(`reseau.${valeur}`) }));
const retour = () => (router.canGoBack() ? router.back() : router.replace("/profil"));

function Demande({ actuel, onEnvoye }: { actuel?: string; onEnvoye: (nouveau: NouveauNumero) => void }) {
  const [saisie, setSaisie] = useState("");
  const [reseau, setReseau] = useState<Reseau | null>(null);
  const [motDePasse, setMotDePasse] = useState("");
  const [essaye, setEssaye] = useState(false);
  const demander = useDemanderNumero();
  const motFaux = motDePasseFaux(demander.error);

  const telephone = lireTelephone(saisie);
  const fautes = {
    telephone: !telephone ? t("champ.telephone.erreur") : telephone === actuel ? t("numero.meme") : null,
    motDePasse: motDePasse ? null : t("champ.motDePasse.vide"),
  };

  function envoyer() {
    setEssaye(true);
    if (demander.isPending || !telephone || !reseau || fautes.telephone || fautes.motDePasse) return;
    const nouveau = { telephone, reseau, motDePasse };
    demander.mutate(nouveau, { onSuccess: () => onEnvoye(nouveau) });
  }

  return (
    <>
      <Texte>{t("numero.texte")}</Texte>
      <Champ
        titre={t("numero.champ")}
        prefixe="+229"
        placeholder={t("champ.telephone.exemple")}
        value={saisie}
        onChangeText={setSaisie}
        erreur={essaye ? fautes.telephone : null}
        keyboardType="phone-pad"
        autoComplete="off"
        maxLength={24}
      />
      <Choix titre={t("modifier.reseau")} options={OPTIONS_RESEAU} choisi={reseau} onChoisir={setReseau} />
      {essaye && !reseau && <Message genre="erreur" texte={t("numero.reseau.vide")} />}
      <Champ
        secret
        titre={t("codeRetrait.motDePasse")}
        value={motDePasse}
        onChangeText={(texte) => {
          setMotDePasse(texte);
          if (motFaux) demander.reset();
        }}
        erreur={motFaux ? t("motDePasse.actuel.faux") : essaye ? fautes.motDePasse : null}
        autoComplete="current-password"
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={envoyer}
      />
      {demander.isError && !motFaux && <Message genre="erreur" texte={messageErreur(demander.error)} />}
      <Bouton titre={t("numero.envoyer")} onPress={envoyer} enCours={demander.isPending} />
    </>
  );
}

function Confirmation({ nouveau, onCorriger }: { nouveau: NouveauNumero; onCorriger: () => void }) {
  const [code, setCode] = useState("");
  const confirmer = useConfirmerNumero();
  const renvoyer = useDemanderNumero();
  const { reste, relancer } = useCompteARebours();

  function envoyer(valeur: string) {
    if (valeur.length !== 6 || confirmer.isPending) return;
    renvoyer.reset();
    confirmer.mutate(valeur);
  }

  function changer(texte: string) {
    const chiffres = texte.replace(/\D/g, "").slice(0, 6);
    setCode(chiffres);
    if (confirmer.isError) confirmer.reset();
    envoyer(chiffres);
  }

  function demanderNouveau() {
    setCode("");
    confirmer.reset();
    renvoyer.mutate(nouveau, { onSuccess: relancer });
  }

  return (
    <>
      <Texte>
        {t("code.envoye")} <Texte genre="fort">{ecrireTelephone(nouveau.telephone)}</Texte>.
      </Texte>
      <Champ
        grand
        autoFocus
        titre={t("code.champ")}
        value={code}
        onChangeText={changer}
        editable={!confirmer.isPending}
        erreur={confirmer.isError ? messageConfirmation(confirmer.error) : null}
        keyboardType="number-pad"
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
      />
      {renvoyer.isError && <Message genre="erreur" texte={messageErreur(renvoyer.error)} />}
      {renvoyer.isSuccess && !confirmer.isError && <Message genre="info" texte={t("code.renvoye")} />}
      <Bouton
        titre={t("numero.confirmer")}
        onPress={() => envoyer(code)}
        enCours={confirmer.isPending}
        inactif={code.length !== 6}
      />
      <Bouton
        genre="lien"
        titre={reste > 0 ? `${t("code.attendre")} ${reste} s` : t("code.renvoyer")}
        onPress={demanderNouveau}
        inactif={reste > 0}
        enCours={renvoyer.isPending}
      />
      <Bouton genre="lien" titre={t("numero.corriger")} onPress={onCorriger} inactif={confirmer.isPending} />
    </>
  );
}

/** L'argent du membre part vers ce numéro : il faut son mot de passe, puis un code reçu sur le nouveau. */
export default function ChangerNumero() {
  useSansCapture();
  const { data: profil } = useProfil();
  const [nouveau, setNouveau] = useState<NouveauNumero | null>(null);

  if (nouveau && profil?.phone === nouveau.telephone) {
    return (
      <EcranFormulaire titre={t("numero.fait")} personnage="koffi-sourire" onRetour={retour}>
        <Texte>
          {t("numero.fait.texte")} <Texte genre="fort">{ecrireTelephone(nouveau.telephone)}</Texte>.
        </Texte>
        <Texte>{t("numero.fait.connexion")}</Texte>
        <Bouton titre={t("codeRetrait.continuer")} onPress={retour} />
      </EcranFormulaire>
    );
  }

  return (
    <EcranFormulaire titre={t("numero.titre")} personnage="koffi-sourire" onRetour={retour}>
      {nouveau ? (
        <Confirmation nouveau={nouveau} onCorriger={() => setNouveau(null)} />
      ) : (
        <Demande actuel={profil?.phone} onEnvoye={setNouveau} />
      )}
    </EcranFormulaire>
  );
}
