import { useWindowDimensions, View } from "react-native";

import { ecrireChiffres, ecrireMontant, type Montant } from "@/coeur/montant";

import { Texte } from "./Texte";
import { espaces, tailles, type Couleur } from "./theme";

/** Largeur moyenne d'un chiffre en Unbounded, par rapport à sa taille, avec une marge. */
const LARGEUR_CHIFFRE = 0.72;

/** Le plus gros texte de l'écran. Sa taille suit sa longueur : un montant n'est jamais coupé. */
export function GrandMontant({ montant, couleur }: { montant: Montant; couleur: Couleur }) {
  const { width } = useWindowDimensions();
  const chiffres = ecrireChiffres(montant);
  const taille = Math.min(tailles.montant, (width - espaces.l * 2) / (chiffres.length * LARGEUR_CHIFFRE));

  return (
    <View accessible accessibilityLabel={ecrireMontant(montant)}>
      <Texte
        genre="titre"
        couleur={couleur}
        numberOfLines={1}
        allowFontScaling={false}
        style={{ fontSize: taille, lineHeight: taille * 1.25 }}
      >
        {chiffres}
      </Texte>
      <Texte genre="fort" couleur={couleur}>
        FCFA
      </Texte>
    </View>
  );
}
