import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { ecrireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

import type { Objectif } from "./api";
import { ArcheObjectif } from "./ArcheObjectif";

const LARGEUR = 100;

export const ecrirePart = ({ part }: Pick<Objectif, "part">) => `${Math.floor(part * 100)} %`;

/** Les objectifs côte à côte, et une arche vide pour en ajouter un. */
export function MesObjectifs({ objectifs }: { objectifs: Objectif[] }) {
  return (
    <View style={styles.bloc}>
      <Texte genre="fort" accessibilityRole="header">
        {t("objectifs.titre")}
      </Texte>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bande} contentContainerStyle={styles.liste}>
        {objectifs.map((objectif, rang) => (
          <Pressable
            key={objectif.id}
            accessibilityRole="button"
            accessibilityLabel={`${objectif.nom}, ${ecrireMontant(objectif.solde)} ${t("objectif.sur")} ${ecrireMontant(objectif.but)}${objectif.coffre ? `, ${t("coffre.titre")}` : ""}`}
            onPress={() => router.push({ pathname: "/objectif/[id]", params: { id: objectif.id } })}
            style={({ pressed }) => [styles.carte, pressed && styles.appuye]}
          >
            <ArcheObjectif objectif={objectif} largeur={LARGEUR} rang={rang} />
            <Texte genre="fort" numberOfLines={1} maxFontSizeMultiplier={1.15} style={styles.nom}>
              {objectif.nom}
            </Texte>
            <Texte maxFontSizeMultiplier={1.15} style={styles.part}>
              {ecrirePart(objectif)}
            </Texte>
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("objectif.nouveau")}
          onPress={() => router.push("/nouvel-objectif")}
          style={({ pressed }) => [styles.carte, pressed && styles.appuye]}
        >
          <View style={styles.vide}>
            <Svg width={36} height={36} viewBox="0 0 36 36">
              <Path d="M18 4V32M4 18H32" stroke={couleurs.bissap} strokeWidth={6} strokeLinecap="round" />
            </Svg>
          </View>
          <Texte genre="fort" maxFontSizeMultiplier={1.15} style={styles.nom}>
            {t("objectifs.ajouter")}
          </Texte>
        </Pressable>
        {objectifs.length === 0 && <Texte style={styles.invitation}>{t("objectifs.vide")}</Texte>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: espaces.s },
  // La bande va d'un bord à l'autre de l'écran : on voit qu'elle se fait glisser.
  bande: { marginHorizontal: -espaces.l },
  liste: { paddingHorizontal: espaces.l, paddingBottom: espaces.xs, gap: espaces.m },
  carte: { width: LARGEUR, alignItems: "center" },
  appuye: { transform: [{ scale: 0.95 }] },
  nom: { fontSize: 16, lineHeight: 22, marginTop: espaces.s },
  part: { fontSize: 16, lineHeight: 22 },
  vide: {
    width: LARGEUR,
    height: LARGEUR * 1.12,
    borderTopLeftRadius: LARGEUR / 2,
    borderTopRightRadius: LARGEUR / 2,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: couleurs.bissap,
    alignItems: "center",
    justifyContent: "center",
  },
  invitation: { width: 180, alignSelf: "center" },
});
