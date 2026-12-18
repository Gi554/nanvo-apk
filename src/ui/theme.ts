import { Platform } from "react-native";

// Seule source des couleurs, tailles et polices. Valeurs de la charte Nanvo.
export const couleurs = {
  bissap: "#A80F4E",
  nuit: "#3B0522",
  mais: "#FFC220",
  palme: "#00704A",
  ciel: "#BFE0F2",
  dragee: "#FFD3DF",
  coton: "#FFFFFF",
  /** Nuit éclaircie, pour les contours et les exemples de saisie. Contraste de 5 sur blanc. */
  gris: "#7D6472",
} as const;

export type Couleur = keyof typeof couleurs;

export const polices = {
  titre: "Unbounded-ExtraBold",
  texte: "Onest-Medium",
  fort: "Onest-Bold",
} as const;

export const espaces = { xs: 4, s: 8, m: 16, l: 24, xl: 40 } as const;

export const tailles = { texte: 17, sousTitre: 20, titre: 34, montant: 56 } as const;

/** Hauteur des boutons principaux, au-dessus du minimum tactile de 48. */
export const HAUTEUR_BOUTON = 56;

/** Les boutons sont en pilule sur iPhone, et gardent leur forme sur Android. */
export const RAYON_BOUTON = Platform.select({ ios: HAUTEUR_BOUTON / 2, default: 16 });
