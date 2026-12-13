import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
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
import Svg, { Circle, Path } from "react-native-svg";

import { N, PIECE } from "./formes";
import { couleurs, type Couleur } from "./theme";

type Props = { taille: number; posee: boolean; arche: Couleur; piece: Couleur };

/** La pièce flotte tant qu'on attend, puis se pose dans l'arche. Décoratif : l'état est toujours écrit à côté. */
export function ArcheEtPiece({ taille, posee, arche, piece }: Props) {
  const immobile = useReducedMotion();
  const hauteur = useSharedValue(posee && immobile ? 0 : -taille * 0.2);

  useEffect(() => {
    if (posee) {
      hauteur.value = immobile ? 0 : withTiming(0, { duration: 700, easing: Easing.out(Easing.bounce) });
    } else if (!immobile) {
      const aller = { duration: 700, easing: Easing.inOut(Easing.quad) };
      hauteur.value = withRepeat(
        withSequence(withTiming(-taille * 0.3, aller), withTiming(-taille * 0.14, aller)),
        -1,
      );
    }
    return () => cancelAnimation(hauteur);
  }, [hauteur, immobile, posee, taille]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: hauteur.value }] }));

  return (
    <View
      style={{ width: taille, height: taille }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={taille} height={taille} viewBox="0 0 240 240">
        <Path d={N} fill={couleurs[arche]} />
      </Svg>
      <Animated.View style={[styles.piece, style]}>
        <Svg width={taille} height={taille} viewBox="0 0 240 240">
          <Circle {...PIECE} fill={couleurs[piece]} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ piece: { position: "absolute", top: 0, left: 0 } });
