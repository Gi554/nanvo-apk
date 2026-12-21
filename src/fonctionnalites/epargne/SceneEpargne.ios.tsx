import { StatusBar } from "expo-status-bar";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { t } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { PlaqueMontant } from "@/ui/PlaqueMontant";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

import { hoteDuJour, phraseDuJour } from "./accueilDuJour";
import { PersonnageAuSoleil } from "./PersonnageAuSoleil";
import type { FONDS as FondsCommuns, PropsScene } from "./SceneEpargne";

/** Hauteur de tout ce qui n'est pas le personnage, menu compris. */
const RESTE = 440;

export const FONDS: typeof FondsCommuns = { attente: "bissap", page: "coton", tirer: "coton" };

/** Le haut de l'accueil sur iPhone : le solde sur sa plaque, puis la personne du jour devant le soleil. */
export function SceneEpargne({ prenom, solde, enCharge, phrases, devant, onPoser }: PropsScene) {
  const { width, height } = useWindowDimensions();
  const marges = useSafeAreaInsets();
  const largeur = Math.min(width - espaces.l * 2, 420);
  // Sur un petit iPhone, le personnage rapetisse pour que le bouton reste visible sans défiler.
  const hauteur = Math.min(184, Math.max(112, height - marges.top - marges.bottom - RESTE));
  // Les phrases sur l'argent parlent de paliers : sans épargne, il n'y a rien à en dire.
  const dites = solde ? [phraseDuJour(), ...phrases] : [phraseDuJour()];

  return (
    <View style={[styles.scene, { paddingTop: marges.top + espaces.s }]}>
      {devant && <StatusBar style="light" />}
      {/* Au-dessus de la page, pour que la couleur continue quand on la tire vers le bas. */}
      <View style={styles.dessus} />
      <Texte genre="titre" couleur="coton" numberOfLines={1} maxFontSizeMultiplier={1.15} style={styles.bonjour}>
        {prenom ? `${t("accueil.bonjour")} ${prenom}` : t("accueil.bonjour")}
      </Texte>
      <PlaqueMontant nom={t("accueil.epargne")} montant={solde} enCharge={enCharge} />
      <PersonnageAuSoleil nom={hoteDuJour()} hauteur={hauteur} phrases={dites} />
      <View style={{ width: largeur }}>
        <Bouton titre={t("accueil.poser")} onPress={onPoser} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: {
    backgroundColor: couleurs.bissap,
    alignItems: "center",
    gap: espaces.m,
    paddingHorizontal: espaces.l,
    paddingBottom: espaces.m,
  },
  dessus: { position: "absolute", left: 0, right: 0, bottom: "100%", height: 1000, backgroundColor: couleurs.bissap },
  bonjour: { fontSize: 25, lineHeight: 34, letterSpacing: -0.8 },
});
