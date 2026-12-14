import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator } from "react-native";
import { z } from "zod";

import { lireNaissance, mettreEnDate } from "@/coeur/date";
import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { RESEAUX } from "@/fonctionnalites/cotisation/api";
import { useDocuments } from "@/fonctionnalites/identite/hooks";
import type { Profil } from "@/fonctionnalites/session/api";
import { changements, useModifierProfil, useProfil } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { Choix } from "@/ui/Choix";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Ligne } from "@/ui/Ligne";
import { Message } from "@/ui/Message";
import { Panne } from "@/ui/Panne";
import { Texte } from "@/ui/Texte";
import { couleurs } from "@/ui/theme";

const OPTIONS_RESEAU = RESEAUX.map((valeur) => ({ valeur, texte: t(`reseau.${valeur}`) }));

const versProfil = () => (router.canGoBack() ? router.back() : router.replace("/profil"));

/** `verifie` : le nom et la naissance viennent de la pièce validée, seule l'équipe Nanvo les change. */
function Formulaire({ profil, verifie }: { profil: Profil; verifie: boolean }) {
  const [nom, setNom] = useState(profil.full_name ?? "");
  const [activite, setActivite] = useState(profil.profession ?? "");
  const [naissance, setNaissance] = useState(profil.date_naissance?.split("-").reverse().join("/") ?? "");
  const [email, setEmail] = useState(profil.email ?? "");
  const [reseau, setReseau] = useState(profil.reseau_mobile_money);
  const [motDePasse, setMotDePasse] = useState("");
  const [essaye, setEssaye] = useState(false);
  const modifier = useModifierProfil();

  const emailSaisi = email.trim();
  // Le serveur demande le mot de passe pour changer d'e-mail.
  const emailChange = emailSaisi.toLowerCase() !== (profil.email ?? "").toLowerCase();
  const motFaux = modifier.error instanceof ErreurApi && "mot_de_passe" in modifier.error.champs;
  const date = lireNaissance(naissance);
  const fautes = {
    nom: !verifie && nom.trim().length < 2 ? t("champ.nom.erreur") : null,
    naissance: !verifie && naissance && !date ? t("modifier.naissance.erreur") : null,
    email: emailSaisi && !z.email().safeParse(emailSaisi).success ? t("champ.email.erreur") : null,
    motDePasse: emailChange && !motDePasse ? t("champ.motDePasse.vide") : null,
  };
  const montrer = (faute: string | null) => (essaye ? faute : null);

  function enregistrer() {
    setEssaye(true);
    if (modifier.isPending || Object.values(fautes).some(Boolean)) return;
    const modifie = changements(profil, {
      full_name: verifie ? profil.full_name : nom.trim(),
      profession: activite.trim(),
      date_naissance: verifie ? profil.date_naissance : date,
      email: emailChange ? emailSaisi || null : profil.email,
      reseau_mobile_money: reseau,
    });
    if (Object.keys(modifie).length === 0) return versProfil();
    modifier.mutate(emailChange ? { ...modifie, mot_de_passe: motDePasse } : modifie, { onSuccess: versProfil });
  }

  return (
    <>
      {verifie ? (
        <>
          <Ligne nom={t("champ.nom")} valeur={profil.full_name ?? ""} />
          <Ligne nom={t("modifier.naissance")} valeur={naissance} />
          <Texte>{t("modifier.verifie")}</Texte>
        </>
      ) : (
        <Champ
          titre={t("champ.nom")}
          value={nom}
          onChangeText={setNom}
          erreur={montrer(fautes.nom)}
          autoComplete="name"
          autoCapitalize="words"
          maxLength={150}
        />
      )}
      <Champ
        titre={t("modifier.activite")}
        placeholder={t("modifier.activite.exemple")}
        value={activite}
        onChangeText={setActivite}
        maxLength={100}
      />
      {!verifie && (
        <Champ
          titre={t("modifier.naissance")}
          aide={t("modifier.naissance.aide")}
          placeholder={t("modifier.naissance.exemple")}
          value={naissance}
          onChangeText={(texte) => setNaissance(mettreEnDate(texte))}
          erreur={montrer(fautes.naissance)}
          keyboardType="number-pad"
          autoComplete="birthdate-full"
          maxLength={10}
        />
      )}
      <Champ
        titre={t("modifier.email")}
        aide={t("modifier.email.aide")}
        value={email}
        onChangeText={setEmail}
        erreur={montrer(fautes.email)}
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {emailChange && (
        <Champ
          secret
          titre={t("codeRetrait.motDePasse")}
          aide={t("modifier.email.motDePasse")}
          value={motDePasse}
          onChangeText={(texte) => {
            setMotDePasse(texte);
            if (motFaux) modifier.reset();
          }}
          erreur={motFaux ? t("motDePasse.actuel.faux") : montrer(fautes.motDePasse)}
          autoComplete="current-password"
          autoCapitalize="none"
          autoCorrect={false}
        />
      )}
      <Choix titre={t("modifier.reseau")} options={OPTIONS_RESEAU} choisi={reseau} onChoisir={setReseau} />
      {modifier.isError && !motFaux && <Message genre="erreur" texte={messageErreur(modifier.error)} />}
      <Bouton titre={t("modifier.bouton")} onPress={enregistrer} enCours={modifier.isPending} />
    </>
  );
}

export default function ModifierProfil() {
  const profil = useProfil();
  const documents = useDocuments();
  return (
    <EcranFormulaire titre={t("modifier.titre")} personnage="dossou-sourire" onRetour={versProfil}>
      {profil.data ? (
        <Formulaire profil={profil.data} verifie={documents.data?.etat === "validee"} />
      ) : profil.isError ? (
        <Panne erreur={profil.error} onReessayer={() => void profil.refetch()} enCours={profil.isFetching} />
      ) : (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
    </EcranFormulaire>
  );
}
