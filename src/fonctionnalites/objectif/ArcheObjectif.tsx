import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, ZoomIn } from "react-native-reanimated";

import { Cadenas, DessinObjectif, FOND_GENRE } from "@/ui/DessinObjectif";
import { couleurs } from "@/ui/theme";

import type { Objectif } from "./api";

type Props = { objectif: Pick<Objectif, "genre" | "part" | "coffre">; largeur: number; rang?: number };

/** Une petite arche qui se remplit de bas en haut. Le cadenas dit que l'argent ne sort pas. */
export function ArcheObjectif({ objectif: { genre, part, coffre }, largeur, rang = 0 }: Props) {
  const immobile = useReducedMotion();
  const hauteur = largeur * 1.12;
  const niveau = useSharedValue(immobile ? part : 0);

  useEffect(() => {
    niveau.value = immobile
      ? part
      : withDelay(300 + rang * 120, withTiming(part, { duration: 900, easing: Easing.out(Easing.cubic) }));
  }, [immobile, niveau, part, rang]);

  const style = useAnimatedStyle(() => ({ height: hauteur * niveau.value }));

  return (
    <View style={{ width: largeur, height: hauteur }}>
      <View
        style={[
          styles.arche,
          { backgroundColor: couleurs[FOND_GENRE[genre]], borderTopLeftRadius: largeur / 2, borderTopRightRadius: largeur / 2 },
        ]}
      >
        <Animated.View style={[styles.niveau, style]} />
        <View>
          <DessinObjectif genre={genre} taille={largeur * 0.52} />
        </View>
      </View>
      {coffre && (
        <Animated.View entering={ZoomIn.delay(immobile ? 0 : 500).duration(260)} style={styles.cadenas}>
          <Cadenas taille={largeur * 0.4} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  arche: {
    flex: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderWidth: 2,
    borderColor: couleurs.nuit,
  },
  niveau: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: couleurs.palme },
  cadenas: { position: "absolute", right: -6, bottom: -6 },
});
