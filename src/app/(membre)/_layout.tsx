import { Stack } from "expo-router";

import { couleurs } from "@/ui/theme";

// Après la connexion ou à la réouverture, le membre arrive toujours sur l'accueil.
export const unstable_settings = { anchor: "accueil" };

export default function Groupe() {
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: couleurs.bissap } }}
    >
      <Stack.Screen name="accueil" />
      <Stack.Screen name="poser" />
      <Stack.Screen name="paiement/[id]" />
    </Stack>
  );
}
