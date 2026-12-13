import { StyleSheet, View } from "react-native";

import { ecrireJour } from "@/coeur/date";
import { ecrireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces, type Couleur } from "@/ui/theme";

import type { EtatPiece, Piece } from "./api";

const FOND: Record<EtatPiece, Couleur> = { posee: "mais", attente: "ciel", ratee: "dragee", due: "coton" };

export function LignePiece({ piece }: { piece: Piece }) {
  return (
    <View accessible style={styles.ligne}>
      <View style={[styles.piece, { backgroundColor: couleurs[FOND[piece.etat]] }]} />
      <View style={styles.milieu}>
        <Texte genre="fort" numberOfLines={1}>
          {piece.tontine ?? t("piece.epargne")}
        </Texte>
        <Texte style={styles.petit}>
          {ecrireJour(piece.jour)} · {t(`piece.${piece.etat}`)}
        </Texte>
      </View>
      <Texte genre="fort">{ecrireMontant(piece.montant)}</Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: "row", alignItems: "center", gap: espaces.m, minHeight: 64 },
  piece: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: couleurs.nuit },
  milieu: { flex: 1, minWidth: 0 },
  petit: { fontSize: 16, lineHeight: 22 },
});
