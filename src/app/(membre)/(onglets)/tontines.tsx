import { router } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { useMesDemandes, useTontines } from "@/fonctionnalites/tontine/hooks";
import { LigneTontine } from "@/fonctionnalites/tontine/LigneTontine";
import { MesDemandes } from "@/fonctionnalites/tontine/MesDemandes";
import { Bouton } from "@/ui/Bouton";
import { EcranOnglet } from "@/ui/EcranOnglet";
import { Message } from "@/ui/Message";
import { Personnage } from "@/ui/Personnage";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

export default function Tontines() {
  const tontines = useTontines();
  const demandes = useMesDemandes();
  const recharger = () => [tontines, demandes].forEach((lecture) => void lecture.refetch());

  return (
    <EcranOnglet
      recharge={tontines.isRefetching}
      onRecharger={recharger}
      haut={
        <View style={styles.haut}>
          <Texte genre="titre" couleur="coton" style={styles.titre} maxFontSizeMultiplier={1.1}>
            {t("tontines.titre")}
          </Texte>
          <Texte couleur="coton">{t("tontines.texte")}</Texte>
        </View>
      }
    >
      {tontines.isPending && (
        <ActivityIndicator accessibilityLabel={t("tontines.chargement")} color={couleurs.bissap} size="large" />
      )}
      {tontines.isError && (
        <>
          <Message genre="erreur" texte={tontines.data ? t("tontines.ancien") : messageErreur(tontines.error)} />
          <Bouton genre="lien" titre={t("commun.reessayer")} onPress={recharger} enCours={tontines.isFetching} />
        </>
      )}
      <MesDemandes />
      {tontines.data?.length === 0 && !demandes.data?.length && (
        <View style={styles.vide}>
          <Personnage nom="troupe" largeur={280} />
          <Texte style={styles.centre}>{t("tontines.vide")}</Texte>
        </View>
      )}
      {!!tontines.data?.length && (
        <View>
          {tontines.data.map((tontine) => (
            <LigneTontine
              key={tontine.id}
              tontine={tontine}
              onPress={() => router.push({ pathname: "/tontine/[id]", params: { id: tontine.id } })}
            />
          ))}
        </View>
      )}
      <View style={styles.haut}>
        <Bouton titre={t("tontines.creer")} onPress={() => router.push("/nouvelle-tontine")} />
        <Bouton genre="lien" titre={t("tontines.rejoindre")} onPress={() => router.push("/rejoindre")} />
      </View>
    </EcranOnglet>
  );
}

const styles = StyleSheet.create({
  haut: { gap: espaces.s },
  titre: { fontSize: 28, lineHeight: 34 },
  vide: { alignItems: "center", gap: espaces.m },
  centre: { textAlign: "center" },
});
