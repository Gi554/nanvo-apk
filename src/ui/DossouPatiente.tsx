import { useEffect } from "react";
import { Image, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { ArcheEtPiece } from "./ArcheEtPiece";
import { couleurs, espaces } from "./theme";

const DOSSOU = require("../../assets/personnages/dossou.webp");
const REGARD = require("../../assets/personnages/dossou-regard.webp");
const YEUX_FERMES = require("../../assets/personnages/dossou-yeux-fermes.webp");
const TELEPHONE = require("../../assets/personnages/telephone.webp");

// Mesures prises sur l'image d'origine, dossou-patiente.png, depuis le coin du cadre.
const SCENE = { largeur: 2048, hauteur: 1400 };
const VISAGE = { x: 384, y: 176, cote: 352 };
const ETABLI = 1182;
const TEL = { x: 1362, y: 1210, largeur: 630, hauteur: 163 };
const ARCHE = { x: 1677, cote: 430 };

// Une boucle calme, en millisecondes.
const BOUCLE = 8000;
const REGARDE = [3300, 5000] as const;
/** Il cligne aussi quand ses yeux changent de direction : le passage ne se voit pas. */
const CLIGNE = [1400, REGARDE[0], REGARDE[1], 6900];
const PAUPIERE = 140;
const VIBRE = 500;

/** Un point du code secret, tapé puis effacé à chaque tour. */
function Point({ rang, temps, taille }: { rang: number; temps: SharedValue<number>; taille: number }) {
  const style = useAnimatedStyle(() => {
    const t = temps.value % (BOUCLE / 2);
    return { opacity: temps.value === 0 || (t > 1300 + rang * 450 && t < 3700) ? 1 : 0.2 };
  });
  return (
    <Animated.View style={[styles.point, { width: taille, height: taille * 0.55, borderRadius: taille }, style]} />
  );
}

/** Dossou surveille son téléphone pendant l'attente. Décoratif : ce qu'il faut faire est écrit juste en dessous. */
export function DossouPatiente() {
  const ecran = useWindowDimensions();
  const largeur = Math.min(ecran.width - espaces.l * 2, ecran.height * 0.5, 420);
  const echelle = largeur / SCENE.largeur;
  const hauteur = SCENE.hauteur * echelle;
  const immobile = useReducedMotion();
  const temps = useSharedValue(0);

  useEffect(() => {
    if (!immobile) temps.value = withRepeat(withTiming(BOUCLE, { duration: BOUCLE, easing: Easing.linear }), -1);
  }, [immobile, temps]);

  // La respiration part de l'établi : le bois ne bouge pas, la tête monte à peine.
  const styleSouffle = useAnimatedStyle(() => ({
    transform: [{ scaleY: 1.006 - 0.006 * Math.cos((temps.value / BOUCLE) * Math.PI * 4) }],
  }));
  const styleRegard = useAnimatedStyle(() => ({
    opacity: temps.value > REGARDE[0] && temps.value < REGARDE[1] ? 1 : 0,
  }));
  const styleYeux = useAnimatedStyle(() => ({
    opacity: CLIGNE.some((moment) => Math.abs(temps.value - moment) < PAUPIERE / 2) ? 1 : 0,
  }));
  const styleTelephone = useAnimatedStyle(() => {
    const t = temps.value % (BOUCLE / 2);
    const force = interpolate(t, [VIBRE, VIBRE + 60, VIBRE + 500, VIBRE + 600], [0, 1, 1, 0], "clamp");
    return { transform: [{ translateX: force * 1.6 * Math.sin(t / 9) }] };
  });
  const styleOnde = useAnimatedStyle(() => {
    const t = interpolate(temps.value % (BOUCLE / 2), [VIBRE, VIBRE + 900], [0, 1], "clamp");
    return { opacity: t === 0 ? 0 : 0.7 * (1 - t), transform: [{ scale: 0.9 + 0.5 * t }] };
  });

  const visage = {
    left: VISAGE.x * echelle,
    top: VISAGE.y * echelle,
    width: VISAGE.cote * echelle,
    height: VISAGE.cote * echelle,
  };
  const telephone = { width: TEL.largeur * echelle, height: TEL.hauteur * echelle };
  const arche = ARCHE.cote * echelle;

  return (
    <View
      style={[styles.scene, { width: largeur, height: hauteur }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.calque, { left: ARCHE.x * echelle - arche / 2, top: ETABLI * echelle - arche }]}>
        <ArcheEtPiece taille={arche} arche="bissap" piece="mais" />
      </View>
      <Animated.View style={[styles.calque, styles.souffle, { width: largeur, height: hauteur }, styleSouffle]}>
        <Image source={DOSSOU} style={{ width: largeur, height: hauteur }} fadeDuration={0} />
        <Animated.Image source={REGARD} style={[styles.calque, visage, styleRegard]} fadeDuration={0} />
        <Animated.Image source={YEUX_FERMES} style={[styles.calque, visage, styleYeux]} fadeDuration={0} />
      </Animated.View>
      <View style={[styles.calque, { left: TEL.x * echelle, top: TEL.y * echelle }, telephone]}>
        <Animated.View style={[styles.calque, styles.onde, telephone, styleOnde]} />
        <Animated.View style={[telephone, styleTelephone]}>
          <Image source={TELEPHONE} style={telephone} fadeDuration={0} />
          <View style={styles.code}>
            {[0, 1, 2, 3].map((rang) => (
              <Point key={rang} rang={rang} temps={temps} taille={telephone.width * 0.085} />
            ))}
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { alignSelf: "center", overflow: "hidden", borderRadius: 24, backgroundColor: couleurs.ciel },
  calque: { position: "absolute" },
  souffle: { transformOrigin: "bottom" },
  onde: { borderRadius: 999, backgroundColor: couleurs.mais },
  code: {
    ...StyleSheet.absoluteFill,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  point: { backgroundColor: couleurs.nuit },
});
