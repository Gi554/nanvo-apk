import { Tabs } from "expo-router/js-tabs";

import { couleurs } from "@/ui/theme";

export const unstable_settings = { initialRouteName: "accueil" };

/** Le menu lui-même est dans le groupe « membre » : il reste visible sur les autres écrans. */
export default function Onglets() {
  return (
    <Tabs
      tabBar={() => null}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: couleurs.bissap } }}
    >
      <Tabs.Screen name="accueil" />
      <Tabs.Screen name="tontines" />
      <Tabs.Screen name="profil" />
    </Tabs>
  );
}
