import { useEffect, useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { create } from "zustand";

import { t } from "@/coeur/textes";

import { LogoAnime } from "./LogoAnime";
import { Pagne } from "./Pagne";
import { couleurs } from "./theme";

/** Vrai dès que le rideau se lève : les écrans dessous lancent alors leur propre entrée. */
export const useOuverture = create<{ levee: boolean }>(() => ({ levee: false }));
const lever = () => useOuverture.setState({ levee: true });

const COLONNES = 7;
/** Le logo finit de se déployer à peu près ici. Au-delà, on ferait attendre le membre. */
const DUREE = 1900;
const LEVER = 480;

function Piece({ rang, cote, hauteur }: { rang: number; cote: number; hauteur: number }) {
  const chute = useSharedValue(-hauteur);
  useEffect(() => {
    chute.value = withDelay(150 + rang * 130, withTiming(0, { duration: 850, easing: Easing.out(Easing.bounce) }));
  }, [chute, rang]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: chute.value }] }));
  return (
    <Animated.View style={[{ width: cote, height: cote, padding: cote * 0.14 }, style]}>
      <View style={styles.piece} />
    </Animated.View>
  );
}

/**
 * L'ouverture de l'appli : le logo prend le relais de l'écran de démarrage,
 * sept pièces tombent, une par jour, puis le rideau se lève. Une seule fois par
 * lancement. Un toucher la passe, et elle ne se joue pas si le téléphone
 * demande moins d'animations.
 */
export function Ouverture() {
  const immobile = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const levee = useOuverture((s) => s.levee);
  const [partie, setPartie] = useState(false);
  const rideau = useSharedValue(0);

  useEffect(() => {
    const fin = setTimeout(lever, immobile ? 0 : DUREE);
    return () => clearTimeout(fin);
  }, [immobile]);

  useEffect(() => {
    if (!levee) return;
    rideau.value = withTiming(-height * 1.1, { duration: LEVER, easing: Easing.in(Easing.cubic) });
    const fin = setTimeout(() => setPartie(true), LEVER);
    return () => clearTimeout(fin);
  }, [height, levee, rideau]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: rideau.value }] }));
  if (partie || immobile) return null;

  const cote = width / COLONNES;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Pressable accessibilityLabel={t("ouverture.passer")} onPress={lever} style={styles.fond}>
        <View style={styles.logo}>
          <LogoAnime largeur={Math.min(width * 0.66, 300)} />
        </View>
        <View style={styles.pieces}>
          {Array.from({ length: COLONNES }, (_, rang) => (
            <Piece key={rang} rang={rang} cote={cote} hauteur={height} />
          ))}
        </View>
        <Pagne colonnes={COLONNES} lignes={1} largeur={width} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: couleurs.bissap },
  logo: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  pieces: { flex: 1, flexDirection: "row", alignItems: "flex-end" },
  piece: { flex: 1, borderRadius: 999, backgroundColor: couleurs.mais, borderWidth: 2, borderColor: couleurs.nuit },
});
