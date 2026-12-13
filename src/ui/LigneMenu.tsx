import { Pressable, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Texte } from "./Texte";
import { couleurs, espaces } from "./theme";

type Props = { nom: string; valeur?: string; onPress: () => void };

/** Ligne qui ouvre un autre écran. */
export function LigneMenu({ nom, valeur, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={valeur ? `${nom}, ${valeur}` : nom}
      onPress={onPress}
      style={({ pressed }) => [styles.ligne, pressed && styles.appuye]}
    >
      <Texte genre="fort" style={styles.nom}>
        {nom}
      </Texte>
      {valeur && <Texte>{valeur}</Texte>}
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path d="M9 4L17 12L9 20" stroke={couleurs.bissap} strokeWidth={3} fill="none" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaces.s,
    minHeight: 56,
    paddingVertical: espaces.s,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.dragee,
  },
  nom: { flex: 1, minWidth: 0 },
  appuye: { opacity: 0.7 },
});
