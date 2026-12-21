import { ActivityIndicator, StyleSheet, useWindowDimensions, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { ecrireChiffres, ecrireMontant, lireMontant, type Montant } from "@/coeur/montant";
import { t } from "@/coeur/textes";

import { Texte } from "./Texte";
import { couleurs, espaces, tailles } from "./theme";
import { useDefile } from "./useDefile";

/** Place prise par « FCFA » et les marges de la plaque, à côté des chiffres. */
const AUTOUR = 96;
const LARGEUR_MAX = 420;

function Chiffres({ montant, largeur }: { montant: Montant; largeur: number }) {
  const affiche = useDefile(montant, 0, useReducedMotion(), 900);
  // La taille suit le montant final : elle ne bouge pas pendant le défilement.
  const taille = Math.min(tailles.montant, (largeur - AUTOUR) / (ecrireChiffres(montant).length * 0.72));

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

type Props = {
  nom: string;
  /** Null tant qu'il n'est pas connu : jamais remplacé par zéro. */
  montant: Montant | null;
  enCharge?: boolean;
  /** Une courte précision sous le montant. */
  note?: string;
};

/** Le chiffre important d'un écran, en grand, sur un fond plein : il reste lisible quoi qu'il y ait autour. */
export function PlaqueMontant({ nom, montant, enCharge = false, note }: Props) {
  const largeur = Math.min(useWindowDimensions().width - espaces.l * 2, LARGEUR_MAX);
  return (
    <View
      accessible
      accessibilityLabel={montant === null ? undefined : [`${nom}, ${ecrireMontant(montant)}`, note].filter(Boolean).join(". ")}
      style={[styles.plaque, { width: largeur }]}
    >
      <Texte maxFontSizeMultiplier={1.3}>{nom}</Texte>
      {montant !== null && <Chiffres montant={montant} largeur={largeur} />}
      {montant !== null && note && (
        <Texte maxFontSizeMultiplier={1.3} numberOfLines={2} style={styles.note}>
          {note}
        </Texte>
      )}
      {montant === null && enCharge && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {montant === null && !enCharge && (
        <Texte genre="fort" maxFontSizeMultiplier={1.3} style={styles.indisponible}>
          {t("accueil.indisponible")}
        </Texte>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  plaque: {
    alignSelf: "center",
    minHeight: 112,
    borderRadius: 28,
    backgroundColor: couleurs.coton,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  montant: { flexDirection: "row", alignItems: "baseline", gap: espaces.s },
  note: { fontSize: 16, lineHeight: 22, textAlign: "center" },
  indisponible: { textAlign: "center" },
});
