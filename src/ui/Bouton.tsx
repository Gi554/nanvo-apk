import { ActivityIndicator, Pressable, StyleSheet } from "react-native";

import { Texte } from "./Texte";
import { couleurs, espaces, HAUTEUR_BOUTON, RAYON_BOUTON } from "./theme";

type Props = {
  titre: string;
  onPress: () => void;
  /** « discret » se pose sur un fond foncé, « lien » sur un fond clair. */
  genre?: "principal" | "discret" | "lien";
  enCours?: boolean;
  inactif?: boolean;
};

export function Bouton({ titre, onPress, genre = "principal", enCours = false, inactif = false }: Props) {
  const bloque = enCours || inactif;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={titre}
      accessibilityState={{ disabled: bloque, busy: enCours }}
      disabled={bloque}
      onPress={onPress}
      style={({ pressed }) => [styles.base, styles[genre], (pressed || inactif) && styles.appuye]}
    >
      {enCours ? (
        <ActivityIndicator color={genre === "discret" ? couleurs.coton : couleurs.nuit} />
      ) : (
        <Texte
          genre="fort"
          couleur={genre === "discret" ? "coton" : "nuit"}
          style={[styles.titre, genre === "lien" && styles.souligne]}
        >
          {titre}
        </Texte>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: HAUTEUR_BOUTON,
    borderRadius: RAYON_BOUTON,
    paddingHorizontal: espaces.l,
    paddingVertical: espaces.s,
    alignItems: "center",
    justifyContent: "center",
  },
  principal: { backgroundColor: couleurs.mais },
  discret: { borderWidth: 2, borderColor: couleurs.coton },
  lien: {},
  appuye: { opacity: 0.7 },
  titre: { textAlign: "center" },
  souligne: { textDecorationLine: "underline" },
});
