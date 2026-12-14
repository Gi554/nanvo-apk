import { View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";

import { t } from "@/coeur/textes";

import { HAUTEUR_LETTRE, LARGEUR_MOT, N, PIECE, SUITE } from "./formes";
import { couleurs } from "./theme";

/** Le nom en toutes lettres, blanc sur fond sombre. Il se déploie une seule fois, dans Ouverture. */
export function Logo({ largeur }: { largeur: number }) {
  const hauteur = (largeur * HAUTEUR_LETTRE) / LARGEUR_MOT;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={t("marque.nom")}>
      <Svg width={largeur} height={hauteur} viewBox={`0 0 ${LARGEUR_MOT} ${HAUTEUR_LETTRE}`}>
        <Path d={N} fill={couleurs.coton} />
        <Circle {...PIECE} fill={couleurs.mais} />
        {SUITE.map(({ x, trace }) => (
          <G key={x} transform={`translate(${x} 0)`}>
            <Path d={trace} fill={couleurs.coton} fillRule="evenodd" />
          </G>
        ))}
      </Svg>
    </View>
  );
}
