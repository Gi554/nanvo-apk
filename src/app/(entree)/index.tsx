import { router } from "expo-router";
import { ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { t } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { LogoAnime } from "@/ui/LogoAnime";
import { Pagne } from "@/ui/Pagne";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

const COLONNES = 4;

export default function Bienvenue() {
  const { width, height } = useWindowDimensions();
  const marges = useSafeAreaInsets();
  // Le pagne prend au plus 40 % de la hauteur, pour laisser les boutons visibles sur un petit écran.
  const lignes = Math.max(1, Math.floor((height * 0.4) / (width / COLONNES)));

  return (
    <ScrollView style={styles.fond} contentContainerStyle={[styles.page, { paddingTop: marges.top }]} bounces={false}>
      <Pagne colonnes={COLONNES} lignes={lignes} largeur={width} />
      <View style={[styles.contenu, { paddingBottom: marges.bottom + espaces.l }]}>
        <LogoAnime largeur={Math.min(width * 0.5, 220)} />
        <View style={styles.textes}>
          <Texte genre="titre" couleur="coton">
            {t("bienvenue.titre")}
          </Texte>
          <Texte genre="texte" couleur="coton">
            {t("bienvenue.texte")}
          </Texte>
        </View>
        <View style={styles.boutons}>
          <Bouton titre={t("bienvenue.creer")} onPress={() => router.push("/inscription")} />
          <Bouton titre={t("bienvenue.connexion")} genre="discret" onPress={() => router.push("/connexion")} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fond: { backgroundColor: couleurs.bissap },
  page: { flexGrow: 1 },
  contenu: { flex: 1, padding: espaces.l, paddingTop: espaces.xl, justifyContent: "space-between", gap: espaces.l },
  textes: { gap: espaces.m },
  boutons: { gap: espaces.m },
});
