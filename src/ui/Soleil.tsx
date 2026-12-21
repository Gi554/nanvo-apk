import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { couleurs } from "./theme";

/** Un demi-soleil qui se lève, posé en bas et au milieu de son parent. Décoratif. */
export function Soleil({ rayon }: { rayon: number }) {
  const immobile = useReducedMotion();
  const lever = useSharedValue(immobile ? 0 : rayon);

  useEffect(() => {
    if (!immobile) lever.value = withTiming(0, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [immobile, lever]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: lever.value }] }));

  return (
    <View style={[styles.horizon, { width: rayon * 2, height: rayon }]}>
      <Animated.View
        style={[styles.soleil, { height: rayon, borderTopLeftRadius: rayon, borderTopRightRadius: rayon }, style]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  horizon: { position: "absolute", bottom: 0, alignSelf: "center", overflow: "hidden" },
  soleil: { backgroundColor: couleurs.mais },
});
