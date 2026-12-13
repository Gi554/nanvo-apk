import { router } from "expo-router";
import { ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { t } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { LogoAnime } from "@/ui/LogoAnime";
import { useOuverture } from "@/ui/Ouverture";
import { Pagne } from "@/ui/Pagne";
import { Personnage } from "@/ui/Personnage";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

const CARREAUX = 9;

/** Le texte puis les boutons montent pendant que la troupe se lève. */
const arrivee = (rang: number) => FadeInDown.delay(350 + rang * 130).duration(400);

export default function Bienvenue() {
  const { width, height } = useWindowDimensions();
  const marges = useSafeAreaInsets();
  // Sur un écran large ou couché, la troupe ne doit pas repousser les boutons hors de vue.
  const troupe = Math.min(width, height * 0.75);
  const levee = useOuverture((s) => s.levee);
  if (!levee) return <View style={[styles.fond, styles.page]} />;

  return (
    <ScrollView style={styles.fond} contentContainerStyle={styles.page} bounces={false}>
      <View style={[styles.scene, { paddingTop: marges.top + espaces.l }]}>
        <Personnage nom="troupe" largeur={troupe} seLeve />
      </View>
      <Pagne colonnes={CARREAUX} lignes={1} largeur={width} />
      <View style={[styles.contenu, { paddingBottom: marges.bottom + espaces.l }]}>
        <LogoAnime largeur={Math.min(width * 0.5, 220)} pose />
        <Animated.View entering={arrivee(0)} style={styles.textes}>
          <Texte genre="titre" couleur="coton">
            {t("bienvenue.titre")}
          </Texte>
          <Texte genre="texte" couleur="coton">
            {t("bienvenue.texte")}
          </Texte>
        </Animated.View>
        <Animated.View entering={arrivee(1)} style={styles.boutons}>
          <Bouton titre={t("bienvenue.creer")} onPress={() => router.push("/inscription")} />
          <Bouton titre={t("bienvenue.connexion")} genre="discret" onPress={() => router.push("/connexion")} />
        </Animated.View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fond: { backgroundColor: couleurs.bissap },
  page: { flexGrow: 1 },
  scene: { backgroundColor: couleurs.ciel, alignItems: "center", flexGrow: 1, justifyContent: "flex-end" },
  contenu: { padding: espaces.l, gap: espaces.l },
  textes: { gap: espaces.s },
  boutons: { gap: espaces.m },
});
