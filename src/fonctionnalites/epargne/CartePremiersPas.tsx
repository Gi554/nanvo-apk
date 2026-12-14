import { router, type Href } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { t } from "@/coeur/textes";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

import type { Pas } from "./premiersPas";

const VERS: Record<Pas["nom"], Href> = { piece: "/poser", objectif: "/nouvel-objectif", rappel: "/rappel" };

/** Trois pièces à remplir pour bien commencer. La carte disparaît ensuite. */
export function CartePremiersPas({ pas }: { pas: Pas[] }) {
  return (
    <View style={styles.carte}>
      <Texte genre="fort" accessibilityRole="header">
        {t("premiersPas.titre")}
      </Texte>
      {pas.map(({ nom, fait }) => (
        <Pressable
          key={nom}
          accessibilityRole="button"
          accessibilityState={{ checked: fait, disabled: fait }}
          accessibilityLabel={`${t(`premiersPas.${nom}`)}, ${t(fait ? "premiersPas.fait" : "premiersPas.aFaire")}`}
          disabled={fait}
          onPress={() => router.push(VERS[nom])}
          style={({ pressed }) => [styles.ligne, pressed && styles.appuye]}
        >
          <Svg width={32} height={32} viewBox="0 0 32 32">
            <Circle cx={16} cy={16} r={14.5} fill={fait ? couleurs.mais : couleurs.coton} stroke={couleurs.nuit} strokeWidth={2} />
            {fait && <Path d="M9.5 16.5L14 21L22.5 11.5" stroke={couleurs.nuit} strokeWidth={3} fill="none" />}
          </Svg>
          <Texte genre={fait ? "texte" : "fort"} style={styles.nom}>
            {t(`premiersPas.${nom}`)}
          </Texte>
          {!fait && (
            <Svg width={20} height={20} viewBox="0 0 24 24">
              <Path d="M9 4L17 12L9 20" stroke={couleurs.bissap} strokeWidth={3} fill="none" />
            </Svg>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { backgroundColor: couleurs.dragee, borderRadius: 24, padding: espaces.m, gap: espaces.xs },
  ligne: { flexDirection: "row", alignItems: "center", gap: espaces.m, minHeight: 52 },
  nom: { flex: 1, minWidth: 0 },
  appuye: { opacity: 0.7 },
});
