import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { ecrireMontant, lireMontant, type Montant } from "@/coeur/montant";
import { ecrireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import { MONTANT_MINIMUM, PaiementIncertain, RESEAUX, type Reseau } from "@/fonctionnalites/cotisation/api";
import { usePoserPiece } from "@/fonctionnalites/cotisation/hooks";
import { usePieces } from "@/fonctionnalites/epargne/hooks";
import { useProfil } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { Choix } from "@/ui/Choix";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { GrandMontant } from "@/ui/GrandMontant";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

const MONTANTS = [100, 200, 500, 1000, 2000, 5000].map(lireMontant);
const OPTIONS_MONTANT = MONTANTS.map((valeur) => ({ valeur, texte: ecrireMontant(valeur) }));
const OPTIONS_RESEAU = RESEAUX.map((valeur) => ({ valeur, texte: t(`reseau.${valeur}`) }));

function Ligne({ nom, valeur }: { nom: string; valeur: string }) {
  return (
    <View accessible style={styles.ligne}>
      <Texte>{nom}</Texte>
      <Texte genre="fort">{valeur}</Texte>
    </View>
  );
}

export default function Poser() {
  const profil = useProfil();
  const pieces = usePieces();
  const { poser, enCours, erreur } = usePoserPiece();
  const [montant, setMontant] = useState<Montant | null>(null);
  const [autre, setAutre] = useState("");
  const [reseauChoisi, setReseau] = useState<Reseau | null>(null);
  const [essaye, setEssaye] = useState(false);
  const [verification, setVerification] = useState(false);

  const reseau = reseauChoisi ?? profil.data?.reseau_mobile_money ?? null;
  const valable = montant !== null && montant >= MONTANT_MINIMUM;

  function ecrireAutre(texte: string) {
    const chiffres = texte.replace(/\D/g, "").slice(0, 7);
    setAutre(chiffres);
    setMontant(chiffres ? lireMontant(chiffres) : null);
  }

  if (!profil.data) {
    return (
      <EcranFormulaire titre={t("poser.titre")} personnage="rachidatou-sourire">
        {profil.isError ? (
          <>
            <Message genre="erreur" texte={messageErreur(profil.error)} />
            <Bouton titre={t("commun.reessayer")} onPress={() => void profil.refetch()} enCours={profil.isFetching} />
          </>
        ) : (
          <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
        )}
      </EcranFormulaire>
    );
  }

  if (verification && valable && reseau) {
    return (
      <EcranFormulaire titre={t("poser.verifier")} personnage="dossou-sourire" onRetour={() => setVerification(false)}>
        {erreur && !enCours && (
          <Message
            genre="erreur"
            texte={erreur instanceof PaiementIncertain ? t("poser.incertain") : messageErreur(erreur)}
          />
        )}
        {enCours && <Message genre="info" texte={t("poser.envoi")} />}
        <GrandMontant montant={montant} couleur="nuit" />
        <View>
          <Ligne nom={t("poser.numero")} valeur={ecrireTelephone(profil.data.phone)} />
          <Ligne nom={t("poser.reseau")} valeur={t(`reseau.${reseau}`)} />
          <Ligne nom={t("poser.pour")} valeur={t("piece.epargne")} />
        </View>
        <Texte>{t("poser.explication")}</Texte>
        <Bouton
          titre={`${t("poser.bouton")} ${ecrireMontant(montant)}`}
          enCours={enCours}
          onPress={() =>
            poser(
              { montant, reseau },
              { onSuccess: (id) => router.replace({ pathname: "/paiement/[id]", params: { id } }) },
            )
          }
        />
      </EcranFormulaire>
    );
  }

  return (
    <EcranFormulaire titre={t("poser.titre")} personnage="rachidatou-sourire">
      {pieces.data?.some((piece) => piece.etat === "attente" && piece.tontine === null) && (
        <Message genre="info" texte={t("poser.dejaEnAttente")} />
      )}
      <Choix
        titre={t("poser.combien")}
        options={OPTIONS_MONTANT}
        choisi={autre ? null : montant}
        onChoisir={(valeur) => {
          setAutre("");
          setMontant(lireMontant(valeur));
        }}
      />
      <Champ
        titre={t("poser.autre")}
        value={autre}
        onChangeText={ecrireAutre}
        keyboardType="number-pad"
        erreur={essaye && !valable ? t("poser.minimum") : null}
      />
      <Choix titre={t("poser.avec")} options={OPTIONS_RESEAU} choisi={reseau} onChoisir={setReseau} />
      {essaye && !reseau && <Message genre="erreur" texte={t("poser.sansReseau")} />}
      <Bouton
        titre={t("poser.continuer")}
        onPress={() => {
          setEssaye(true);
          if (valable && reseau) setVerification(true);
        }}
      />
    </EcranFormulaire>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: espaces.s,
    paddingVertical: espaces.m,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.dragee,
  },
});
