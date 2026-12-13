import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { ecrireChiffres, ecrireMontant, lireMontant, type Montant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { Texte } from "@/ui/Texte";
import { couleurs } from "@/ui/theme";

import { prochainPalier } from "./progres";

// Dessin prévu pour 312 de large, puis mis à l'échelle de l'écran.
const LARGEUR = 312;
const HAUTEUR = 290;
const RAYON = 130;
const JAMBE = HAUTEUR - 156;
const PORTE = `M0 ${HAUTEUR}V156A156 156 0 0 1 312 156V${HAUTEUR}Z`;
const JAUGE = `M26 ${HAUTEUR}V156A${RAYON} ${RAYON} 0 0 1 286 156V${HAUTEUR}`;
const LONGUEUR = JAMBE * 2 + Math.PI * RAYON;
const PIECE = 100;

/** Temps de chaque étape à l'ouverture : l'arche monte, la pièce tombe, puis le montant se remplit. */
const MONTEE = 520;
const CHUTE = 760;
const REMPLISSAGE = 1100;

const Trace = Animated.createAnimatedComponent(Path);

/** Fait défiler les chiffres de l'ancien montant vers le nouveau. */
function useDefile(cible: number, attente: number, immobile: boolean): number {
  const [affiche, setAffiche] = useState(immobile ? cible : 0);
  const actuel = useRef(affiche);

  useEffect(() => {
    const depart = actuel.current;
    let image = 0;
    let debut: number | null = null;
    const avancer = (temps: number) => {
      debut ??= temps + attente;
      const part = immobile ? 1 : Math.min(1, Math.max(0, (temps - debut) / REMPLISSAGE));
      actuel.current = Math.round(depart + (cible - depart) * (1 - (1 - part) ** 3));
      setAffiche(actuel.current);
      if (part < 1) image = requestAnimationFrame(avancer);
    };
    image = requestAnimationFrame(avancer);
    return () => cancelAnimationFrame(image);
  }, [attente, cible, immobile]);

  return affiche;
}

function Solde({ solde, echelle, attente }: { solde: Montant; echelle: number; attente: number }) {
  const immobile = useReducedMotion();
  const affiche = useDefile(solde, attente, immobile);
  // La taille suit le montant final : elle ne bouge pas pendant le défilement.
  const taille = Math.min(54, 206 / (ecrireChiffres(solde).length * 0.72)) * echelle;

  return (
    <View accessible accessibilityLabel={`${t("accueil.epargne")}, ${ecrireMontant(solde)}`} style={styles.solde}>
      <Texte couleur="coton" allowFontScaling={false} style={{ fontSize: 17 * echelle, lineHeight: 22 * echelle }}>
        {t("accueil.epargne")}
      </Texte>
      <Texte
        genre="titre"
        couleur="coton"
        numberOfLines={1}
        allowFontScaling={false}
        accessibilityRole="none"
        style={{ fontSize: taille, lineHeight: taille * 1.2 }}
      >
        {ecrireChiffres(lireMontant(affiche))}
      </Texte>
      <Texte genre="fort" couleur="mais" allowFontScaling={false} style={{ fontSize: 17 * echelle, lineHeight: 22 * echelle }}>
        FCFA
      </Texte>
    </View>
  );
}

type Props = {
  solde: Montant | null;
  enCharge: boolean;
  largeur: number;
  onPoser: () => void;
};

/**
 * Le logo Nanvo en grand : l'arche garde l'épargne et se remplit jusqu'au
 * prochain palier, la pièce est le bouton pour en poser une.
 */
export function ArcheEpargne({ solde, enCharge, largeur, onPoser }: Props) {
  const immobile = useReducedMotion();
  const echelle = largeur / LARGEUR;
  const hauteur = HAUTEUR * echelle;
  const part = solde === null ? 0 : prochainPalier(solde).part;
  // Seul le premier affichage attend la fin de l'entrée. Ensuite, tout suit aussitôt.
  const [entree, setEntree] = useState(!immobile);

  const arche = useSharedValue(immobile ? 0 : hauteur);
  const piece = useSharedValue(immobile ? 0 : -hauteur * 2);
  const appui = useSharedValue(1);
  const jauge = useSharedValue(immobile ? part : 0);

  useEffect(() => {
    if (immobile) return;
    arche.value = withTiming(0, { duration: MONTEE, easing: Easing.out(Easing.back(1.2)) });
    const haut = { duration: 170, easing: Easing.out(Easing.quad) };
    const bas = { duration: 170, easing: Easing.in(Easing.quad) };
    piece.value = withSequence(
      withDelay(MONTEE * 0.6, withTiming(0, { duration: CHUTE, easing: Easing.out(Easing.bounce) })),
      // Trois petits sauts pour inviter à toucher la pièce, puis elle reste tranquille.
      withRepeat(withDelay(2600, withSequence(withTiming(-10, haut), withTiming(0, bas))), 3),
    );
    const fin = setTimeout(() => setEntree(false), MONTEE + CHUTE + REMPLISSAGE);
    return () => {
      clearTimeout(fin);
      cancelAnimation(piece);
    };
  }, [arche, immobile, piece]);

  useEffect(() => {
    const remplir = withTiming(part, { duration: REMPLISSAGE, easing: Easing.out(Easing.cubic) });
    jauge.value = immobile ? part : entree ? withDelay(MONTEE, remplir) : remplir;
    // L'attente ne concerne que l'entrée : la fin de celle-ci ne relance rien.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immobile, jauge, part]);

  const styleArche = useAnimatedStyle(() => ({ transform: [{ translateY: arche.value }] }));
  const stylePiece = useAnimatedStyle(() => ({ transform: [{ translateY: piece.value }, { scale: appui.value }] }));
  const trace = useAnimatedProps(() => ({ strokeDashoffset: LONGUEUR * (1 - jauge.value) }));

  return (
    <View style={{ width: largeur, height: hauteur }}>
      <View style={styles.cadre}>
        <Animated.View style={[StyleSheet.absoluteFill, styleArche]}>
          <Svg width={largeur} height={hauteur} viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`}>
            <Path d={PORTE} fill={couleurs.bissap} />
            <Path d={JAUGE} stroke={couleurs.nuit} strokeWidth={22} fill="none" />
            <Trace
              d={JAUGE}
              stroke={couleurs.mais}
              strokeWidth={22}
              strokeDasharray={[LONGUEUR, LONGUEUR]}
              animatedProps={trace}
              fill="none"
            />
          </Svg>
          <View style={[styles.centre, { top: 56 * echelle, height: 118 * echelle }]}>
            {solde !== null && <Solde solde={solde} echelle={echelle} attente={entree ? MONTEE : 0} />}
            {solde === null && !enCharge && (
              <Texte couleur="coton" maxFontSizeMultiplier={1.15} style={styles.indisponible}>
                {t("accueil.indisponible")}
              </Texte>
            )}
            {solde === null && enCharge && (
              <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.coton} size="large" />
            )}
          </View>
        </Animated.View>
      </View>
      <Animated.View style={[styles.piece, { width: PIECE * echelle, height: PIECE * echelle }, stylePiece]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("accueil.poser")}
          onPress={onPoser}
          onPressIn={() => {
            appui.set(withTiming(0.9, { duration: 90 }));
          }}
          onPressOut={() => {
            appui.set(withTiming(1, { duration: 160, easing: Easing.out(Easing.back(3)) }));
          }}
          style={styles.bouton}
        >
          <View style={styles.bord}>
            <Texte genre="titre" allowFontScaling={false} accessibilityRole="none" style={{ fontSize: 17 * echelle, lineHeight: 22 * echelle, letterSpacing: -0.5 }}>
              {t("accueil.piece")}
            </Texte>
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  cadre: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  centre: { position: "absolute", left: 0, right: 0, alignItems: "center", justifyContent: "center" },
  solde: { alignItems: "center" },
  indisponible: { width: "60%", textAlign: "center" },
  piece: { position: "absolute", bottom: 0, alignSelf: "center" },
  bouton: { flex: 1, borderRadius: 999, backgroundColor: couleurs.mais, padding: 6 },
  bord: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: couleurs.nuit,
    alignItems: "center",
    justifyContent: "center",
  },
});
