import { useIsFocused } from "expo-router";
import { memo, useEffect } from "react";
import { Image, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";

import { couleurs, espaces } from "./theme";

// Mesures prises sur l'image d'origine, koffi-roule.png, depuis le coin du sujet.
const SUJET = { largeur: 1306, hauteur: 1213 };
const MOTO = {
  source: require("../../assets/personnages/koffi-moto.webp"),
  x: -3,
  y: -4,
  largeur: 1232,
  hauteur: 1116,
};
const ROUE = {
  source: require("../../assets/personnages/roue-moto.webp"),
  cote: 404,
  y: 1012,
  arriere: 261,
  avant: 1105,
};
const POT = { x: 0, y: 1012 };

const LARGEUR_MAX = 420;
const TOUR = 1100;
const FUMEE = 900;
const ROUTE = 34;
const { bissap, coton, dragee, mais, nuit, palme } = couleurs;

const Palmier = ({ x, taille }: { x: number; taille: number }) => (
  <G transform={`translate(${x} 100) scale(${taille})`}>
    <Path d="M-3 0Q4 -34 0 -62" stroke={nuit} strokeWidth={5} strokeLinecap="round" fill="none" />
    <Path
      d="M0 -62Q-16 -84 -34 -56Q-16 -68 0 -62Q16 -84 34 -56Q16 -68 0 -62Q-24 -66 -24 -36Q-14 -56 0 -62Q24 -66 24 -36Q14 -56 0 -62Z"
      fill={palme}
    />
    <Circle cx={0} cy={-59} r={4} fill={mais} />
  </G>
);

const Etal = ({ x }: { x: number }) => (
  <G transform={`translate(${x} 100)`}>
    <Rect x={-22} y={-32} width={44} height={32} fill={coton} />
    <Rect x={-22} y={-14} width={44} height={14} fill={mais} />
    <Path d="M-27 -44H27V-32A9 9 0 0 1 9 -32A9 9 0 0 1 -9 -32A9 9 0 0 1 -27 -32Z" fill={bissap} />
  </G>
);

/** Le bord de la route, dessiné deux fois de suite pour défiler sans couture. */
const Paysage = memo(function Paysage({ largeur }: { largeur: number }) {
  return (
    <Svg width={largeur * 2} height={largeur / 3} viewBox="0 0 600 100">
      {[0, 300].map((x) => (
        <G key={x} transform={`translate(${x} 0)`}>
          <Path d="M0 100Q60 62 130 100ZM150 100Q220 56 300 100Z" fill={dragee} />
          <Palmier x={38} taille={0.95} />
          <Etal x={118} />
          <Palmier x={196} taille={1.1} />
          <Palmier x={246} taille={0.75} />
        </G>
      ))}
    </Svg>
  );
});

/** Koffi, le zémidjan, sur la route. Décoratif : ce qui se passe est toujours écrit à côté. */
export function KoffiRoule() {
  const largeur = Math.min(useWindowDimensions().width - espaces.l * 2, LARGEUR_MAX);
  const koffi = largeur * 0.56;
  const echelle = koffi / SUJET.largeur;
  const tourDeRoue = Math.PI * 402 * echelle;

  const roule = useIsFocused();
  const immobile = useReducedMotion();
  const tour = useSharedValue(0);
  const paysage = useSharedValue(0);
  const secousse = useSharedValue(0);
  const fumee = useSharedValue(0);
  const arrivee = useSharedValue(immobile ? 0 : -largeur);

  useEffect(() => {
    if (immobile || !roule) return;
    const boucle = (duration: number) => withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1);
    tour.value = 0;
    paysage.value = 0;
    fumee.value = 0;
    tour.value = boucle(TOUR);
    // Le bord de la route est loin : il passe quatre fois moins vite que le sol.
    paysage.value = boucle((largeur / tourDeRoue) * TOUR * 4);
    fumee.value = boucle(FUMEE);
    secousse.value = withRepeat(
      withSequence(...[-1, 0, -1.5, 0, -3, 0].map((y) => withTiming(y, { duration: 110 }))),
      -1,
    );
    arrivee.value = withTiming(0, { duration: 900, easing: Easing.out(Easing.cubic) });
    return () => [tour, paysage, fumee, secousse].forEach(cancelAnimation);
  }, [arrivee, fumee, immobile, largeur, paysage, roule, secousse, tour, tourDeRoue]);

  const stylePaysage = useAnimatedStyle(() => ({ transform: [{ translateX: -paysage.value * largeur }] }));
  // Le sol avance d'un tour de roue par tour : la roue ne glisse pas.
  const styleSol = useAnimatedStyle(() => ({ transform: [{ translateX: -tour.value * tourDeRoue }] }));
  const styleRoue = useAnimatedStyle(() => ({ transform: [{ rotate: `${tour.value * 360}deg` }] }));
  const styleMoto = useAnimatedStyle(() => ({ transform: [{ translateY: secousse.value }] }));
  const styleKoffi = useAnimatedStyle(() => ({ transform: [{ translateX: arrivee.value }] }));
  const styleFumee = useAnimatedStyle(() => ({
    opacity: immobile ? 0 : 0.8 * (1 - fumee.value),
    transform: [{ translateX: -26 * fumee.value }, { translateY: -8 * fumee.value }, { scale: 0.4 + fumee.value }],
  }));

  const cote = ROUE.cote * echelle;
  const traits = Math.ceil(largeur / tourDeRoue + 1) * 2;

  return (
    <View
      style={[styles.scene, { width: largeur, height: largeur * 0.68 }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[styles.paysage, stylePaysage]}>
        <Paysage largeur={largeur} />
      </Animated.View>
      <View style={styles.route}>
        <Animated.View style={[styles.traits, styleSol]}>
          {Array.from({ length: traits }, (_, rang) => (
            <View key={rang} style={[styles.trait, { width: tourDeRoue / 4, marginRight: tourDeRoue / 4 }]} />
          ))}
        </Animated.View>
      </View>
      <Animated.View
        style={[
          styles.koffi,
          { left: (largeur - koffi) / 2, width: koffi, height: SUJET.hauteur * echelle },
          styleKoffi,
        ]}
      >
        <Animated.View style={[styles.fumee, { left: POT.x * echelle - 4, top: POT.y * echelle - 8 }, styleFumee]} />
        {[ROUE.arriere, ROUE.avant].map((x) => (
          <Animated.View
            key={x}
            style={[styles.calque, { left: x * echelle - cote / 2, top: ROUE.y * echelle - cote / 2 }, styleRoue]}
          >
            <Image source={ROUE.source} style={{ width: cote, height: cote }} fadeDuration={0} />
          </Animated.View>
        ))}
        <Animated.View style={[styles.calque, { left: MOTO.x * echelle, top: MOTO.y * echelle }, styleMoto]}>
          <Image
            source={MOTO.source}
            style={{ width: MOTO.largeur * echelle, height: MOTO.hauteur * echelle }}
            fadeDuration={0}
          />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { alignSelf: "center", overflow: "hidden", borderRadius: 24, backgroundColor: couleurs.ciel },
  calque: { position: "absolute" },
  paysage: { position: "absolute", left: 0, bottom: ROUTE },
  route: { position: "absolute", left: 0, right: 0, bottom: 0, height: ROUTE, backgroundColor: couleurs.nuit },
  traits: { position: "absolute", left: 0, bottom: 8, flexDirection: "row" },
  trait: { height: 4, borderRadius: 2, backgroundColor: couleurs.mais },
  koffi: { position: "absolute", bottom: ROUTE - 10 },
  fumee: { position: "absolute", width: 16, height: 16, borderRadius: 8, backgroundColor: couleurs.coton },
});
