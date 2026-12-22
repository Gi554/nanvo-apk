import type { ReactNode } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { t } from "@/coeur/textes";

import { Personnage, type NomPersonnage } from "./Personnage";
import { Texte } from "./Texte";
import { couleurs, espaces } from "./theme";

export type PropsEntete = {
  titre: string;
  personnage: NomPersonnage;
  /** Absent sur un onglet : on n'y revient pas en arrière. */
  onRetour?: () => void;
  /** Le chiffre important de l'écran. Montré sur iPhone seulement. */
  plaque?: ReactNode;
};

/** Vrai là où l'en-tête montre la plaque : l'écran n'a pas à redire son chiffre. */
export const AVEC_PLAQUE: boolean = false;

/** Le haut du panneau blanc, sous l'en-tête. */
export const HAUT_PANNEAU: ViewStyle = { borderTopRightRadius: 72, paddingTop: espaces.xl };

/** Le haut des écrans ouverts par-dessus les onglets. Sur iPhone, Entete.ios.tsx prend sa place. */
export function Entete({ titre, personnage, onRetour }: PropsEntete) {
  const marges = useSafeAreaInsets();
  const etroit = useWindowDimensions().width < 360;
  return (
    <View style={[styles.bandeau, { paddingTop: marges.top + espaces.s }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("commun.retour")}
        onPress={onRetour}
        style={styles.retour}
      >
        <Svg width={24} height={24} viewBox="0 0 24 24">
          <Path d="M15 4L7 12L15 20" stroke={couleurs.coton} strokeWidth={3} fill="none" />
        </Svg>
      </Pressable>
      <View style={styles.entete}>
        <Texte
          genre="titre"
          couleur="coton"
          style={[styles.titre, etroit && styles.titreEtroit]}
          maxFontSizeMultiplier={1.1}
        >
          {titre}
        </Texte>
        <Personnage key={personnage} nom={personnage} largeur={etroit ? 92 : 116} seLeve />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bandeau: { paddingHorizontal: espaces.l, gap: espaces.xs },
  retour: { width: 48, height: 48, marginLeft: -12, alignItems: "center", justifyContent: "center" },
  // Le buste touche le panneau blanc : il semble se tenir derrière.
  entete: { flexDirection: "row", alignItems: "flex-end", gap: espaces.s, paddingRight: espaces.l },
  titre: { flex: 1, minWidth: 0, paddingBottom: espaces.l, fontSize: 24, lineHeight: 30 },
  titreEtroit: { fontSize: 21, lineHeight: 27 },
});
