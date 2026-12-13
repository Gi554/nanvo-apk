import { Onest_500Medium } from "@expo-google-fonts/onest/500Medium";
import { Onest_700Bold } from "@expo-google-fonts/onest/700Bold";
import { Unbounded_800ExtraBold } from "@expo-google-fonts/unbounded/800ExtraBold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { couleurs, polices } from "@/ui/theme";

void SplashScreen.preventAutoHideAsync();

export default function Racine() {
  const [chargees, erreur] = useFonts({
    [polices.titre]: Unbounded_800ExtraBold,
    [polices.texte]: Onest_500Medium,
    [polices.fort]: Onest_700Bold,
  });
  // Si une police ne charge pas, on ouvre quand même avec celle du téléphone.
  const pret = chargees || erreur !== null;

  useEffect(() => {
    if (pret) void SplashScreen.hideAsync();
  }, [pret]);

  if (!pret) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: couleurs.bissap } }} />
    </>
  );
}
