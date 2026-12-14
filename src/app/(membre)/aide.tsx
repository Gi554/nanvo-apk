import { useState } from "react";
import { View } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { emailPossible, LONGUEUR_MAXIMUM, LONGUEUR_MINIMUM } from "@/fonctionnalites/aide/api";
import { useEcrireEquipe } from "@/fonctionnalites/aide/hooks";
import { useProfil } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Question } from "@/ui/Question";
import { Texte } from "@/ui/Texte";

const QUESTIONS = ["attente", "debite", "retrait", "coffre", "telephone", "code"] as const;

export default function Aide() {
  const { data: profil } = useProfil();
  const ecrire = useEcrireEquipe();
  const [message, setMessage] = useState("");
  const [emailEcrit, setEmail] = useState<string | null>(null);
  const [essaye, setEssaye] = useState(false);

  const email = emailEcrit ?? profil?.email ?? "";
  const tropCourt = message.trim().length < LONGUEUR_MINIMUM;
  const sansEmail = !emailPossible(email);

  function envoyer() {
    setEssaye(true);
    if (!profil || tropCourt || sansEmail || ecrire.isPending) return;
    ecrire.mutate({ nom: profil.full_name ?? "", telephone: profil.phone, email, message });
  }

  return (
    <EcranFormulaire titre={t("aide.titre")} personnage="dossou-sourire">
      <View>
        {QUESTIONS.map((nom) => (
          <Question key={nom} question={t(`aide.${nom}`)} reponse={t(`aide.${nom}.reponse`)} />
        ))}
      </View>
      <Texte genre="sousTitre" accessibilityRole="header">
        {t("aide.ecrire")}
      </Texte>
      {ecrire.isSuccess ? (
        <Message genre="info" texte={`${t("aide.envoye")} ${email.trim()}.`} />
      ) : (
        <>
          <Texte>{t("aide.prudence")}</Texte>
          <Champ
            titre={t("aide.message")}
            value={message}
            onChangeText={setMessage}
            multiline
            textAlignVertical="top"
            maxLength={LONGUEUR_MAXIMUM}
            erreur={essaye && tropCourt ? t("aide.message.erreur") : null}
          />
          <Champ
            titre={t("aide.email")}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            erreur={essaye && sansEmail ? t("aide.email.erreur") : null}
          />
          {ecrire.isError && <Message genre="erreur" texte={messageErreur(ecrire.error)} />}
          <Bouton titre={t("aide.envoyer")} onPress={envoyer} enCours={ecrire.isPending} inactif={!profil} />
        </>
      )}
    </EcranFormulaire>
  );
}
