import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { ecrireChiffres, ecrireMontant, lireMontant, type Montant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces, tailles } from "@/ui/theme";

import { useDefile } from "./useDefile";

/** Place prise par « FCFA » et les marges de la plaque, à côté des chiffres. */
const AUTOUR = 96;

function Chiffres({ solde, largeur }: { solde: Montant; largeur: number }) {
  const affiche = useDefile(solde, 0, useReducedMotion(), 900);
  // La taille suit le montant final : elle ne bouge pas pendant le défilement.
  const taille = Math.min(tailles.montant, (largeur - AUTOUR) / (ecrireChiffres(solde).length * 0.72));

  return (
    <View style={styles.montant}>
      <Texte
        genre="titre"
        couleur="bissap"
        numberOfLines={1}
        allowFontScaling={false}
        accessibilityRole="none"
        style={{ fontSize: taille, lineHeight: taille * 1.2 }}
      >
        {ecrireChiffres(lireMontant(affiche))}
      </Texte>
      <Texte genre="fort" allowFontScaling={false}>
        FCFA
      </Texte>
    </View>
  );
}

type Props = { solde: Montant | null; enCharge: boolean; largeur: number };

/** Le solde en grand, sur un fond plein : il reste lisible quoi qu'il y ait autour. */
export function PlaqueSolde({ solde, enCharge, largeur }: Props) {
  return (
    <View
      accessible
      accessibilityLabel={solde === null ? undefined : `${t("accueil.epargne")}, ${ecrireMontant(solde)}`}
      style={[styles.plaque, { width: largeur }]}
    >
      <Texte maxFontSizeMultiplier={1.3}>{t("accueil.epargne")}</Texte>
      {solde !== null && <Chiffres solde={solde} largeur={largeur} />}
      {solde === null && enCharge && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {solde === null && !enCharge && (
        <Texte genre="fort" maxFontSizeMultiplier={1.3} style={styles.indisponible}>
          {t("accueil.indisponible")}
        </Texte>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  plaque: {
    minHeight: 112,
    borderRadius: 28,
    backgroundColor: couleurs.coton,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  montant: { flexDirection: "row", alignItems: "baseline", gap: espaces.s },
  indisponible: { textAlign: "center" },
});
