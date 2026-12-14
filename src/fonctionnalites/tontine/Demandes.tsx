import { StyleSheet, View } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { ecrireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

import type { Tontine } from "./api";
import { useRepondreDemande } from "./hooks";

/**
 * Les personnes qui ont tapé le code et attendent une réponse.
 * Leur numéro est toujours montré : chacun écrit son nom comme il veut.
 */
export function Demandes({ tontine }: { tontine: Tontine }) {
  const repondre = useRepondreDemande();
  if (tontine.demandes.length === 0) return null;

  return (
    <View style={styles.bloc}>
      <Texte genre="fort" accessibilityRole="header">
        {t("demandes.titre")}
      </Texte>
      <Texte>{t("demandes.texte")}</Texte>
      {repondre.isError && <Message genre="erreur" texte={messageErreur(repondre.error)} />}
      {tontine.demandes.map(({ id, nom, telephone }) => {
        const envoyer = (accepter: boolean) => repondre.mutate({ tontine: tontine.id, membre: id, accepter });
        const enCours = repondre.isPending && repondre.variables.membre === id;
        return (
          <View key={id} style={styles.personne}>
            <View accessible>
              <Texte genre="fort">{nom ?? t("demandes.sansNom")}</Texte>
              <Texte>{ecrireTelephone(telephone)}</Texte>
            </View>
            <View style={styles.reponses}>
              <Bouton
                titre={t("demandes.accepter")}
                onPress={() => envoyer(true)}
                enCours={enCours && repondre.variables.accepter}
                inactif={repondre.isPending}
              />
              <Bouton
                genre="lien"
                titre={t("demandes.refuser")}
                onPress={() => envoyer(false)}
                enCours={enCours && !repondre.variables.accepter}
                inactif={repondre.isPending}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: espaces.m },
  personne: { gap: espaces.s, padding: espaces.m, borderRadius: 24, backgroundColor: couleurs.ciel },
  reponses: { flexDirection: "row", flexWrap: "wrap", gap: espaces.s },
});
