import type { ReactNode } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HAUT_PANNEAU } from "./Entete";
import { couleurs, espaces } from "./theme";

type Props = {
  /** Ce qui se pose sur le bandeau bissap. */
  haut: ReactNode;
  children: ReactNode;
  recharge: boolean;
  onRecharger: () => void;
};

/** Bandeau bissap et panneau blanc des écrans principaux. Se recharge en tirant vers le bas. */
export function EcranOnglet({ haut, children, recharge, onRecharger }: Props) {
  const marges = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.fond}
      contentContainerStyle={styles.page}
      refreshControl={
        <RefreshControl
          refreshing={recharge}
          onRefresh={onRecharger}
          colors={[couleurs.bissap]}
          tintColor={couleurs.coton}
        />
      }
    >
      <View style={[styles.haut, { paddingTop: marges.top + espaces.l }]}>{haut}</View>
      <View style={styles.panneau}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fond: { backgroundColor: couleurs.bissap },
  page: { flexGrow: 1 },
  haut: { paddingHorizontal: espaces.l, paddingBottom: espaces.xl, gap: espaces.l },
  panneau: {
    flexGrow: 1,
    backgroundColor: couleurs.coton,
    padding: espaces.l,
    ...HAUT_PANNEAU,
    gap: espaces.l,
  },
});
