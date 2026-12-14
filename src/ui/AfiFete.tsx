import { useEffect } from "react";
import { Image, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { couleurs, type Couleur } from "./theme";

const ATTEND = require("../../assets/personnages/afi-attend.webp");
const FETE = require("../../assets/personnages/afi-fete.webp");
const PIECE = require("../../assets/personnages/piece.webp");

// Mesures prises sur l'image d'origine, afi-fete.png, depuis le coin du cadre des deux poses.
const AFI = { largeur: 1250, hauteur: 1748 };
const LEVEE = { x: 624, y: 26, cote: 450 };
const MAINS = { y: 940, echelle: 0.7 };
/** De la pièce levée jusqu'à la taille : le bas de l'image reste caché, il sert de réserve pour le saut. */
const VISIBLE = 1650;
const AU_DESSUS = LEVEE.cote / 2 - LEVEE.y;

// Le film, en millisecondes.
const TOMBE = 350;
const ATTRAPE = 850;
const SAUTE = 1000;
const RETOMBE = 1420;
const FIN = 3000;

const CONFETTIS = 30;
const TEINTES: readonly Couleur[] = ["mais", "dragee", "ciel", "coton", "palme"];
/** Place jouée d'avance, toujours la même : un nombre entre 0 et 1 pour chaque confetti. */
const hasard = (rang: number, graine: number) => Math.abs(Math.sin(rang * 12.9 + graine * 78.2) * 43758.5) % 1;

type ConfettiProps = { rang: number; temps: SharedValue<number>; hauteur: number };

function Confetti({ rang, temps, hauteur }: ConfettiProps) {
  const cote = 8 + hasard(rang, 1) * 6;
  const loin = (hasard(rang, 2) - 0.5) * hauteur * 1.4;
  const haut = -hauteur * (0.05 + hasard(rang, 3) * 0.4);
  const bas = hauteur * (0.25 + hasard(rang, 6) * 0.45);
  const depart = SAUTE + 80 + hasard(rang, 4) * 250;
  const arrivee = FIN - hasard(rang, 7) * 700;
  const tours = 200 + hasard(rang, 5) * 500;

  const style = useAnimatedStyle(() => {
    const t = interpolate(temps.value, [depart, arrivee], [0, 1], "clamp");
    return {
      opacity: t === 0 ? 0 : interpolate(t, [0.75, 1], [1, 0], "clamp"),
      transform: [
        { translateX: loin * (1 - (1 - t) ** 3) },
        { translateY: interpolate(t, [0, 0.12, 0.28, 1], [0, haut * 0.8, haut, bas]) },
        { rotate: `${t * tours}deg` },
      ],
    };
  });

  // Les formes du pagne : le rond, le demi-cercle et le quart de soleil.
  const forme = [
    { borderRadius: cote },
    { height: cote / 2, borderTopLeftRadius: cote, borderTopRightRadius: cote },
    { borderBottomRightRadius: cote },
  ][rang % 3];

  return (
    <Animated.View
      style={[
        styles.confetti,
        { top: hauteur * 0.3, width: cote, height: cote },
        { backgroundColor: couleurs[TEINTES[rang % TEINTES.length] ?? "mais"] },
        forme,
        style,
      ]}
    />
  );
}

/** Afi attrape la pièce et la lève. Joué une fois, décoratif : la réussite est écrite juste en dessous. */
export function AfiFete() {
  const hauteur = Math.min(useWindowDimensions().height * 0.36, 290);
  const echelle = hauteur / VISIBLE;
  const immobile = useReducedMotion();
  const temps = useSharedValue(immobile ? FIN : 0);

  useEffect(() => {
    if (!immobile) temps.value = withTiming(FIN, { duration: FIN, easing: Easing.linear });
  }, [immobile, temps]);

  const saut = hauteur * 0.12;
  const largeurAfi = AFI.largeur * echelle;
  const hauteurAfi = AFI.hauteur * echelle;
  const image = { width: largeurAfi, height: hauteurAfi };
  const piece = LEVEE.cote * echelle;

  // Elle fléchit sous la pièce, saute en la levant, puis fait un second petit bond.
  const styleAfi = useAnimatedStyle(() => {
    const t = temps.value;
    const fin = RETOMBE + 120;
    return {
      transform: [
        { translateY: hauteur * interpolate(t, [0, 320], [1, 0], "clamp") ** 2 },
        {
          translateY:
            t < RETOMBE
              ? -saut * Math.sin(Math.PI * interpolate(t, [SAUTE, RETOMBE], [0, 1], "clamp"))
              : -saut * 0.45 * Math.sin(Math.PI * interpolate(t, [fin, fin + 300], [0, 1], "clamp")),
        },
        {
          scaleY: interpolate(
            t,
            [ATTRAPE, ATTRAPE + 80, SAUTE, SAUTE + 120, RETOMBE, RETOMBE + 60, fin, fin + 300, fin + 360, fin + 460],
            [1, 0.94, 0.92, 1.03, 1, 0.95, 1, 1, 0.98, 1],
            "clamp",
          ),
        },
      ],
    };
  });
  const styleAttend = useAnimatedStyle(() => ({ opacity: temps.value < SAUTE + 40 ? 1 : 0 }));
  const styleFete = useAnimatedStyle(() => ({ opacity: temps.value < SAUTE + 40 ? 0 : 1 }));
  const stylePiece = useAnimatedStyle(() => {
    const t = temps.value;
    const chute = interpolate(t, [TOMBE, ATTRAPE], [0, 1], "clamp") ** 2;
    const levee = interpolate(t, [SAUTE, SAUTE + 160], [0, 1], "clamp");
    const mains = (MAINS.y - LEVEE.y) * echelle;
    return {
      opacity: t < TOMBE ? 0 : 1,
      transform: [
        { translateY: levee > 0 ? mains * (1 - levee) : mains - (mains + hauteur * 0.6) * (1 - chute) },
        { scale: MAINS.echelle + (1 - MAINS.echelle) * levee },
        // Elle tourne sur elle-même en tombant, et arrive de face.
        { scaleX: Math.cos(Math.PI * 3 * (1 - chute)) },
      ],
    };
  });

  return (
    <View style={{ height: hauteur }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View
        style={[
          styles.arche,
          {
            width: hauteur * 0.94,
            height: hauteur * 0.8,
            borderTopLeftRadius: hauteur * 0.47,
            borderTopRightRadius: hauteur * 0.47,
          },
        ]}
      />
      <View style={styles.cadre} pointerEvents="none">
        <Animated.View
          style={[
            styles.afi,
            image,
            { bottom: -(hauteurAfi + AU_DESSUS * echelle - hauteur), marginLeft: -largeurAfi / 2 },
            styleAfi,
          ]}
        >
          <Animated.Image source={ATTEND} style={[styles.calque, image, styleAttend]} fadeDuration={0} />
          <Animated.View
            style={[
              styles.calque,
              { left: LEVEE.x * echelle - piece / 2, top: LEVEE.y * echelle - piece / 2 },
              stylePiece,
            ]}
          >
            <Image source={PIECE} style={{ width: piece, height: piece }} fadeDuration={0} />
          </Animated.View>
          <Animated.Image source={FETE} style={[styles.calque, image, styleFete]} fadeDuration={0} />
        </Animated.View>
        <View style={[styles.calque, styles.pluie, { height: hauteur }]}>
          {Array.from({ length: CONFETTIS }, (_, rang) => (
            <Confetti key={rang} rang={rang} temps={temps} hauteur={hauteur} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  arche: {
    position: "absolute",
    bottom: 0,
    alignSelf: "center",
    backgroundColor: couleurs.ciel,
  },
  // Monte plus haut que la scène : la pièce tombe du bord de l'écran.
  cadre: { position: "absolute", top: -120, left: -24, right: -24, bottom: 0, overflow: "hidden" },
  afi: { position: "absolute", left: "50%", transformOrigin: "bottom" },
  calque: { position: "absolute" },
  pluie: { left: 0, right: 0, bottom: 0, alignItems: "center" },
  confetti: { position: "absolute" },
});
