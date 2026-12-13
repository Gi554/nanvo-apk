import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { t } from "@/coeur/textes";

import { Bouton } from "./Bouton";
import { Texte } from "./Texte";
import { couleurs, espaces } from "./theme";

/** Provisoire : remplacé par le vrai écran à l'étape suivante. */
export function EcranAVenir() {
  const marges = useSafeAreaInsets();
  return (
    <View style={[styles.page, { paddingTop: marges.top + espaces.xl, paddingBottom: marges.bottom + espaces.l }]}>
      <View style={styles.textes}>
        <Texte genre="titre" couleur="coton">
          {t("avenir.titre")}
        </Texte>
        <Texte couleur="coton">{t("avenir.texte")}</Texte>
      </View>
      <Bouton titre={t("avenir.retour")} onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: couleurs.bissap, paddingHorizontal: espaces.l, justifyContent: "space-between" },
  textes: { gap: espaces.m },
});
