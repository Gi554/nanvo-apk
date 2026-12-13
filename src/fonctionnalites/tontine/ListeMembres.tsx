import { StyleSheet, View } from "react-native";

import { ecrireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

import type { Membre } from "./api";

/** Le numéro d'un membre ne s'affiche que s'il n'a pas donné son nom. */
export const nomMembre = ({ nom, telephone }: Pick<Membre, "nom" | "telephone">) => nom ?? ecrireTelephone(telephone);

export function ListeMembres({ membres, moi }: { membres: Membre[]; moi: number | undefined }) {
  return (
    <View>
      <Texte genre="fort" accessibilityRole="header">
        {t("tontine.membres")}
      </Texte>
      {membres.map((membre) => {
        const role = [membre.id === moi && t("tontine.vous"), membre.organise && t("tontine.organise")];
        return (
          <View key={membre.id} accessible style={styles.ligne}>
            <View style={[styles.rond, membre.id === moi && styles.moi]}>
              <Texte genre="fort">{membre.rang ?? nomMembre(membre).charAt(0).toUpperCase()}</Texte>
            </View>
            <Texte genre="fort" style={styles.nom}>
              {nomMembre(membre)}
            </Texte>
            <Texte>{role.filter(Boolean).join(" · ")}</Texte>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: "row", alignItems: "center", gap: espaces.m, minHeight: 64 },
  rond: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: couleurs.ciel,
  },
  moi: { backgroundColor: couleurs.mais },
  nom: { flex: 1, minWidth: 0 },
});
