import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { N } from "./formes";
import { Texte } from "./Texte";
import { couleurs, espaces, type Couleur } from "./theme";

type Dessin = "retirer" | "retraite" | "historique";

const FOND: Record<Dessin, Couleur> = { retirer: "dragee", retraite: "ciel", historique: "mais" };

/** Petites scènes faites avec les formes du logo. */
const DESSINS: Record<Dessin, React.ReactNode> = {
  // La pièce sort de l'arche.
  retirer: (
    <>
      <Path d={N} fill={couleurs.bissap} transform="translate(48 84) scale(0.6)" />
      <Circle cx={120} cy={42} r={30} fill={couleurs.mais} stroke={couleurs.nuit} strokeWidth={8} />
    </>
  ),
  // Le soleil se couche sur les toits.
  retraite: (
    <>
      <Circle cx={120} cy={120} r={66} fill={couleurs.mais} />
      <Path d="M0 228A60 60 0 0 1 120 228ZM120 228A60 60 0 0 1 240 228Z" fill={couleurs.palme} />
    </>
  ),
  // Les pièces s'empilent.
  historique: [180, 124, 68].map((y) => (
    <Path
      key={y}
      d={`M60 ${y}H180A24 24 0 0 1 180 ${y + 48}H60A24 24 0 0 1 60 ${y}Z`}
      fill={couleurs.coton}
      stroke={couleurs.nuit}
      strokeWidth={10}
    />
  )),
};

/** Accès direct à un écran, en forme d'arche. */
export function Raccourci({ dessin, nom, onPress }: { dessin: Dessin; nom: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={nom}
      onPress={onPress}
      style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}
    >
      <View style={[styles.arche, { backgroundColor: couleurs[FOND[dessin]] }]}>
        <Svg width={48} height={48} viewBox="0 0 240 240">
          {DESSINS[dessin]}
        </Svg>
      </View>
      <Texte genre="fort" style={styles.nom} maxFontSizeMultiplier={1.15} numberOfLines={1}>
        {nom}
      </Texte>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: { flex: 1, alignItems: "center", gap: espaces.s },
  appuye: { transform: [{ scale: 0.95 }] },
  arche: {
    alignSelf: "stretch",
    height: 84,
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 10,
  },
  nom: { fontSize: 16, lineHeight: 22 },
});
