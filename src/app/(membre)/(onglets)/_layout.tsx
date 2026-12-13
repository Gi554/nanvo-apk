import { Tabs } from "expo-router/js-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { t } from "@/coeur/textes";
import { IconeOnglet } from "@/ui/IconeOnglet";
import { couleurs, espaces, polices } from "@/ui/theme";

export const unstable_settings = { initialRouteName: "accueil" };

const HAUTEUR = 68;

export default function Onglets() {
  const marges = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: couleurs.bissap },
        tabBarActiveTintColor: couleurs.bissap,
        tabBarInactiveTintColor: couleurs.gris,
        tabBarLabelPosition: "below-icon",
        tabBarLabelStyle: { fontFamily: polices.fort, fontSize: 16, lineHeight: 20 },
        tabBarAllowFontScaling: false,
        tabBarStyle: {
          height: HAUTEUR + marges.bottom,
          paddingTop: espaces.s,
          backgroundColor: couleurs.coton,
          borderTopColor: couleurs.dragee,
        },
      }}
    >
      <Tabs.Screen
        name="accueil"
        options={{
          title: t("onglet.accueil"),
          tabBarIcon: ({ focused }) => <IconeOnglet nom="accueil" actif={focused} />,
        }}
      />
      <Tabs.Screen
        name="tontines"
        options={{
          title: t("onglet.tontines"),
          tabBarIcon: ({ focused }) => <IconeOnglet nom="tontines" actif={focused} />,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: t("onglet.profil"),
          tabBarIcon: ({ focused }) => <IconeOnglet nom="profil" actif={focused} />,
        }}
      />
    </Tabs>
  );
}
