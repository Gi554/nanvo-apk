import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { ecrireMontant, lireMontant, type Montant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { Choix } from "@/ui/Choix";
import { Ligne } from "@/ui/Ligne";
import { Message } from "@/ui/Message";
import { espaces } from "@/ui/theme";

import type { Estimation } from "./api";
import { simuler } from "./simuler";

const RYTHMES = [100, 200, 500, 1000, 2000, 5000].map(lireMontant);

/** « Et si je posais 500 FCFA par jour ? » Rien n'est envoyé ni enregistré. */
export function EtSi({ estimation: x }: { estimation: Estimation }) {
  const [parJour, setParJour] = useState<Montant | null>(null);
  const resultat =
    parJour && simuler({ parJour, depart: x.actuel, annees: x.annees, rendement: x.rendement, duree: x.duree });

  return (
    <View style={styles.bloc}>
      <Choix
        titre={t("etsi.titre")}
        options={RYTHMES.map((valeur) => ({ valeur, texte: ecrireMontant(valeur) }))}
        choisi={parJour}
        onChoisir={(valeur) => setParJour(lireMontant(valeur))}
      />
      {resultat && (
        <View accessibilityLiveRegion="polite">
          <Ligne nom={`${t("retraite.a")} ${x.age} ${t("etsi.environ")}`} valeur={ecrireMontant(resultat.capital)} />
          <Ligne nom={`${t("retraite.parMois")} ${x.duree} ${t("retraite.ans")}`} valeur={ecrireMontant(resultat.revenu)} />
          <Ligne nom={t("etsi.pose")} valeur={ecrireMontant(resultat.pose)} />
        </View>
      )}
      {resultat && x.capital === 0 && <Message genre="info" texte={t("retraite.estimation")} />}
    </View>
  );
}

const styles = StyleSheet.create({ bloc: { gap: espaces.m } });
