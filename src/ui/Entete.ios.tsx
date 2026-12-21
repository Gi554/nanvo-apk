import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { t } from "@/coeur/textes";

import type { HAUT_PANNEAU as HautCommun, PropsEntete } from "./Entete";
import { Personnage } from "./Personnage";
import { Soleil } from "./Soleil";
import { Texte } from "./Texte";
import { couleurs, espaces } from "./theme";

/** Hauteur du personnage : il passe un peu derrière la plaque quand il y en a une. */
const HAUTEUR = 132;
const RAYON = 80;
const DERRIERE = 8;

export const AVEC_PLAQUE = true;

export const HAUT_PANNEAU: typeof HautCommun = {
  borderTopLeftRadius: 32,
  borderTopRightRadius: 32,
  paddingTop: espaces.l,
};

/** Le haut des écrans sur iPhone : le titre, la personne devant son soleil, puis la plaque. */
export function Entete({ titre, personnage, onRetour, plaque }: PropsEntete) {
  const marges = useSafeAreaInsets();
  const etroit = useWindowDimensions().width < 360;
  const echelle = etroit ? 0.8 : 1;
  const hauteur = HAUTEUR * echelle;

  return (
    <View style={[styles.bandeau, { paddingTop: marges.top + espaces.xs }]}>
      <View style={styles.rangee}>
        <View style={[styles.gauche, !onRetour && styles.sansRetour]}>
          {onRetour && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("commun.retour")}
              onPress={onRetour}
              hitSlop={espaces.xs}
              style={({ pressed }) => [styles.retour, pressed && styles.appuye]}
            >
              <View style={styles.rond} />
              <Svg width={24} height={24} viewBox="0 0 24 24">
                <Path
                  d="M14 5L7 12L14 19"
                  stroke={couleurs.coton}
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
            </Pressable>
          )}
          <Texte
            genre="titre"
            couleur="coton"
            style={[styles.titre, etroit && styles.titreEtroit, !!plaque && styles.titreSurPlaque]}
            maxFontSizeMultiplier={1.1}
          >
            {titre}
          </Texte>
        </View>
        <View style={[styles.scene, { width: RAYON * 2 * echelle }]}>
          <Soleil rayon={RAYON * echelle} />
          <Personnage
            key={personnage}
            nom={personnage}
            largeur={hauteur * Personnage.forme(personnage)}
            seLeve
          />
        </View>
      </View>
      {plaque && <View style={styles.plaque}>{plaque}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  bandeau: { paddingHorizontal: espaces.l },
  rangee: { flexDirection: "row", alignItems: "flex-end", gap: espaces.s },
  gauche: { flex: 1, minWidth: 0, alignSelf: "stretch", justifyContent: "space-between", gap: espaces.m },
  sansRetour: { justifyContent: "flex-end" },
  retour: { width: 44, height: 44, marginLeft: -espaces.xs, alignItems: "center", justifyContent: "center" },
  rond: { ...StyleSheet.absoluteFill, borderRadius: 22, backgroundColor: couleurs.coton, opacity: 0.2 },
  appuye: { opacity: 0.6 },
  titre: { fontSize: 22, lineHeight: 28, letterSpacing: -1, paddingBottom: espaces.m },
  titreEtroit: { fontSize: 19, lineHeight: 25 },
  titreSurPlaque: { paddingBottom: espaces.m + DERRIERE },
  scene: { alignItems: "center", justifyContent: "flex-end" },
  plaque: { marginTop: -DERRIERE, marginBottom: espaces.l },
});
