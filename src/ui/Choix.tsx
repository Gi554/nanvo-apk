import { Pressable, StyleSheet, View } from "react-native";

import { Texte } from "./Texte";
import { couleurs, espaces, HAUTEUR_BOUTON } from "./theme";

type Props<T> = {
  titre: string;
  options: readonly { valeur: T; texte: string }[];
  choisi: T | null;
  onChoisir: (valeur: T) => void;
};

/** Une seule réponse parmi quelques-unes. Le choix se voit à la couleur, au trait et au lecteur d'écran. */
export function Choix<T extends string | number>({ titre, options, choisi, onChoisir }: Props<T>) {
  return (
    <View style={styles.bloc} accessibilityRole="radiogroup" accessibilityLabel={titre}>
      <Texte genre="fort">{titre}</Texte>
      <View style={styles.options}>
        {options.map(({ valeur, texte }) => {
          const actif = valeur === choisi;
          return (
            <Pressable
              key={valeur}
              accessibilityRole="radio"
              accessibilityLabel={texte}
              accessibilityState={{ checked: actif }}
              onPress={() => onChoisir(valeur)}
              style={[styles.option, actif && styles.actif]}
            >
              <Texte genre="fort" couleur={actif ? "coton" : "nuit"}>
                {texte}
              </Texte>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: espaces.s },
  options: { flexDirection: "row", flexWrap: "wrap", gap: espaces.s },
  option: {
    flexGrow: 1,
    minWidth: "30%",
    minHeight: HAUTEUR_BOUTON,
    paddingHorizontal: espaces.s,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: couleurs.gris,
    alignItems: "center",
    justifyContent: "center",
  },
  actif: { backgroundColor: couleurs.bissap, borderColor: couleurs.bissap },
});
