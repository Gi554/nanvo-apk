import { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { couleurs } from "@/ui/theme";

import { PLACES, piecesDuPanier } from "./panier";

const RACHIDATOU = require("../../../assets/personnages/panier.webp");
const REGARD = require("../../../assets/personnages/panier-regard.webp");
const YEUX_FERMES = require("../../../assets/personnages/panier-yeux-fermes.webp");
const DEVANT = require("../../../assets/personnages/panier-devant.webp");
const PIECE = require("../../../assets/personnages/piece.webp");

// Mesures prises sur l'image d'origine, rachidatou-panier.png.
const SCENE = { largeur: 2048, haut: 60, bas: 1480 };
const CORPS = { x: 400, y: 100, largeur: 1248, hauteur: 1400 };
const VISAGE = { x: 856, y: 304, cote: 360 };
const PAROI = { x: 500, y: 1120, largeur: 1040, hauteur: 380 };
const COTE = 176;

const BOUCLE = 8000;
const REGARDE = [4600, 6800] as const;
const CLIGNE = [1800, REGARDE[0], REGARDE[1]];
const PAUPIERE = 140;

/** Une part payée : la pièce arrive par un côté et se couche dans le panier. */
function Piece({ rang, echelle }: { rang: number; echelle: number }) {
  const immobile = useReducedMotion();
  const vol = useSharedValue(immobile ? 1 : 0);
  const [x, y] = PLACES[rang] ?? PLACES[0];
  const cote = COTE * echelle;
  const depart = (rang % 2 ? SCENE.largeur + COTE : -COTE) - x;

  useEffect(() => {
    if (!immobile) vol.value = withDelay(500 + rang * 240, withTiming(1, { duration: 650, easing: Easing.linear }));
  }, [immobile, rang, vol]);

  const style = useAnimatedStyle(() => {
    const t = vol.value;
    return {
      opacity: t === 0 ? 0 : 1,
      transform: [
        { translateX: depart * echelle * (1 - t) },
        // Une cloche : elle monte un peu, puis tombe de plus en plus vite.
        { translateY: echelle * (-420 * (1 - t) - 1000 * t * (1 - t)) },
        { scaleY: interpolate(t, [0, 0.8, 1], [1, 1, 0.5]) },
        { rotate: `${(1 - t) * (rang % 2 ? 300 : -300)}deg` },
      ],
    };
  });

  return (
    <Animated.View style={[styles.calque, { left: x * echelle - cote / 2, top: y * echelle - cote / 2 }, style]}>
      <Image source={PIECE} style={{ width: cote, height: cote }} fadeDuration={0} />
      <View style={[styles.bord, { borderRadius: cote }]} />
    </Animated.View>
  );
}

type Props = { largeur: number; payees: number; attendues: number };

/** Le panier se remplit avec les parts payées. Décoratif : le compte exact est écrit à côté. */
export function PanierCagnotte({ largeur, payees, attendues }: Props) {
  const echelle = largeur / SCENE.largeur;
  const immobile = useReducedMotion();
  const temps = useSharedValue(0);

  useEffect(() => {
    if (!immobile) temps.value = withRepeat(withTiming(BOUCLE, { duration: BOUCLE, easing: Easing.linear }), -1);
  }, [immobile, temps]);

  const styleSouffle = useAnimatedStyle(() => ({
    transform: [{ scaleY: 1.005 - 0.005 * Math.cos((temps.value / BOUCLE) * Math.PI * 4) }],
  }));
  const styleRegard = useAnimatedStyle(() => ({
    opacity: temps.value > REGARDE[0] && temps.value < REGARDE[1] ? 1 : 0,
  }));
  const styleYeux = useAnimatedStyle(() => ({
    opacity: CLIGNE.some((moment) => Math.abs(temps.value - moment) < PAUPIERE / 2) ? 1 : 0,
  }));

  const placer = ({ x, y, ...taille }: { x: number; y: number; largeur: number; hauteur: number }) => ({
    position: "absolute" as const,
    left: x * echelle,
    top: y * echelle,
    width: taille.largeur * echelle,
    height: taille.hauteur * echelle,
  });
  const visage = placer({ ...VISAGE, largeur: VISAGE.cote, hauteur: VISAGE.cote });

  return (
    <View
      style={[styles.scene, { width: largeur, height: (SCENE.bas - SCENE.haut) * echelle }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View
        style={[
          styles.calque,
          styles.souffle,
          { top: -SCENE.haut * echelle, width: largeur, height: SCENE.bas * echelle },
          styleSouffle,
        ]}
      >
        <Image source={RACHIDATOU} style={placer(CORPS)} fadeDuration={0} />
        <Animated.Image source={REGARD} style={[visage, styleRegard]} fadeDuration={0} />
        <Animated.Image source={YEUX_FERMES} style={[visage, styleYeux]} fadeDuration={0} />
        {Array.from({ length: piecesDuPanier(payees, attendues) }, (_, rang) => (
          <Piece key={rang} rang={rang} echelle={echelle} />
        ))}
        <Image source={DEVANT} style={placer(PAROI)} fadeDuration={0} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { overflow: "hidden", backgroundColor: couleurs.dragee },
  calque: { position: "absolute" },
  // Sans ce trait, les pièces se fondent les unes dans les autres et on ne peut plus les compter.
  bord: { ...StyleSheet.absoluteFill, borderWidth: 1.5, borderColor: couleurs.nuit, opacity: 0.55 },
  souffle: { transformOrigin: "bottom" },
});
