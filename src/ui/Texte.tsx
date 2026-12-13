import { Text, type TextProps } from "react-native";

import { couleurs, polices, tailles, type Couleur } from "./theme";

type Genre = "titre" | "sousTitre" | "texte" | "fort";

type Props = TextProps & { genre?: Genre; couleur?: Couleur };

const STYLES = {
  titre: { fontFamily: polices.titre, fontSize: tailles.titre, lineHeight: 40, letterSpacing: -1.5 },
  sousTitre: { fontFamily: polices.texte, fontSize: tailles.sousTitre, lineHeight: 28 },
  texte: { fontFamily: polices.texte, fontSize: tailles.texte, lineHeight: 25 },
  fort: { fontFamily: polices.fort, fontSize: tailles.texte, lineHeight: 25 },
} as const;

export function Texte({ genre = "texte", couleur = "nuit", style, ...reste }: Props) {
  return (
    <Text
      accessibilityRole={genre === "titre" ? "header" : undefined}
      style={[STYLES[genre], { color: couleurs[couleur] }, style]}
      {...reste}
    />
  );
}
