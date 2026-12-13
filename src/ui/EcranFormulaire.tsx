import { router } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";

import { t } from "@/coeur/textes";

import { N, PIECE } from "./formes";
import { Texte } from "./Texte";
import { couleurs, espaces } from "./theme";

type Props = {
  titre: string;
  children: ReactNode;
  /** Par défaut, revient à l'écran précédent. */
  onRetour?: () => void;
};

const ecranPrecedent = () => (router.canGoBack() ? router.back() : router.replace("/"));

/** Bandeau bissap et panneau blanc en forme d'arche, commun aux écrans où l'on écrit. */
export function EcranFormulaire({ titre, children, onRetour = ecranPrecedent }: Props) {
  const marges = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.fond}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" bounces={false}>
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
            <Texte genre="titre" couleur="coton" style={styles.titre}>
              {titre}
            </Texte>
            {/* Provisoire : la place du personnage de l'écran. */}
            <Svg width={72} height={72} viewBox="0 0 240 240" importantForAccessibility="no" style={styles.symbole}>
              <Path d={N} fill={couleurs.dragee} />
              <Circle {...PIECE} fill={couleurs.mais} />
            </Svg>
          </View>
        </View>
        <View style={[styles.panneau, { paddingBottom: marges.bottom + espaces.l }]}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: couleurs.bissap },
  page: { flexGrow: 1 },
  bandeau: { paddingHorizontal: espaces.l, paddingBottom: espaces.l, gap: espaces.s },
  retour: { width: 48, height: 48, marginLeft: -12, alignItems: "center", justifyContent: "center" },
  entete: { flexDirection: "row", alignItems: "flex-end", gap: espaces.m },
  symbole: { flexShrink: 0 },
  titre: { flex: 1, minWidth: 0, fontSize: 28, lineHeight: 34 },
  panneau: {
    flexGrow: 1,
    backgroundColor: couleurs.coton,
    borderTopRightRadius: 72,
    padding: espaces.l,
    paddingTop: espaces.xl,
    gap: espaces.l,
  },
});
