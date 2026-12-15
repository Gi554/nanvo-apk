import creerQr from "qrcode-generator";
import { useMemo } from "react";
import Svg, { Path, Rect } from "react-native-svg";

import { couleurs } from "./theme";

/** QR code d'un lien, noir sur blanc avec sa marge, pour se lire même sur un écran peu lumineux. */
export function QrCode({ valeur, taille, description }: { valeur: string; taille: number; description: string }) {
  const { trace, cotes } = useMemo(() => {
    const code = creerQr(0, "M");
    code.addData(valeur);
    code.make();
    const n = code.getModuleCount();
    let d = "";
    for (let ligne = 0; ligne < n; ligne++)
      for (let colonne = 0; colonne < n; colonne++)
        if (code.isDark(ligne, colonne)) d += `M${colonne + 4} ${ligne + 4}h1v1h-1z`;
    return { trace: d, cotes: n + 8 };
  }, [valeur]);

  return (
    <Svg width={taille} height={taille} viewBox={`0 0 ${cotes} ${cotes}`} accessibilityLabel={description}>
      <Rect width={cotes} height={cotes} fill={couleurs.coton} />
      <Path d={trace} fill={couleurs.nuit} />
    </Svg>
  );
}
