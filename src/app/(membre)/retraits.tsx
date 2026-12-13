import { router } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { ecrireDate } from "@/coeur/date";
import { messageErreur } from "@/coeur/erreurs";
import { ecrireMontant } from "@/coeur/montant";
import { ecrireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import type { Retrait } from "@/fonctionnalites/retrait/api";
import { useAnnulerRetrait, useRetraits } from "@/fonctionnalites/retrait/hooks";
import { Bouton } from "@/ui/Bouton";
import { Confirmer } from "@/ui/Confirmer";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces, type Couleur } from "@/ui/theme";

const FOND: Record<Retrait["etat"], Couleur> = {
  demande: "ciel",
  envoi: "ciel",
  recu: "mais",
  bloque: "dragee",
  refuse: "dragee",
  annule: "coton",
};

function Carte({ retrait }: { retrait: Retrait }) {
  const annuler = useAnnulerRetrait();
  return (
    <View style={styles.carte}>
      <View accessible style={styles.ligne}>
        <View style={[styles.piece, { backgroundColor: couleurs[FOND[retrait.etat]] }]} />
        <View style={styles.milieu}>
          <Texte genre="fort">{ecrireMontant(retrait.recu)}</Texte>
          <Texte style={styles.petit}>{ecrireDate(retrait.jour)}</Texte>
          <Texte style={styles.petit}>
            {t("retraits.vers")} {ecrireTelephone(retrait.telephone)}
          </Texte>
          {retrait.retenue > 0 && (
            <Texte style={styles.petit}>
              {t("retraits.sorti")} {ecrireMontant(retrait.montant)}, {t("retraits.retenue")}{" "}
              {ecrireMontant(retrait.retenue)}
            </Texte>
          )}
        </View>
      </View>
      <Texte>{t(`retraits.${retrait.etat}`)}</Texte>
      {retrait.motif && (
        <Texte>
          {t("retraits.motif")} {retrait.motif}
        </Texte>
      )}
      {annuler.isError && <Message genre="erreur" texte={messageErreur(annuler.error)} />}
      {retrait.etat === "demande" && (
        <Confirmer
          titre={t("retraits.annuler")}
          question={t("retraits.annuler.question")}
          oui={t("retraits.annuler.oui")}
          enCours={annuler.isPending}
          onConfirmer={() => annuler.mutate(retrait.id)}
        />
      )}
    </View>
  );
}

export default function Retraits() {
  const { data, error, isFetching, isRefetching, refetch } = useRetraits();
  return (
    <EcranFormulaire
      titre={t("retraits.titre")}
      personnage="koffi-sourire"
      onRetour={() => (router.canGoBack() ? router.back() : router.replace("/accueil"))}
      recharge={isRefetching}
      onRecharger={() => void refetch()}
    >
      {error && (
        <>
          <Message genre="erreur" texte={data ? t("tontines.ancien") : messageErreur(error)} />
          <Bouton genre="lien" titre={t("commun.reessayer")} onPress={() => void refetch()} enCours={isFetching} />
        </>
      )}
      {!data && !error && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {data?.length === 0 && <Texte>{t("retraits.vide")}</Texte>}
      {data?.map((retrait) => <Carte key={retrait.id} retrait={retrait} />)}
    </EcranFormulaire>
  );
}

const styles = StyleSheet.create({
  carte: { gap: espaces.s, paddingBottom: espaces.m, borderBottomWidth: 1, borderBottomColor: couleurs.dragee },
  ligne: { flexDirection: "row", alignItems: "flex-start", gap: espaces.m },
  piece: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: couleurs.nuit },
  milieu: { flex: 1, minWidth: 0 },
  petit: { fontSize: 16, lineHeight: 22 },
});
