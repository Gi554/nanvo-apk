import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { ecrireDate } from "@/coeur/date";
import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { Choix } from "@/ui/Choix";
import { Confirmer } from "@/ui/Confirmer";
import { Cadenas } from "@/ui/DessinObjectif";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

import { datesDuCoffre, datesPlusTard, type Objectif } from "./api";
import { useFermerCoffre, useGarderCoffre, useOuvrirCoffre } from "./hooks";

/** Coffre ouvert : choisir une date. Coffre fermé : demander l'ouverture, ou changer d'avis. */
export function CoffreFort({ objectif }: { objectif: Objectif }) {
  const { id, coffre } = objectif;
  const [jusquau, setJusquau] = useState<string | null>(null);
  const [repousse, setRepousse] = useState(false);
  const fermer = useFermerCoffre();
  const ouvrir = useOuvrirCoffre();
  const garder = useGarderCoffre();
  const erreur = fermer.error ?? ouvrir.error ?? garder.error;

  const plusTard = coffre ? datesPlusTard({ pour: objectif.pour, jusquau: coffre.jusquau }) : [];

  return (
    <View style={styles.bloc}>
      <View style={styles.entete}>
        <Cadenas taille={44} />
        <Texte genre="sousTitre" accessibilityRole="header" style={styles.titre}>
          {t("coffre.titre")}
        </Texte>
      </View>
      {!coffre && (
        <>
          <Texte>{t("coffre.explication")}</Texte>
          <Choix
            titre={t("coffre.jusquau")}
            options={datesDuCoffre(objectif).map((date) => ({ valeur: date, texte: ecrireDate(date) }))}
            choisi={jusquau}
            onChoisir={setJusquau}
          />
          {jusquau && (
            <Confirmer
              // Une autre date demande une nouvelle confirmation.
              key={jusquau}
              genre="principal"
              titre={t("coffre.fermer")}
              question={`${t("coffre.fermer.debut")} ${ecrireDate(jusquau)}. ${t("coffre.fermer.fin")}`}
              oui={t("coffre.fermer.oui")}
              onConfirmer={() => fermer.mutate({ id, jusquau })}
              enCours={fermer.isPending}
            />
          )}
        </>
      )}
      {coffre && !coffre.ouverture && (
        <>
          <Texte>{`${t("coffre.ferme")} ${ecrireDate(coffre.jusquau)}. ${t("coffre.ferme.fin")}`}</Texte>
          {repousse && (
            <Choix
              titre={t("coffre.repousser.titre")}
              options={plusTard.map((date) => ({ valeur: date, texte: ecrireDate(date) }))}
              choisi={jusquau}
              onChoisir={setJusquau}
            />
          )}
          {repousse && jusquau && (
            <Confirmer
              key={jusquau}
              genre="principal"
              titre={t("coffre.repousser.choisir")}
              question={`${t("coffre.fermer.debut")} ${ecrireDate(jusquau)}. ${t("coffre.repousser.fin")}`}
              oui={t("coffre.repousser.oui")}
              onConfirmer={() =>
                fermer.mutate(
                  { id, jusquau },
                  {
                    onSuccess: () => {
                      setRepousse(false);
                      setJusquau(null);
                    },
                  },
                )
              }
              enCours={fermer.isPending}
            />
          )}
          {!repousse && plusTard.length > 0 && (
            <Bouton
              genre="lien"
              titre={t("coffre.repousser")}
              onPress={() => {
                // La date choisie pour fermer le coffre ne vaut plus ici.
                setJusquau(null);
                setRepousse(true);
              }}
            />
          )}
          <Confirmer
            titre={t("coffre.ouvrir")}
            question={t("coffre.ouvrir.question")}
            oui={t("coffre.ouvrir.oui")}
            onConfirmer={() => ouvrir.mutate(id)}
            enCours={ouvrir.isPending}
          />
        </>
      )}
      {coffre?.ouverture && (
        <>
          <Texte>{`${t("coffre.attente")} ${ecrireDate(coffre.ouverture < coffre.jusquau ? coffre.ouverture : coffre.jusquau)}. ${t("coffre.attente.fin")}`}</Texte>
          <Bouton titre={t("coffre.garder")} onPress={() => garder.mutate(id)} enCours={garder.isPending} />
        </>
      )}
      {erreur && <Message genre="erreur" texte={messageErreur(erreur)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: espaces.m, padding: espaces.m, borderRadius: 24, borderWidth: 2, borderColor: couleurs.nuit },
  entete: { flexDirection: "row", alignItems: "center", gap: espaces.s },
  titre: { flex: 1, minWidth: 0 },
});
