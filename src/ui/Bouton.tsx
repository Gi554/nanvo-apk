import { Pressable, StyleSheet } from "react-native";

import { Texte } from "./Texte";
import { couleurs, espaces, HAUTEUR_BOUTON } from "./theme";

type Props = { titre: string; onPress: () => void; genre?: "principal" | "discret" };

export function Bouton({ titre, onPress, genre = "principal" }: Props) {
  const principal = genre === "principal";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.base, principal ? styles.principal : styles.discret, pressed && styles.appuye]}
    >
      <Texte genre="fort" couleur={principal ? "nuit" : "coton"} style={styles.titre}>
        {titre}
      </Texte>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: HAUTEUR_BOUTON,
    borderRadius: 16,
    paddingHorizontal: espaces.l,
    paddingVertical: espaces.s,
    alignItems: "center",
    justifyContent: "center",
  },
  principal: { backgroundColor: couleurs.mais },
  discret: { borderWidth: 2, borderColor: couleurs.coton },
  appuye: { opacity: 0.8 },
  titre: { textAlign: "center" },
});
