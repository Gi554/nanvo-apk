import Svg, { Circle, Path } from "react-native-svg";

import { N, PIECE } from "./formes";
import { couleurs } from "./theme";

type Props = { nom: "accueil" | "tontines" | "profil"; actif: boolean };

/** Les formes du logo : l'arche à la pièce, des pièces en rond pour les tontines, la pièce sur l'arche pour le profil. */
export function IconeOnglet({ nom, actif }: Props) {
  const trait = actif ? couleurs.bissap : couleurs.gris;
  const piece = actif ? couleurs.mais : couleurs.gris;
  return (
    <Svg width={26} height={26} viewBox="0 0 240 240">
      {nom === "accueil" && (
        <>
          <Path d={N} fill={trait} />
          <Circle {...PIECE} fill={piece} />
        </>
      )}
      {nom === "tontines" && (
        <>
          <Circle cx={120} cy={56} r={52} fill={piece} />
          <Circle cx={56} cy={176} r={52} fill={trait} />
          <Circle cx={184} cy={176} r={52} fill={trait} />
        </>
      )}
      {nom === "profil" && (
        <>
          <Circle cx={120} cy={56} r={56} fill={piece} />
          <Path d="M10 240A110 110 0 0 1 230 240Z" fill={trait} />
        </>
      )}
    </Svg>
  );
}
