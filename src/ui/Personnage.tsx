import { useEffect } from "react";
import { Image, StyleSheet, View, type ImageSourcePropType } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

// Préparés par branding-nanvo/sources/images-appli.js. Ne pas les retoucher ici.
const IMAGES = {
  troupe: { source: require("../../assets/personnages/troupe.webp"), forme: 1080 / 508 },
  "senan-sourire": { source: require("../../assets/personnages/senan-sourire.webp"), forme: 430 / 444 },
  "senan-inquiet": { source: require("../../assets/personnages/senan-inquiet.webp"), forme: 430 / 444 },
  "koffi-sourire": { source: require("../../assets/personnages/koffi-sourire.webp"), forme: 459 / 443 },
  "afi-sourire": { source: require("../../assets/personnages/afi-sourire.webp"), forme: 491 / 480 },
  "rachidatou-sourire": { source: require("../../assets/personnages/rachidatou-sourire.webp"), forme: 442 / 480 },
  "rachidatou-neutre": { source: require("../../assets/personnages/rachidatou-neutre.webp"), forme: 441 / 480 },
  "dossou-sourire": { source: require("../../assets/personnages/dossou-sourire.webp"), forme: 520 / 480 },
  "mama-adjo-sourire": { source: require("../../assets/personnages/mama-adjo-sourire.webp"), forme: 537 / 480 },
  "mama-adjo-epargne": { source: require("../../assets/personnages/mama-adjo-epargne.webp"), forme: 720 / 654 },
} satisfies Record<string, { source: ImageSourcePropType; forme: number }>;

export type NomPersonnage = keyof typeof IMAGES;

type Props = {
  nom: NomPersonnage;
  largeur: number;
  /** Le personnage se lève de derrière le bord du bas. À réserver aux bustes. */
  seLeve?: boolean;
};

/** Décoratif : ce que le personnage exprime est toujours écrit à l'écran. */
export function Personnage({ nom, largeur, seLeve = false }: Props) {
  const { source, forme } = IMAGES[nom];
  const hauteur = largeur / forme;
  const immobile = useReducedMotion() || !seLeve;
  const cache = useSharedValue(immobile ? 0 : hauteur);

  useEffect(() => {
    if (!immobile) cache.value = withDelay(150, withTiming(0, { duration: 520, easing: Easing.out(Easing.cubic) }));
  }, [cache, immobile]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: cache.value }] }));

  return (
    <View
      style={[styles.cadre, { width: largeur, height: hauteur }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={style}>
        <Image source={source} style={{ width: largeur, height: hauteur }} fadeDuration={0} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ cadre: { overflow: "hidden" } });

/** Largeur divisée par hauteur, pour placer quelque chose sur un personnage. */
Personnage.forme = (nom: NomPersonnage): number => IMAGES[nom].forme;
