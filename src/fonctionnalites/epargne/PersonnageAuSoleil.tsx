import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { t } from "@/coeur/textes";
import { Personnage, type NomPersonnage } from "@/ui/Personnage";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

type Props = { nom: NomPersonnage; hauteur: number; phrases: readonly string[] };

/** Le soleil se lève derrière la personne du jour. La toucher la fait sauter et dire la phrase suivante. */
export function PersonnageAuSoleil({ nom, hauteur, phrases }: Props) {
  const immobile = useReducedMotion();
  const [rang, setRang] = useState(0);
  const rayon = hauteur * 0.8;
  const lever = useSharedValue(immobile ? 0 : rayon);
  const saut = useSharedValue(0);
  const phrase = phrases[rang % Math.max(1, phrases.length)] ?? "";

  useEffect(() => {
    if (!immobile) lever.value = withTiming(0, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [immobile, lever]);

  const styleSoleil = useAnimatedStyle(() => ({ transform: [{ translateY: lever.value }] }));
  const styleSaut = useAnimatedStyle(() => ({ transform: [{ translateY: saut.value }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={phrase}
      accessibilityHint={phrases.length > 1 ? t("accueil.autrePhrase") : undefined}
      accessibilityLiveRegion="polite"
      onPress={() => {
        setRang(rang + 1);
        if (immobile) return;
        saut.set(
          withSequence(
            withTiming(-12, { duration: 150, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 260, easing: Easing.out(Easing.bounce) }),
          ),
        );
      }}
      style={styles.bloc}
    >
      <View style={styles.place}>
        <Texte couleur="coton" style={styles.phrase} maxFontSizeMultiplier={1.3}>
          {phrase}
        </Texte>
      </View>
      <View style={styles.scene}>
        <View style={[styles.horizon, { width: rayon * 2, height: rayon }]}>
          <Animated.View
            style={[
              styles.soleil,
              { height: rayon, borderTopLeftRadius: rayon, borderTopRightRadius: rayon },
              styleSoleil,
            ]}
          />
        </View>
        <Animated.View style={styleSaut}>
          <Personnage nom={nom} largeur={hauteur * Personnage.forme(nom)} seLeve />
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bloc: { alignSelf: "stretch", gap: espaces.m },
  // La place de deux lignes est gardée : rien ne bouge quand la phrase change.
  place: { minHeight: 50, justifyContent: "center" },
  // Assez étroite pour couper en deux lignes équilibrées, sans laisser un mot seul.
  phrase: { textAlign: "center", maxWidth: 270, alignSelf: "center" },
  scene: { alignItems: "center", justifyContent: "flex-end", overflow: "hidden" },
  horizon: { position: "absolute", bottom: 0, overflow: "hidden" },
  soleil: { backgroundColor: couleurs.mais },
});
