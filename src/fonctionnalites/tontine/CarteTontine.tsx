import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

import { t } from "@/coeur/textes";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

import { tourAPayer, type ResumeTontine } from "./api";
import { useTours } from "./hooks";
import { nomMembre } from "./ListeMembres";

const COTE = 84;
const POINT = 16;
/** Au-delà, les pièces se toucheraient : le texte donne alors le vrai compte. */
const PLACES = 12;

/** Les membres en rond. Une pièce pleine pour chaque part déjà payée. */
function Cercle({ payees, attendues }: { payees: number; attendues: number }) {
  const places = Math.min(PLACES, attendues);
  const pleines = Math.round((payees / Math.max(1, attendues)) * places);
  return (
    <View style={styles.cercle}>
      {Array.from({ length: places }, (_, i) => {
        const angle = (i / places) * 2 * Math.PI - Math.PI / 2;
        const rayon = (COTE - POINT) / 2;
        return (
          <Animated.View
            key={i}
            entering={ZoomIn.delay(i * 60).duration(220)}
            style={[
              styles.point,
              i < pleines && styles.plein,
              { left: rayon + rayon * Math.cos(angle), top: rayon + rayon * Math.sin(angle) },
            ]}
          />
        );
      })}
      <Texte genre="fort" allowFontScaling={false}>
        {payees}/{attendues}
      </Texte>
    </View>
  );
}

/** Où en est une tontine en cours, et ce que le membre doit y faire. */
export function CarteTontine({ tontine, moi }: { tontine: ResumeTontine; moi: number | undefined }) {
  const { data: tours } = useTours(tontine.id);
  const courant = tours?.find((tour) => tour.enCours);
  // Sans tour en cours ni réponse, l'onglet Tontines suffit : pas de carte vide.
  if (!tours || !courant) return null;

  const aPayer = tourAPayer(tours)?.maPart === "due";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/tontine/[id]", params: { id: tontine.id } })}
      style={({ pressed }) => [styles.carte, pressed && styles.appuye]}
    >
      <Cercle payees={courant.payees} attendues={courant.attendues} />
      <View style={styles.textes}>
        <Texte numberOfLines={1}>{tontine.nom}</Texte>
        <Texte genre="fort">
          {courant.recoit.id === moi ? t("ronde.jeRecois") : `${nomMembre(courant.recoit)} ${t("ronde.recoit")}`}
        </Texte>
        {aPayer && (
          <View style={styles.part}>
            <Texte genre="fort" couleur="coton" style={styles.petit}>
              {t("accueil.partAPayer")}
            </Texte>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaces.m,
    padding: espaces.m,
    borderRadius: 24,
    backgroundColor: couleurs.ciel,
  },
  appuye: { opacity: 0.8 },
  cercle: { width: COTE, height: COTE, alignItems: "center", justifyContent: "center" },
  point: {
    position: "absolute",
    width: POINT,
    height: POINT,
    borderRadius: POINT / 2,
    borderWidth: 2,
    borderColor: couleurs.nuit,
    backgroundColor: couleurs.coton,
  },
  plein: { backgroundColor: couleurs.mais },
  textes: { flex: 1, minWidth: 0, gap: espaces.xs },
  part: {
    alignSelf: "flex-start",
    backgroundColor: couleurs.bissap,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: espaces.xs,
  },
  petit: { fontSize: 16, lineHeight: 22 },
});
