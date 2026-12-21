import { StyleSheet, View } from "react-native";

import { t } from "@/coeur/textes";
import { Bandeau } from "@/ui/EcranOnglet";
import { Texte } from "@/ui/Texte";
import { espaces } from "@/ui/theme";

import type { ResumeTontine } from "./api";

export type PropsHaut = { tontines: ResumeTontine[] | undefined };

/** Le haut de la liste des tontines. Sur iPhone, HautTontines.ios.tsx prend sa place. */
export function HautTontines(_: PropsHaut) {
  return (
    <Bandeau>
      <View style={styles.haut}>
        <Texte genre="titre" couleur="coton" style={styles.titre} maxFontSizeMultiplier={1.1}>
          {t("tontines.titre")}
        </Texte>
        <Texte couleur="coton">{t("tontines.texte")}</Texte>
      </View>
    </Bandeau>
  );
}

const styles = StyleSheet.create({
  haut: { gap: espaces.s },
  titre: { fontSize: 28, lineHeight: 34 },
});
