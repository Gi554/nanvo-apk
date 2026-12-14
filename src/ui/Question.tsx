import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Texte } from "./Texte";
import { couleurs, espaces } from "./theme";

type Props = { question: string; reponse: string };

/** Question qui s'ouvre au toucher. Le signe et le lecteur d'écran disent si elle est ouverte. */
export function Question({ question, reponse }: Props) {
  const [ouverte, setOuverte] = useState(false);
  return (
    <View style={styles.bloc}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={question}
        accessibilityState={{ expanded: ouverte }}
        onPress={() => setOuverte(!ouverte)}
        style={styles.question}
      >
        <Texte genre="fort" style={styles.texte}>
          {question}
        </Texte>
        <Texte genre="sousTitre" couleur="bissap" accessibilityElementsHidden importantForAccessibility="no">
          {ouverte ? "−" : "+"}
        </Texte>
      </Pressable>
      {ouverte && <Texte style={styles.reponse}>{reponse}</Texte>}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { borderBottomWidth: 1, borderBottomColor: couleurs.dragee },
  question: { flexDirection: "row", alignItems: "center", gap: espaces.m, minHeight: 56, paddingVertical: espaces.s },
  texte: { flex: 1, minWidth: 0 },
  reponse: { paddingBottom: espaces.m },
});
