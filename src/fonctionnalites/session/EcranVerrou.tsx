import { useEffect } from "react";
import { BackHandler, Keyboard, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { t } from "@/coeur/textes";
import { deverrouiller } from "@/coeur/verrou";
import { Bouton } from "@/ui/Bouton";
import { LogoAnime } from "@/ui/LogoAnime";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

import { useDeconnecter } from "./hooks";

function Demande() {
  const deconnecter = useDeconnecter();

  useEffect(() => {
    Keyboard.dismiss();
    void deverrouiller();
    // Le bouton retour ne doit pas agir sur l'écran caché dessous.
    const retour = BackHandler.addEventListener("hardwareBackPress", () => {
      BackHandler.exitApp();
      return true;
    });
    return () => retour.remove();
  }, []);

  return (
    <>
      <View style={styles.textes}>
        <Texte genre="titre" couleur="coton">
          {t("verrou.titre")}
        </Texte>
        <Texte couleur="coton">{t("verrou.texte")}</Texte>
      </View>
      <View style={styles.boutons}>
        <Bouton titre={t("verrou.bouton")} onPress={() => void deverrouiller()} />
        <Bouton
          genre="discret"
          titre={t("profil.deconnexion")}
          onPress={() => deconnecter.mutate()}
          enCours={deconnecter.isPending}
        />
      </View>
    </>
  );
}

/** Recouvre tout. Sans demande tant que l'appli est seulement passée en arrière-plan. */
export function EcranVerrou({ verrouille }: { verrouille: boolean }) {
  const { width } = useWindowDimensions();
  const marges = useSafeAreaInsets();
  return (
    <View
      accessibilityViewIsModal={verrouille}
      style={[styles.fond, { paddingTop: marges.top + espaces.xl, paddingBottom: marges.bottom + espaces.l }]}
    >
      <LogoAnime largeur={Math.min(width * 0.5, 220)} pose />
      {verrouille && <Demande />}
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
  boutons: { gap: espaces.m },
});
