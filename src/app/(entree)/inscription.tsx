import { router } from "expo-router";
import { useRef, useState } from "react";
import { z } from "zod";

import { messageErreur } from "@/coeur/erreurs";
import { lireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import { numeroDejaPris, useInscrire } from "@/fonctionnalites/session/hooks";
import { fauteMotDePasse } from "@/fonctionnalites/session/motDePasse";
import { Bouton } from "@/ui/Bouton";
import { Champ, type RefChamp } from "@/ui/Champ";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";

export default function Inscription() {
  const [nom, setNom] = useState("");
  const [saisie, setSaisie] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [essaye, setEssaye] = useState(false);
  const champTelephone = useRef<RefChamp>(null);
  const champEmail = useRef<RefChamp>(null);
  const champMotDePasse = useRef<RefChamp>(null);
  const inscrire = useInscrire();

  const telephone = lireTelephone(saisie);
  const emailSaisi = email.trim();
  const fautes = {
    nom: nom.trim().length < 2 ? t("champ.nom.erreur") : null,
    telephone: telephone ? null : t("champ.telephone.erreur"),
    email: emailSaisi && !z.email().safeParse(emailSaisi).success ? t("champ.email.erreur") : null,
    motDePasse: fauteMotDePasse(motDePasse),
  };
  const montrer = (faute: string | null) => (essaye ? faute : null);

  function envoyer() {
    setEssaye(true);
    if (inscrire.isPending || !telephone || Object.values(fautes).some(Boolean)) return;
    inscrire.mutate(
      { nom: nom.trim(), telephone, email: emailSaisi || null, motDePasse },
      { onSuccess: () => router.push("/code") },
    );
  }

  return (
    <EcranFormulaire titre={t("inscription.titre")} personnage="senan-sourire">
      <Champ
        titre={t("champ.nom")}
        value={nom}
        onChangeText={setNom}
        erreur={montrer(fautes.nom)}
        autoComplete="name"
        autoCapitalize="words"
        maxLength={150}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => champTelephone.current?.focus()}
      />
      <Champ
        ref={champTelephone}
        titre={t("champ.telephone")}
        prefixe="+229"
        placeholder={t("champ.telephone.exemple")}
        value={saisie}
        onChangeText={setSaisie}
        erreur={montrer(fautes.telephone)}
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={24}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => champEmail.current?.focus()}
      />
      <Champ
        ref={champEmail}
        titre={t("champ.email")}
        aide={t("champ.email.aide")}
        value={email}
        onChangeText={setEmail}
        erreur={montrer(fautes.email)}
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => champMotDePasse.current?.focus()}
      />
      <Champ
        ref={champMotDePasse}
        secret
        titre={t("champ.motDePasse")}
        aide={t("champ.motDePasse.aide")}
        value={motDePasse}
        onChangeText={setMotDePasse}
        erreur={montrer(fautes.motDePasse)}
        autoComplete="new-password"
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={envoyer}
      />
      {inscrire.isError && (
        <Message
          genre="erreur"
          texte={numeroDejaPris(inscrire.error) ? t("inscription.dejaPris") : messageErreur(inscrire.error)}
        />
      )}
      <Bouton titre={t("inscription.bouton")} onPress={envoyer} enCours={inscrire.isPending} />
      <Bouton titre={t("inscription.versConnexion")} genre="lien" onPress={() => router.replace("/connexion")} />
    </EcranFormulaire>
  );
}
