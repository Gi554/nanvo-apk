import { memo } from "react";
import { PixelRatio, StyleSheet, View } from "react-native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";

import { N, PIECE } from "./formes";
import { couleurs, type Couleur } from "./theme";

const COTE = 240;

type Gamme = readonly [fond: Couleur, forme: Couleur, accent: Couleur];

const GAMMES: readonly Gamme[] = [
  ["bissap", "dragee", "mais"],
  ["mais", "bissap", "nuit"],
  ["palme", "ciel", "mais"],
  ["ciel", "bissap", "mais"],
  ["dragee", "palme", "bissap"],
  ["nuit", "mais", "dragee"],
];

function Carreau({ genre, gamme }: { genre: number; gamme: Gamme }) {
  const [a, b, c] = [couleurs[gamme[0]], couleurs[gamme[1]], couleurs[gamme[2]]];
  const fond = <Rect width={COTE} height={COTE} fill={a} />;
  switch (genre) {
    case 0: // l'arche
      return (
        <>
          {fond}
          <Path d="M0 240V0H120A120 120 0 0 1 240 120V240Z" fill={b} />
          <Path d="M40 240V120A80 80 0 0 1 200 120V240Z" fill={a} />
          <Path d="M80 240V120A40 40 0 0 1 160 120V240Z" fill={c} />
        </>
      );
    case 1: // le symbole
      return (
        <>
          {fond}
          <G transform="translate(30 30) scale(0.75)">
            <Path d={N} fill={b} />
            <Circle {...PIECE} fill={c} />
          </G>
        </>
      );
    case 2: // les pièces
      return (
        <>
          {fond}
          <Circle cx={60} cy={60} r={44} fill={b} />
          <Circle cx={180} cy={180} r={44} fill={b} />
          <Circle cx={180} cy={60} r={44} fill={c} />
          <Circle cx={60} cy={180} r={44} fill={c} />
        </>
      );
    case 3: // le soleil
      return (
        <>
          {fond}
          <Path d="M0 0H240A240 240 0 0 1 0 240Z" fill={b} />
          <Path d="M0 0H140A140 140 0 0 1 0 140Z" fill={c} />
        </>
      );
    case 4: // les toits
      return (
        <>
          {fond}
          {[80, 160, 240].map((y, i) => (
            <Path
              key={y}
              d={`M0 ${y}A60 60 0 0 1 120 ${y}ZM120 ${y}A60 60 0 0 1 240 ${y}Z`}
              fill={i % 2 ? c : b}
            />
          ))}
        </>
      );
    default: // la ronde
      return (
        <>
          {fond}
          <Circle cx={120} cy={120} r={104} fill={b} />
          <Circle cx={120} cy={120} r={48} fill={c} />
        </>
      );
  }
}

type Props = { colonnes: number; lignes: number; largeur: number };

/** Le pagne Nanvo. Décoratif : ignoré par le lecteur d'écran. */
export const Pagne = memo(function Pagne({ colonnes, lignes, largeur }: Props) {
  const cases = Array.from({ length: colonnes * lignes }, (_, i) => ({
    x: i % colonnes,
    y: Math.floor(i / colonnes),
  }));
  // Un carreau mesure un nombre entier de pixels, sinon un trait fin apparaît entre deux carreaux.
  const densite = PixelRatio.get();
  const cote = Math.ceil((largeur / colonnes) * densite) / densite;
  return (
    <View
      style={[styles.cadre, { width: largeur }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg
        width={cote * colonnes}
        height={cote * lignes}
        viewBox={`0 0 ${colonnes * COTE} ${lignes * COTE}`}
      >
        {cases.map(({ x, y }) => (
          <G key={`${x}-${y}`} transform={`translate(${x * COTE} ${y * COTE})`}>
            <Carreau
              genre={(x * 2 + y * 3 + ((x * y) % 2)) % 6}
              gamme={GAMMES[(x * 3 + y * 2 + ((x + y) % 3 ? 0 : 1)) % GAMMES.length] as Gamme}
            />
          </G>
        ))}
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({ cadre: { overflow: "hidden" } });
