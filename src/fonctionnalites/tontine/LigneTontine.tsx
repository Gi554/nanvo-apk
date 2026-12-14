import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { ecrireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces, type Couleur } from "@/ui/theme";

import type { EtatTontine, ResumeTontine } from "./api";

const FOND: Record<EtatTontine, Couleur> = { preparation: "ciel", enCours: "mais", pause: "dragee", terminee: "coton" };

const ecrireNombre = (nombre: number) => `${nombre} ${t(nombre > 1 ? "tontine.membres.pluriel" : "tontine.membre")}`;

export function LigneTontine({ tontine, onPress }: { tontine: ResumeTontine; onPress: () => void }) {
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.ligne, pressed && styles.appuye]}
    >
      <View style={[styles.piece, { backgroundColor: couleurs[FOND[tontine.etat]] }]} />
      <View style={styles.milieu}>
        <Texte genre="fort" numberOfLines={2}>
          {tontine.nom}
        </Texte>
        <Texte style={styles.petit}>
          {ecrireMontant(tontine.part)} {t(`frequence.${tontine.frequence}`).toLowerCase()}
        </Texte>
        <Texte style={styles.petit}>
          {ecrireNombre(tontine.nombre)} · {t(`tontine.${tontine.etat}`).toLowerCase()}
        </Texte>
        {tontine.aRepondre > 0 && (
          <Texte genre="fort" couleur="bissap" style={styles.petit}>
            {tontine.aRepondre} {t(tontine.aRepondre > 1 ? "demandes.pluriel" : "demandes.une")}
          </Texte>
        )}
      </View>
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path d="M9 4L17 12L9 20" stroke={couleurs.bissap} strokeWidth={3} fill="none" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaces.m,
    paddingVertical: espaces.m,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.dragee,
  },
  appuye: { opacity: 0.7 },
  piece: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: couleurs.nuit },
  milieu: { flex: 1, minWidth: 0 },
  petit: { fontSize: 16, lineHeight: 22 },
});
