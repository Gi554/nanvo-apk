import { useEffect, useState } from "react";
import { BackHandler, Keyboard, Linking, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { t } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { LogoAnime } from "@/ui/LogoAnime";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

/** Recouvre tout : cette version n'est plus acceptée par le serveur. */
export function EcranMiseAJour({ adresse }: { adresse: string }) {
  const { width } = useWindowDimensions();
  const marges = useSafeAreaInsets();
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    Keyboard.dismiss();
    const retour = BackHandler.addEventListener("hardwareBackPress", () => {
      BackHandler.exitApp();
      return true;
    });
    return () => retour.remove();
  }, []);

  return (
    <View
      accessibilityViewIsModal
      style={[styles.fond, { paddingTop: marges.top + espaces.xl, paddingBottom: marges.bottom + espaces.l }]}
    >
      <LogoAnime largeur={Math.min(width * 0.5, 220)} pose />
      <View style={styles.textes}>
        <Texte genre="titre" couleur="coton">
          {t("miseAJour.titre")}
        </Texte>
        <Texte couleur="coton">{t("miseAJour.texte")}</Texte>
        {echec && (
          <Texte couleur="coton" accessibilityLiveRegion="polite">
            {t("miseAJour.echec")}
          </Texte>
        )}
      </View>
      <Bouton
        titre={t("miseAJour.bouton")}
        onPress={() => {
          setEchec(false);
          Linking.openURL(adresse).catch(() => setEchec(true));
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fond: {
    ...StyleSheet.absoluteFill,
    backgroundColor: couleurs.bissap,
    paddingHorizontal: espaces.l,
    justifyContent: "space-between",
  },
  textes: { gap: espaces.s },
});
