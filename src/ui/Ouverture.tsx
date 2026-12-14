import { useEffect, useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { create } from "zustand";

import { t } from "@/coeur/textes";

import { HAUTEUR_LETTRE, LARGEUR_MOT, N, PIECE, SUITE } from "./formes";
import { Pagne } from "./Pagne";
import { Personnage, type NomPersonnage } from "./Personnage";
import { couleurs, type Couleur } from "./theme";

/** Vrai dès que le rideau se lève : les écrans dessous lancent alors leur propre entrée. */
export const useOuverture = create<{ levee: boolean }>(() => ({ levee: false }));
const lever = () => useOuverture.setState({ levee: true });

const COLONNES = 7;
/** Côté du symbole sur l'écran de démarrage (assets/ouverture.png, 160 de large) : on part de là. */
const SYMBOLE_DEPART = 160;

// Le film, en millisecondes.
const SAUTE = 250;
const IMPACT = 900;
const PREMIERE_TETE = 1650;
const PAS = 250;
const RETOUR = PREMIERE_TETE + 5 * PAS;
const POSEE = RETOUR + 520;
const FIN = POSEE + 900;
const LEVER = 480;

/** Les arches du pagne, de la plus grande à la plus petite. Rayon en part de la scène. */
const ARCHES: readonly { rayon: number; couleur: Couleur }[] = [
  { rayon: 0.99, couleur: "palme" },
  { rayon: 0.88, couleur: "mais" },
  { rayon: 0.77, couleur: "dragee" },
  { rayon: 0.66, couleur: "ciel" },
];

/** La colline cache le bas des bustes du fond. Rayon et sommet en part de la scène. */
const COLLINE = { rayon: 1.6, sommet: 0.31 };

type Place = { nom: NomPersonnage; x: number; bas: number; taille: number };

/** Ceux de derrière d'abord. Centre, pied et taille en part de la scène. Devant, le pied passe sous le pagne : réserve pour le saut. */
const TROUPE: readonly Place[] = [
  { nom: "koffi-sourire", x: 0.19, bas: 0.23, taille: 0.33 },
  { nom: "rachidatou-sourire", x: 0.5, bas: 0.26, taille: 0.32 },
  { nom: "dossou-sourire", x: 0.81, bas: 0.23, taille: 0.36 },
  { nom: "senan-sourire", x: 0.17, bas: -0.06, taille: 0.36 },
  { nom: "afi-sourire", x: 0.5, bas: -0.06, taille: 0.4 },
  { nom: "mama-adjo-sourire", x: 0.83, bas: -0.06, taille: 0.4 },
];
/** L'ordre de la pièce : un zigzag, pour qu'elle passe chez chacun. */
const RONDE = [3, 0, 4, 1, 5, 2] as const;

const CONFETTIS = 26;
const TEINTES: readonly Couleur[] = ["mais", "dragee", "ciel", "coton", "palme"];
/** Place jouée d'avance, toujours la même : un nombre entre 0 et 1 pour chaque confetti. */
const hasard = (rang: number, graine: number) => Math.abs(Math.sin(rang * 12.9 + graine * 78.2) * 43758.5) % 1;

/** Avance de 0 à 1 entre deux instants, en dépassant un peu avant de se poser. */
function elan(temps: number, debut: number, duree: number, force: number) {
  "worklet";
  const p = Math.min(1, Math.max(0, (temps - debut) / duree)) - 1;
  return 1 + (force + 1) * p ** 3 + force * p ** 2;
}

/** Une secousse qui s'éteint : 0 avant `debut`, puis quelques rebonds. */
function secousse(temps: number, debut: number, duree: number) {
  "worklet";
  const p = (temps - debut) / duree;
  return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI * 3) * (1 - p) ** 2;
}

type Temps = { temps: SharedValue<number> };

function Arche({ rang, scene, temps }: Temps & { rang: number; scene: number }) {
  const { rayon, couleur } = ARCHES[rang]!;
  const cote = rayon * scene * 2;
  const style = useAnimatedStyle(() => {
    const grandit = elan(temps.value, IMPACT + rang * 110, 620, 1.3);
    return { transform: [{ scale: grandit + 0.05 * secousse(temps.value, POSEE + rang * 45, 600) }] };
  });
  return (
    <Animated.View
      style={[
        styles.calque,
        { left: scene / 2 - cote / 2, bottom: -cote / 2, width: cote, height: cote, borderRadius: cote / 2 },
        { backgroundColor: couleurs[couleur] },
        style,
      ]}
    />
  );
}

function Colline({ scene, temps }: Temps & { scene: number }) {
  const cote = COLLINE.rayon * scene * 2;
  const sommet = COLLINE.sommet * scene;
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - elan(temps.value, IMPACT + 120, 560, 1)) * sommet * 1.2 }],
  }));
  return (
    <Animated.View
      style={[
        styles.calque,
        { left: scene / 2 - cote / 2, bottom: sommet - cote, width: cote, height: cote, borderRadius: cote / 2 },
        { backgroundColor: couleurs.palme },
        style,
      ]}
    />
  );
}

