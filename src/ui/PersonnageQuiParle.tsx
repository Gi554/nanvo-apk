import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";

import { Personnage, type NomPersonnage } from "./Personnage";
import { Texte } from "./Texte";
import { couleurs, espaces } from "./theme";

/** Place d'une bulle de deux lignes, gardée d'avance : rien ne bouge quand la phrase arrive. */
const BULLE = 84;

type Props = { nom: NomPersonnage; largeur: number; titre: string; phrases: readonly string[]; aide: string;
  /** Hauteur du bas qui passe derrière autre chose : la bulle reste au-dessus. */
  cache: number;
};

/** Un personnage et sa bulle. Le toucher le fait sauter et dire la phrase suivante. */
export function PersonnageQuiParle({ nom, largeur, titre, phrases, aide, cache }: Props) {
  const immobile = useReducedMotion();
  const [rang, setRang] = useState(0);
  const saut = useSharedValue(0);
  const phrase = phrases[rang % Math.max(1, phrases.length)];
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: saut.value }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={phrase ? `${titre}. ${phrase}` : titre}
      accessibilityHint={phrases.length > 1 ? aide : undefined}
      accessibilityLiveRegion="polite"
      onPress={() => {
        setRang(rang + 1);
        if (immobile) return;
        saut.set(
          withSequence(
            withTiming(-16, { duration: 150, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 260, easing: Easing.out(Easing.bounce) }),
          ),
        );
      }}
      style={styles.rangee}
    >
      <View style={[styles.place, { paddingBottom: cache + espaces.s, minHeight: cache + espaces.s + BULLE }]}>
        <Animated.View entering={ZoomIn.delay(900).duration(260)} style={styles.bulle}>
          <View style={styles.pointe} />
          <Texte genre="fort" maxFontSizeMultiplier={1.15}>
            {titre}
          </Texte>
          {phrase && (
            <Texte style={styles.phrase} maxFontSizeMultiplier={1.15}>
              {phrase}
            </Texte>
          )}
        </Animated.View>
      </View>
      <Animated.View style={style}>
        <Personnage nom={nom} largeur={largeur} seLeve />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rangee: { flexDirection: "row", alignItems: "flex-end" },
  place: { flex: 1, minWidth: 0, alignItems: "flex-end", marginRight: -espaces.xl },
  bulle: { backgroundColor: couleurs.coton, borderRadius: 16, paddingHorizontal: 12, paddingVertical: espaces.s },
  pointe: {
    position: "absolute",
    right: -6,
    bottom: 18,
    width: 16,
    height: 16,
    backgroundColor: couleurs.coton,
    transform: [{ rotate: "45deg" }],
  },
  phrase: { fontSize: 16, lineHeight: 21 },
});
