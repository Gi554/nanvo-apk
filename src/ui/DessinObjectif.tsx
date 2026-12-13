import Svg, { Circle, Path, Rect } from "react-native-svg";

import { couleurs, type Couleur } from "./theme";

export type GenreDessin = "ecole" | "transport" | "maison" | "commerce" | "fete" | "sante" | "autre";

/** Couleur de l'arche de chaque genre d'objectif. */
export const FOND_GENRE: Record<GenreDessin, Couleur> = {
  ecole: "ciel", transport: "dragee", maison: "mais", commerce: "ciel", fete: "dragee", sante: "ciel", autre: "dragee",
};

const { bissap, coton, mais, nuit, palme } = couleurs;

/** Petites scènes simples, dessinées dans un carré de 240, dans l'esprit des carreaux du pagne. */
const DESSINS: Record<GenreDessin, React.ReactNode> = {
  // Un livre ouvert.
  ecole: (
    <>
      <Path d="M120 78C96 56 62 52 28 58V182C62 176 96 180 120 202Z" fill={coton} stroke={nuit} strokeWidth={10} strokeLinejoin="round" />
      <Path d="M120 78C144 56 178 52 212 58V182C178 176 144 180 120 202Z" fill={mais} stroke={nuit} strokeWidth={10} strokeLinejoin="round" />
    </>
  ),
  // Deux roues et un guidon.
  transport: (
    <>
      <Path d="M62 162L98 100H156L180 162M156 100L146 62H118" stroke={bissap} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Circle cx={62} cy={164} r={34} fill={mais} stroke={nuit} strokeWidth={14} />
      <Circle cx={180} cy={164} r={34} fill={mais} stroke={nuit} strokeWidth={14} />
    </>
  ),
  maison: (
    <>
      <Rect x={50} y={104} width={140} height={106} fill={coton} />
      <Path d="M24 114L120 34L216 114Z" fill={bissap} />
      <Path d="M94 210V164A26 26 0 0 1 146 164V210Z" fill={nuit} />
    </>
  ),
  // Un étal et son auvent.
  commerce: (
    <>
      <Rect x={44} y={96} width={152} height={114} fill={coton} />
      <Rect x={68} y={150} width={104} height={60} fill={mais} />
      <Path d="M36 44H204V100A28 28 0 0 1 148 100A28 28 0 0 1 92 100A28 28 0 0 1 36 100Z" fill={bissap} />
      <Path d="M92 44H148V100A28 28 0 0 1 92 100Z" fill={mais} />
    </>
  ),
  // Un tambour.
  fete: (
    <>
      <Path d="M52 78H188L160 206H80Z" fill={bissap} />
      <Path d="M52 78L98 206L120 78L142 206L188 78" stroke={mais} strokeWidth={9} fill="none" />
      <Path d="M52 54H188A22 22 0 0 1 188 98H52A22 22 0 0 1 52 54Z" fill={coton} stroke={nuit} strokeWidth={10} />
    </>
  ),
  sante: (
    <>
      <Circle cx={120} cy={120} r={92} fill={coton} />
      <Path d="M98 56H142V98H184V142H142V184H98V142H56V98H98Z" fill={palme} />
    </>
  ),
  autre: (
    <>
      <Circle cx={120} cy={120} r={86} fill={mais} stroke={nuit} strokeWidth={10} />
      <Circle cx={120} cy={120} r={34} fill={bissap} />
    </>
  ),
};

/** Décoratif : le nom de l'objectif est toujours écrit à côté. */
export function DessinObjectif({ genre, taille }: { genre: GenreDessin; taille: number }) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 240 240">
      {DESSINS[genre]}
    </Svg>
  );
}

/** Le cadenas du coffre-fort : la pièce Nanvo, avec une anse. */
export function Cadenas({ taille }: { taille: number }) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 240 240">
      <Path d="M72 128V84A48 48 0 0 1 168 84V128" stroke={nuit} strokeWidth={24} fill="none" />
      <Circle cx={120} cy={152} r={72} fill={mais} stroke={nuit} strokeWidth={12} />
      <Circle cx={120} cy={142} r={15} fill={nuit} />
      <Path d="M113 148H127L132 180H108Z" fill={nuit} />
    </Svg>
  );
}
