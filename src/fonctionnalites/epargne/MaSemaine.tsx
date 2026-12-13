import { StyleSheet, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

import { t } from "@/coeur/textes";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

import type { Piece } from "./api";
import { maSemaine } from "./progres";

const LETTRES = t("semaine.lettres").split(" ");

/** Phrase courte sur la semaine, sans jamais reprocher un jour sans pièce. */
export function ecrireSemaine(pieces: readonly Piece[]): string {
  const nombre = maSemaine(pieces).reduce((total, jour) => total + jour.pieces, 0);
  if (nombre === 0) return t("semaine.aucune");
  return `${nombre} ${t(nombre > 1 ? "semaine.pieces" : "semaine.piece")}`;
}

/** Sept places, une par jour. Chaque jour où une pièce est posée en reçoit une. */
export function MaSemaine({ pieces }: { pieces: readonly Piece[] }) {
  return (
    <View accessible accessibilityLabel={`${t("semaine.titre")}, ${ecrireSemaine(pieces)}`} style={styles.bloc}>
      <View style={styles.titre}>
        <Texte genre="fort">{t("semaine.titre")}</Texte>
        <Texte>{ecrireSemaine(pieces)}</Texte>
      </View>
      <View style={styles.jours}>
        {maSemaine(pieces).map((jour, rang) => (
          <View key={jour.jour} style={styles.jour}>
            <View
              style={[
                styles.place,
                jour.moment === "aujourdhui" && styles.aujourdhui,
                jour.moment === "avenir" && styles.avenir,
              ]}
            >
              {jour.pieces > 0 && (
                <Animated.View entering={ZoomIn.delay(1700 + rang * 80).duration(300)} style={styles.piece}>
                  {jour.pieces > 1 && (
                    <Texte genre="fort" allowFontScaling={false}>
                      {jour.pieces}
                    </Texte>
                  )}
                </Animated.View>
              )}
            </View>
            <Texte genre={jour.moment === "aujourdhui" ? "fort" : "texte"} allowFontScaling={false}>
              {LETTRES[rang]}
            </Texte>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: espaces.s },
  titre: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: espaces.m },
  jours: { flexDirection: "row", justifyContent: "space-between" },
  jour: { alignItems: "center", gap: espaces.xs },
  place: { width: 38, height: 38, borderRadius: 19, backgroundColor: couleurs.dragee },
  aujourdhui: { borderWidth: 2, borderColor: couleurs.bissap },
  avenir: { backgroundColor: couleurs.coton, borderWidth: 2, borderColor: couleurs.dragee },
  piece: {
    ...StyleSheet.absoluteFill,
    borderRadius: 19,
    backgroundColor: couleurs.mais,
    borderWidth: 2,
    borderColor: couleurs.nuit,
    alignItems: "center",
    justifyContent: "center",
  },
});
