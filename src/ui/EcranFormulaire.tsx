import { router } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Entete, HAUT_PANNEAU, type PropsEntete } from "./Entete";
import { couleurs, espaces } from "./theme";

type Props = Pick<PropsEntete, "titre" | "personnage" | "plaque"> & {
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
  plaque,
  children,
  onRetour = ecranPrecedent,
  onRecharger,
  recharge = false,
}: Props) {
  const marges = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.fond}>
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
        // Sur iPhone, on ne peut tirer pour recharger que si la page rebondit.
        bounces={!!onRecharger}
        refreshControl={
          onRecharger && (
            <RefreshControl
              refreshing={recharge}
              onRefresh={onRecharger}
              colors={[couleurs.bissap]}
              tintColor={couleurs.coton}
            />
          )
        }
      >
        <Entete titre={titre} personnage={personnage} onRetour={onRetour} plaque={plaque} />
        <View style={[styles.panneau, { paddingBottom: marges.bottom + espaces.l }]}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: couleurs.bissap },
  page: { flexGrow: 1 },
  panneau: {
    flexGrow: 1,
    backgroundColor: couleurs.coton,
    padding: espaces.l,
    ...HAUT_PANNEAU,
    gap: espaces.l,
  },
});