function Tete({ rang, scene, temps }: Temps & { rang: number; scene: number }) {
  const { nom, x, bas, taille } = TROUPE[rang]!;
  const largeur = taille * scene;
  const touche = PREMIERE_TETE + RONDE.indexOf(rang as (typeof RONDE)[number]) * PAS;
  const style = useAnimatedStyle(() => {
    const monte = 1 - elan(temps.value, IMPACT + 220 + rang * 80, 480, 1.5);
    const plie = secousse(temps.value, touche, 420) * 0.09;
    const joie = -Math.abs(Math.sin(Math.min(1, Math.max(0, (temps.value - POSEE - rang * 40) / 560)) * Math.PI * 2));
    return {
      transform: [
        { translateY: monte * scene * 0.75 + joie * scene * 0.045 },
        // Le pied reste en place quand la pièce appuie sur la tête.
        { translateY: (largeur / 2) * plie },
        { scaleY: 1 - plie },
        { scaleX: 1 + plie * 0.5 },
      ],
    };
  });
  return (
    <Animated.View style={[styles.calque, { left: x * scene - largeur / 2, bottom: bas * scene }, style]}>
      <Personnage nom={nom} largeur={largeur} />
    </Animated.View>
  );
}

function Lettre({ rang, echelle, temps }: Temps & { rang: number; echelle: number }) {
  const { x, trace } = SUITE[rang]!;
  const cote = HAUTEUR_LETTRE * echelle;
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - elan(temps.value, RETOUR - 250 + rang * 90, 460, 1.6)) * cote * 1.3 }],
  }));
  return (
    <Animated.View style={[styles.calque, { top: 0, left: x * echelle }, style]}>
      <Svg width={cote} height={cote} viewBox={`0 0 ${HAUTEUR_LETTRE} ${HAUTEUR_LETTRE}`}>
        <Path d={trace} fill={couleurs.coton} fillRule="evenodd" />
      </Svg>
    </Animated.View>
  );
}

function Confetti({ rang, temps, x, y, scene }: Temps & { rang: number; x: number; y: number; scene: number }) {
  const cote = 7 + hasard(rang, 1) * 7;
  const loin = (hasard(rang, 2) - 0.5) * scene * 1.5;
  const haut = -scene * (0.1 + hasard(rang, 3) * 0.3);
  const bas = scene * (0.2 + hasard(rang, 4) * 0.6);
  const tours = 200 + hasard(rang, 5) * 500;
  const style = useAnimatedStyle(() => {
    const p = interpolate(temps.value, [POSEE, FIN], [0, 1], "clamp");
    return {
      opacity: p === 0 ? 0 : 1,
      transform: [
        { translateX: loin * (1 - (1 - p) ** 3) },
        { translateY: interpolate(p, [0, 0.2, 0.4, 1], [0, haut * 0.8, haut, bas]) },
        { rotate: `${p * tours}deg` },
      ],
    };
  });
  const couleur = couleurs[TEINTES[rang % TEINTES.length]!];
  return (
    <Animated.View
      style={[styles.calque, { left: x, top: y, width: cote, height: cote * 0.6, backgroundColor: couleur }, style]}
    />
  );
}

type Etape = { a: number; x: number; y: number; saut: number; taille: number };

/** La pièce va d'étape en étape. `saut` : hauteur de l'arc qui mène à l'étape. */
function PieceQuiPasse({ temps, etapes, taille }: Temps & { etapes: readonly Etape[]; taille: number }) {
  const style = useAnimatedStyle(() => {
    let rang = 1;
    while (rang < etapes.length - 1 && temps.value > etapes[rang]!.a) rang++;
    const de = etapes[rang - 1]!;
    const vers = etapes[rang]!;
    const p = interpolate(temps.value, [de.a, vers.a], [0, 1], "clamp");
    return {
      // Un contour pendant le voyage, pour rester visible devant l'arche maïs. Aucun dans le logo.
      borderColor: temps.value > IMPACT && temps.value < RETOUR + 150 ? couleurs.nuit : couleurs.mais,
      transform: [
        { translateX: de.x + (vers.x - de.x) * p - taille / 2 },
        { translateY: de.y + (vers.y - de.y) * p - vers.saut * 4 * p * (1 - p) - taille / 2 },
        { scale: (de.taille + (vers.taille - de.taille) * p) / taille },
      ],
    };
  });
  return (
    <Animated.View
      style={[styles.calque, styles.piece, { width: taille, height: taille, borderRadius: taille / 2 }, style]}
    />
  );
}

/**
 * L'ouverture de l'appli : la pièce quitte le logo de l'écran de démarrage, fait
 * lever les arches du pagne, passe de tête en tête, puis revient dans le logo.
 * Une seule fois par lancement. Un toucher la passe, et elle ne se joue pas si le
 * téléphone demande moins d'animations.
 */
