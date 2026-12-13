import { StyleSheet, View } from "react-native";

import { Texte } from "./Texte";
import { couleurs, espaces } from "./theme";

type Props = { genre: "erreur" | "info"; texte: string };

/** Message court au-dessus du bouton principal, lu à voix haute par TalkBack. */
export function Message({ genre, texte }: Props) {
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.base, { backgroundColor: genre === "erreur" ? couleurs.dragee : couleurs.ciel }]}
    >
      <Texte>{texte}</Texte>
    </View>
  );
}

const styles = StyleSheet.create({ base: { borderRadius: 16, padding: espaces.m } });
