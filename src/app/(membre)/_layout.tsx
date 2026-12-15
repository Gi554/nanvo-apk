import { Stack } from "expo-router";
import { StyleSheet, View } from "react-native";
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";

import { Menu } from "@/ui/Menu";
import { couleurs } from "@/ui/theme";

// Après la connexion ou à la réouverture, le membre arrive toujours sur l'accueil.
export const unstable_settings = { anchor: "(onglets)" };

export default function Groupe() {
  const marges = useSafeAreaInsets();
  return (
    <View style={styles.fond}>
      {/* Le menu couvre déjà la marge du bas : les écrans n'ont plus à la laisser. */}
      <SafeAreaInsetsContext.Provider value={{ ...marges, bottom: 0 }}>
        <View style={styles.ecran}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: couleurs.bissap } }}>
            <Stack.Screen name="(onglets)" />
            <Stack.Screen name="poser" />
            <Stack.Screen name="paiement/[id]" />
            <Stack.Screen name="nouvel-objectif" />
            <Stack.Screen name="objectif/[id]" />
            <Stack.Screen name="objectif/modifier/[id]" />
            <Stack.Screen name="nouvelle-tontine" />
            <Stack.Screen name="rejoindre" />
            <Stack.Screen name="tontine/[id]" />
            <Stack.Screen name="tontine/ordre/[id]" />
            <Stack.Screen name="tontine/payer/[id]" />
            <Stack.Screen name="historique" />
            <Stack.Screen name="piece/[id]" />
            <Stack.Screen name="retirer" />
            <Stack.Screen name="retraits" />
            <Stack.Screen name="retraite" />
            <Stack.Screen name="attestations" />
            <Stack.Screen name="carnet" />
            <Stack.Screen name="rappel" />
            <Stack.Screen name="aide" />
            <Stack.Screen name="documents" />
            <Stack.Screen name="modifier-profil" />
            <Stack.Screen name="mot-de-passe" />
            <Stack.Screen name="supprimer-compte" />
            <Stack.Screen name="changer-numero" />
            <Stack.Screen name="code-retrait" />
          </Stack>
        </View>
      </SafeAreaInsetsContext.Provider>
      <Menu />
    </View>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: couleurs.coton },
  ecran: { flex: 1 },
});
