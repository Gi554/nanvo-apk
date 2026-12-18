import { StatusBar } from "expo-status-bar";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Montant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { PersonnageQuiParle } from "@/ui/PersonnageQuiParle";
import { espaces, type Couleur } from "@/ui/theme";

import { hoteDuJour } from "./accueilDuJour";
import { ArcheEpargne } from "./ArcheEpargne";

/** Partie du personnage cachée par l'arche. */
const DERRIERE = 82;

export type PropsScene = {
  prenom: string | undefined;
  solde: Montant | null;
  enCharge: boolean;
  phrases: readonly string[];
  /** Vrai quand l'accueil est l'écran affiché. */
  devant: boolean;
  onPoser: () => void;
};

/** Les couleurs derrière l'accueil : avant l'entrée, puis sous la page quand on tire dessus. */
export const FONDS: { attente: Couleur; page: Couleur; tirer: Couleur } = {
  attente: "ciel",
  page: "ciel",
  tirer: "bissap",
};

/** Le haut de l'accueil. Sur iPhone, SceneEpargne.ios.tsx prend sa place. */
export function SceneEpargne({ prenom, solde, enCharge, phrases, devant, onPoser }: PropsScene) {
  const { width } = useWindowDimensions();
  const marges = useSafeAreaInsets();
  const arche = Math.min(width - espaces.l * 2, 380);
  const echelle = arche / 312;

  return (
    <View style={[styles.scene, { paddingTop: marges.top + espaces.m }]}>
      {devant && <StatusBar style="dark" />}
      <View style={{ width: arche, paddingRight: 20 * echelle, marginBottom: -DERRIERE * echelle }}>
        <PersonnageQuiParle
          nom={hoteDuJour()}
          largeur={140 * echelle}
          cache={DERRIERE * echelle}
          titre={prenom ? `${t("accueil.bonjour")} ${prenom}` : t("accueil.bonjour")}
          phrases={phrases}
          aide={t("accueil.autrePhrase")}
        />
      </View>
      <ArcheEpargne solde={solde} enCharge={enCharge} largeur={arche} onPoser={onPoser} />
    </View>
  );
}

const styles = StyleSheet.create({ scene: { alignItems: "center" } });
