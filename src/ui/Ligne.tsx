import { StyleSheet, View } from "react-native";

import { Texte } from "./Texte";
import { couleurs, espaces } from "./theme";

/** Une information et sa valeur, lues d'un seul trait par TalkBack. */
export function Ligne({ nom, valeur }: { nom: string; valeur: string }) {
  return (
    <View accessible style={styles.ligne}>
      <Texte>{nom}</Texte>
      <Texte genre="fort" style={styles.valeur}>
        {valeur}
      </Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    columnGap: espaces.m,
    rowGap: espaces.xs,
    paddingVertical: espaces.m,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.dragee,
  },
  valeur: { flexShrink: 1 },
});
