import { router, type Href } from "expo-router";
import { View } from "react-native";

import { ecrireMontant } from "@/coeur/montant";
import { t, type CleTexte } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { Message } from "@/ui/Message";
import { espaces } from "@/ui/theme";

import type { Obstacle } from "./api";

/** Ce qui bloque, et où aller pour le régler. */
function decrire(obstacle: Obstacle): { texte: string; bouton?: CleTexte; vers?: Href } {
  switch (obstacle.raison) {
    case "epargne":
      return {
        texte: `${t("supprimer.epargne")} ${ecrireMontant(obstacle.montant)}. ${t("supprimer.epargne.suite")}`,
        bouton: "supprimer.epargne.bouton",
        vers: "/retirer",
      };
    case "reste":
      return {
        texte: `${t("supprimer.epargne")} ${ecrireMontant(obstacle.montant)}. ${t("supprimer.reste.suite")}`,
        bouton: "supprimer.reste.bouton",
        vers: "/aide",
      };
    case "paiement":
      return { texte: t("supprimer.paiement"), bouton: "supprimer.paiement.bouton", vers: "/historique" };
    case "retrait":
      return { texte: t("supprimer.retrait"), bouton: "supprimer.retrait.bouton", vers: "/retraits" };
    case "tontine":
    case "organise":
      return {
        texte: `« ${obstacle.nom} » : ${t(`supprimer.${obstacle.raison}`)}`,
        bouton: "supprimer.tontine.bouton",
        vers: { pathname: "/tontine/[id]", params: { id: obstacle.tontine } },
      };
    case "equipe":
      return { texte: t("supprimer.equipe") };
  }
}

export function Obstacles({ obstacles }: { obstacles: Obstacle[] }) {
  return obstacles.map((obstacle, rang) => {
    const { texte, bouton, vers } = decrire(obstacle);
    return (
      <View key={rang} style={{ gap: espaces.s }}>
        <Message genre="info" texte={texte} />
        {bouton && vers && <Bouton titre={t(bouton)} onPress={() => router.push(vers)} />}
      </View>
    );
  });
}
