import { Onest_500Medium } from "@expo-google-fonts/onest/500Medium";
import { Onest_700Bold } from "@expo-google-fonts/onest/700Bold";
import { Unbounded_800ExtraBold } from "@expo-google-fonts/unbounded/800ExtraBold";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { restaurerJetons, useJetons } from "@/coeur/jetons";
import { requetes } from "@/coeur/requetes";
import { suivreVerrou, useVerrou } from "@/coeur/verrou";
import { EcranVerrou } from "@/fonctionnalites/session/EcranVerrou";
import { EcranMiseAJour } from "@/fonctionnalites/version/EcranMiseAJour";
import { useMiseAJour } from "@/fonctionnalites/version/hooks";
import { Ouverture, useOuverture } from "@/ui/Ouverture";
import { couleurs, polices } from "@/ui/theme";

void SplashScreen.preventAutoHideAsync();

export default function Racine() {
  const [chargees, erreur] = useFonts({
    [polices.titre]: Unbounded_800ExtraBold,
    [polices.texte]: Onest_500Medium,
    [polices.fort]: Onest_700Bold,
  });
  const etat = useJetons((s) => s.etat);
  const verrou = useVerrou((s) => s.etat);
  const levee = useOuverture((s) => s.levee);
  const miseAJour = useMiseAJour();
  const verrouille = etat === "connecte" && verrou !== "ouvert";
  const cache = verrouille || miseAJour !== null;
  // Si une police ne charge pas, on ouvre quand même avec celle du téléphone.
  const pret = (chargees || erreur !== null) && etat !== "chargement";

  useEffect(() => {
    void restaurerJetons();
    return suivreVerrou();
  }, []);

  useEffect(() => {
    if (pret) void SplashScreen.hideAsync();
  }, [pret]);

  if (!pret) return null;

  return (
    <QueryClientProvider client={requetes}>
      <StatusBar style="light" />
      {/* Les écrans restent en place dessous : un paiement en cours n'est pas perdu. */}
      <View
        style={styles.ecrans}
        accessibilityElementsHidden={cache}
        importantForAccessibility={cache ? "no-hide-descendants" : "auto"}
      >
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: couleurs.bissap } }}>
          <Stack.Protected guard={etat === "connecte"}>
            <Stack.Screen name="(membre)" />
          </Stack.Protected>
          <Stack.Protected guard={etat === "anonyme"}>
            <Stack.Screen name="(entree)" />
          </Stack.Protected>
        </Stack>
      </View>
      {/* L'empreinte n'est demandée qu'une fois le rideau levé. */}
      {verrouille && !miseAJour && <EcranVerrou verrouille={verrou === "verrouille" && levee} />}
      {miseAJour && <EcranMiseAJour adresse={miseAJour} />}
      <Ouverture />
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({ ecrans: { flex: 1 } });