export function Ouverture() {
  const immobile = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const levee = useOuverture((s) => s.levee);
  const [partie, setPartie] = useState(false);
  const rideau = useSharedValue(0);
  const temps = useSharedValue(0);

  useEffect(() => {
    if (!immobile) temps.value = withTiming(FIN, { duration: FIN, easing: Easing.linear });
    const fin = setTimeout(lever, immobile ? 0 : FIN);
    return () => clearTimeout(fin);
  }, [immobile, temps]);

  useEffect(() => {
    if (!levee) return;
    rideau.value = withTiming(-height * 1.1, { duration: LEVER, easing: Easing.in(Easing.cubic) });
    const fin = setTimeout(() => setPartie(true), LEVER);
    return () => clearTimeout(fin);
  }, [height, levee, rideau]);

  // Sur un écran large ou couché, la scène se règle sur la hauteur.
  const scene = Math.min(width, height * 0.62);
  const marge = (width - scene) / 2;
  const sol = height - width / COLONNES;
  const mot = Math.min(scene * 0.72, 320);
  const echelle = mot / LARGEUR_MOT;
  const symbole = HAUTEUR_LETTRE * echelle;
  const gauche = (width - mot) / 2;
  const haut = Math.max((sol - scene * 0.95 - symbole) * 0.6, height * 0.06);
  // Du centre de l'écran, à la taille de l'écran de démarrage, jusqu'à sa place dans le mot.
  const agrandi = SYMBOLE_DEPART / symbole;
  const versX = width / 2 - (gauche + symbole / 2);
  const versY = height / 2 - (haut + symbole / 2);

  const styleRideau = useAnimatedStyle(() => ({ transform: [{ translateY: rideau.value }] }));
  const styleSymbole = useAnimatedStyle(() => {
    const monte = 1 - elan(temps.value, IMPACT - 150, 600, 0.6);
    const place = 1 - elan(temps.value, RETOUR - 450, 450, 0.4);
    return {
      transform: [
        { translateX: versX * place },
        { translateY: versY * monte },
        { scale: 1 + (agrandi - 1) * monte + 0.14 * secousse(temps.value, POSEE, 420) },
      ],
    };
  });

  if (partie || immobile) return null;

  const petite = 2 * PIECE.r * echelle;
  const grande = scene * 0.13;
  const tete = (rang: number, a: number): Etape => {
    const { x, bas, taille, nom } = TROUPE[rang]!;
    const y = sol - (bas + taille / Personnage.forme(nom)) * scene - grande / 2;
    return { a, x: marge + x * scene, y, saut: scene * 0.2, taille: grande };
  };
  const depart = { x: width / 2, y: height / 2 + (PIECE.cy - PIECE.cx) * echelle * agrandi, taille: petite * agrandi };
  const etapes: Etape[] = [
    { a: 0, ...depart, saut: 0 },
    { a: SAUTE, ...depart, saut: 0 },
    { a: IMPACT, x: width / 2, y: sol - grande / 2, saut: height * 0.36, taille: grande },
    ...RONDE.map((rang, i) => ({ ...tete(rang, PREMIERE_TETE + i * PAS), saut: scene * (i === 0 ? 0.75 : 0.2) })),
    { a: POSEE, x: gauche + PIECE.cx * echelle, y: haut + PIECE.cy * echelle, saut: scene * 0.16, taille: petite },
  ];

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styleRideau]}>
      <Pressable accessibilityLabel={t("ouverture.passer")} onPress={lever} style={styles.fond}>
        <View style={[styles.scene, { left: marge, width: scene, top: 0, height: sol }]}>
          {ARCHES.map(({ couleur }, rang) => (
            <Arche key={couleur} rang={rang} scene={scene} temps={temps} />
          ))}
          {TROUPE.slice(0, 3).map(({ nom }, rang) => (
            <Tete key={nom} rang={rang} scene={scene} temps={temps} />
          ))}
          <Colline scene={scene} temps={temps} />
          {TROUPE.slice(3).map(({ nom }, rang) => (
            <Tete key={nom} rang={rang + 3} scene={scene} temps={temps} />
          ))}
        </View>
        <View style={[styles.calque, styles.mot, { left: gauche, top: haut, width: mot, height: symbole }]}>
          {SUITE.map(({ x }, rang) => (
            <Lettre key={x} rang={rang} echelle={echelle} temps={temps} />
          ))}
        </View>
        <Animated.View style={[styles.calque, { left: gauche, top: haut }, styleSymbole]}>
          <Svg width={symbole} height={symbole} viewBox={`0 0 ${HAUTEUR_LETTRE} ${HAUTEUR_LETTRE}`}>
            <Path d={N} fill={couleurs.coton} />
          </Svg>
        </Animated.View>
        <View style={[styles.calque, { left: 0, top: sol }]}>
          <Pagne colonnes={COLONNES} lignes={1} largeur={width} />
        </View>
        {Array.from({ length: CONFETTIS }, (_, rang) => (
          <Confetti key={rang} rang={rang} temps={temps} x={width / 2} y={haut + symbole / 2} scene={scene} />
        ))}
        <PieceQuiPasse temps={temps} etapes={etapes} taille={grande} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: couleurs.bissap, overflow: "hidden" },
  calque: { position: "absolute" },
  scene: { position: "absolute" },
  mot: { overflow: "hidden" },
  piece: { top: 0, left: 0, backgroundColor: couleurs.mais, borderWidth: 2 },
});
