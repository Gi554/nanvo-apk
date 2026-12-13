import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";

import { t } from "@/coeur/textes";

import { HAUTEUR_LETTRE, LARGEUR_MOT, N, PIECE, SUITE } from "./formes";
import { couleurs } from "./theme";

const CADRE = `0 0 ${HAUTEUR_LETTRE} ${HAUTEUR_LETTRE}`;
const REBOND = 420;
const GLISSE = 600;

type LettreProps = { rang: number; x: number; trace: string; echelle: number; immobile: boolean };

function Lettre({ rang, x, trace, echelle, immobile }: LettreProps) {
  const cote = HAUTEUR_LETTRE * echelle;
  const monte = useSharedValue(immobile ? 0 : cote * 1.2);

  useEffect(() => {
    if (immobile) return;
    monte.value = withDelay(
      REBOND + GLISSE + rang * 90,
      withTiming(0, { duration: 480, easing: Easing.out(Easing.back(1.4)) }),
    );
  }, [immobile, monte, rang]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: monte.value }] }));

  return (
    <Animated.View style={[styles.calque, { left: x * echelle, width: cote, height: cote }, style]}>
      <Svg width={cote} height={cote} viewBox={CADRE}>
        <Path d={trace} fill={couleurs.coton} fillRule="evenodd" />
      </Svg>
    </Animated.View>
  );
}

type Props = {
  largeur: number;
  /** Déjà déployé : l'ouverture de l'appli vient de le jouer. */
  pose?: boolean;
};

/** Le symbole prend le relais de l'écran d'ouverture, la pièce saute, puis le nom se déploie. */
export function LogoAnime({ largeur, pose = false }: Props) {
  const immobile = useReducedMotion() || pose;
  const echelle = largeur / LARGEUR_MOT;
  const cote = HAUTEUR_LETTRE * echelle;
  const centre = (largeur - cote) / 2;

  const glisse = useSharedValue(immobile ? 0 : centre);
  const saut = useSharedValue(0);

  useEffect(() => {
    if (immobile) return;
    saut.value = withSequence(
      withTiming(-70 * echelle, { duration: REBOND / 2, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: REBOND / 2, easing: Easing.in(Easing.quad) }),
    );
    glisse.value = withDelay(REBOND, withTiming(0, { duration: GLISSE, easing: Easing.inOut(Easing.cubic) }));
  }, [echelle, glisse, immobile, saut]);

  const styleSymbole = useAnimatedStyle(() => ({ transform: [{ translateX: glisse.value }] }));
  const stylePiece = useAnimatedStyle(() => ({ transform: [{ translateY: saut.value }] }));

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("marque.nom")}
      style={[styles.cadre, { width: largeur, height: cote }]}
    >
      {SUITE.map((lettre, rang) => (
        <Lettre key={lettre.x} rang={rang} echelle={echelle} immobile={immobile} {...lettre} />
      ))}
      <Animated.View style={[styles.calque, { width: cote, height: cote }, styleSymbole]}>
        <Svg width={cote} height={cote} viewBox={CADRE}>
          <Path d={N} fill={couleurs.coton} />
        </Svg>
        <Animated.View style={[styles.calque, stylePiece]}>
          <Svg width={cote} height={cote} viewBox={CADRE}>
            <Circle {...PIECE} fill={couleurs.mais} />
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  cadre: { overflow: "hidden" },
  calque: { position: "absolute", top: 0, left: 0 },
});
