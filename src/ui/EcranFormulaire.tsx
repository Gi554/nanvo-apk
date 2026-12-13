import { router } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Pressable, RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { t } from "@/coeur/textes";

import { Personnage, type NomPersonnage } from "./Personnage";
import { Texte } from "./Texte";
import { couleurs, espaces } from "./theme";

type Props = {
  titre: string;
  personnage: NomPersonnage;
  children: ReactNode;
  /** Par défaut, revient à l'écran précédent. */
  onRetour?: () => void;
  /** Permet de recharger en tirant vers le bas. */
  onRecharger?: () => void;
  recharge?: boolean;
};

const ecranPrecedent = () => (router.canGoBack() ? router.back() : router.replace("/"));

/** Bandeau bissap et panneau blanc en forme d'arche, commun aux écrans où l'on écrit. */
export function EcranFormulaire({
  titre,
  personnage,
  children,
  onRetour = ecranPrecedent,
  onRecharger,
  recharge = false,
}: Props) {
  const marges = useSafeAreaInsets();
  const etroit = useWindowDimensions().width < 360;
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.fond}>
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        refreshControl={
          onRecharger && <RefreshControl refreshing={recharge} onRefresh={onRecharger} colors={[couleurs.bissap]} />
        }
      >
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
        <View style={[styles.panneau, { paddingBottom: marges.bottom + espaces.l }]}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: couleurs.bissap },
  page: { flexGrow: 1 },
  bandeau: { paddingHorizontal: espaces.l, gap: espaces.xs },
  retour: { width: 48, height: 48, marginLeft: -12, alignItems: "center", justifyContent: "center" },
  // Le buste touche le panneau blanc : il semble se tenir derrière.
  entete: { flexDirection: "row", alignItems: "flex-end", gap: espaces.s, paddingRight: espaces.l },
  titre: { flex: 1, minWidth: 0, paddingBottom: espaces.l, fontSize: 24, lineHeight: 30 },
  titreEtroit: { fontSize: 21, lineHeight: 27 },
  panneau: {
    flexGrow: 1,
    backgroundColor: couleurs.coton,
    borderTopRightRadius: 72,
    padding: espaces.l,
    paddingTop: espaces.xl,
    gap: espaces.l,
  },
});
