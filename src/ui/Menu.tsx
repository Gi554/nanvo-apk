import { router, usePathname, type Href } from "expo-router";
import { useEffect, useState } from "react";
import { Keyboard, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { t } from "@/coeur/textes";

import { IconeOnglet } from "./IconeOnglet";
import { Texte } from "./Texte";
import { couleurs, espaces } from "./theme";

const ONGLETS = ["accueil", "tontines", "profil"] as const;
type Onglet = (typeof ONGLETS)[number];

/** Les écrans rangés ailleurs qu'à l'accueil, par le premier mot de leur adresse. */
const RANGES: Record<string, Onglet> = {
  tontines: "tontines",
  tontine: "tontines",
  "nouvelle-tontine": "tontines",
  rejoindre: "tontines",
  profil: "profil",
  "modifier-profil": "profil",
  "mot-de-passe": "profil",
  "changer-numero": "profil",
  "code-retrait": "profil",
  "supprimer-compte": "profil",
  documents: "profil",
  attestations: "profil",
  carnet: "profil",
  rappel: "profil",
  aide: "profil",
};

export const ongletDe = (chemin: string): Onglet => RANGES[chemin.split("/")[1] ?? ""] ?? "accueil";

function useClavierOuvert() {
  const [ouvert, setOuvert] = useState(false);
  useEffect(() => {
    const ecoutes = [
      Keyboard.addListener("keyboardDidShow", () => setOuvert(true)),
      Keyboard.addListener("keyboardDidHide", () => setOuvert(false)),
    ];
    return () => ecoutes.forEach((ecoute) => ecoute.remove());
  }, []);
  return ouvert;
}

/** Le menu du bas, présent sur tous les écrans du membre. Il laisse sa place au clavier. */
export function Menu() {
  const marges = useSafeAreaInsets();
  const chemin = usePathname();
  const actif = ongletDe(chemin);
  if (useClavierOuvert()) return null;

  return (
    <View accessibilityRole="tablist" style={[styles.menu, { paddingBottom: marges.bottom }]}>
      {ONGLETS.map((nom) => {
        const choisi = nom === actif;
        const adresse: Href = `/${nom}`;
        return (
          <Pressable
            key={nom}
            accessibilityRole="tab"
            accessibilityState={{ selected: choisi }}
            accessibilityLabel={t(`onglet.${nom}`)}
            // Ferme les écrans ouverts par-dessus les onglets, au lieu de les empiler.
            onPress={() => chemin !== adresse && router.dismissTo(adresse)}
            style={styles.onglet}
          >
            <IconeOnglet nom={nom} actif={choisi} />
            <Texte genre="fort" couleur={choisi ? "bissap" : "gris"} style={styles.nom} allowFontScaling={false}>
              {t(`onglet.${nom}`)}
            </Texte>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  menu: { flexDirection: "row", backgroundColor: couleurs.coton, borderTopWidth: 1, borderTopColor: couleurs.dragee },
  onglet: { flex: 1, height: 68, paddingTop: espaces.s, alignItems: "center" },
  nom: { fontSize: 16, lineHeight: 20 },
});
