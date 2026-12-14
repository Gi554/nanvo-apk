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

type Props = { taille: number; arche: Couleur; piece: Couleur };

/** La pièce flotte au-dessus de l'arche tant qu'elle n'est pas posée. Décoratif : l'état est toujours écrit à côté. */
export function ArcheEtPiece({ taille, arche, piece }: Props) {
  const immobile = useReducedMotion();
  const hauteur = useSharedValue(-taille * 0.2);

  useEffect(() => {
    if (immobile) return;
    const aller = { duration: 700, easing: Easing.inOut(Easing.quad) };
    hauteur.value = withRepeat(
      withSequence(withTiming(-taille * 0.3, aller), withTiming(-taille * 0.14, aller)),
      -1,
    );
    return () => cancelAnimation(hauteur);
  }, [hauteur, immobile, taille]);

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
