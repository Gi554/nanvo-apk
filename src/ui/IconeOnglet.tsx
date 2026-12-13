import Svg, { Circle, Path } from "react-native-svg";

import { N, PIECE } from "./formes";
import { couleurs } from "./theme";

/** Les formes du logo : l'arche à la pièce pour l'accueil, la pièce sur l'arche pour le profil. */
export function IconeOnglet({ nom, actif }: { nom: "accueil" | "profil"; actif: boolean }) {
  const trait = actif ? couleurs.bissap : couleurs.gris;
  const piece = actif ? couleurs.mais : couleurs.gris;
  return (
    <Svg width={26} height={26} viewBox="0 0 240 240">
      {nom === "accueil" ? (
        <>
          <Path d={N} fill={trait} />
          <Circle {...PIECE} fill={piece} />
        </>
      ) : (
        <>
          <Circle cx={120} cy={56} r={56} fill={piece} />
          <Path d="M10 240A110 110 0 0 1 230 240Z" fill={trait} />
        </>
      )}
    </Svg>
  );
}
