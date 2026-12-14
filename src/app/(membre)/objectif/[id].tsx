import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { ecrireMois } from "@/coeur/date";
import { messageErreur } from "@/coeur/erreurs";
import { ecrireMontant, lireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { parJour, type Objectif } from "@/fonctionnalites/objectif/api";
import { ArcheObjectif } from "@/fonctionnalites/objectif/ArcheObjectif";
import { CoffreFort } from "@/fonctionnalites/objectif/CoffreFort";
import { useObjectifs, useSupprimerObjectif } from "@/fonctionnalites/objectif/hooks";
import { ecrirePart } from "@/fonctionnalites/objectif/MesObjectifs";
import { Bouton } from "@/ui/Bouton";
import { Confirmer } from "@/ui/Confirmer";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { GrandMontant } from "@/ui/GrandMontant";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

function Detail({ objectif }: { objectif: Objectif }) {
  const supprimer = useSupprimerObjectif();
  const { id, nom, but, solde, pour, coffre } = objectif;
  const rythme = parJour(objectif);
  const atteint = solde >= but;

  return (
    <>
      <View style={styles.haut}>
        <ArcheObjectif objectif={objectif} largeur={120} />
        <View style={styles.textes}>
          <Texte genre="sousTitre">{nom}</Texte>
          <Texte genre="fort">{`${ecrirePart(objectif)} ${t("objectif.de")} ${ecrireMontant(but)}`}</Texte>
          {pour && <Texte>{`${t("objectif.pourLe")} ${ecrireMois(pour)}`}</Texte>}
        </View>
      </View>
      <GrandMontant montant={solde} couleur="nuit" />
      <Texte>
        {atteint ? t("objectif.atteint") : `${t("accueil.encore")} ${ecrireMontant(lireMontant(but - solde))}.`}
        {rythme && ` ${t("objectif.environ")} ${ecrireMontant(rythme)} ${t("objectif.parJour")}`}
      </Texte>
      <Bouton
        titre={t("accueil.poser")}
        onPress={() => router.push({ pathname: "/poser", params: { objectif: id } })}
      />
      {!coffre && solde > 0 && (
        <Bouton
          genre="lien"
          titre={t("objectif.retirer")}
          onPress={() => router.push({ pathname: "/retirer", params: { objectif: id } })}
        />
      )}
      <CoffreFort objectif={objectif} />
      <Bouton
        genre="lien"
        titre={t("objectif.modifier")}
        onPress={() => router.push({ pathname: "/objectif/modifier/[id]", params: { id } })}
      />
      {supprimer.isError && <Message genre="erreur" texte={messageErreur(supprimer.error)} />}
      {!coffre && (
        <Confirmer
          titre={t("objectif.supprimer")}
          question={t("objectif.supprimer.question")}
          oui={t("objectif.supprimer.oui")}
          onConfirmer={() => supprimer.mutate(id, { onSuccess: () => router.dismissTo("/accueil") })}
          enCours={supprimer.isPending}
        />
      )}
    </>
  );
}

export default function EcranObjectif() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, isRefetching, isFetching, refetch } = useObjectifs();
  const objectif = data?.find((x) => String(x.id) === id);

  return (
    <EcranFormulaire
      titre={t("objectif.titre")}
      personnage="afi-sourire"
      recharge={isRefetching}
      onRecharger={() => void refetch()}
    >
      {error && (
        <>
          <Message genre="erreur" texte={data ? t("accueil.ancien") : messageErreur(error)} />
          <Bouton genre="lien" titre={t("commun.reessayer")} onPress={() => void refetch()} enCours={isFetching} />
        </>
      )}
      {data === undefined && !error && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {data !== undefined && !objectif && !isFetching && <Message genre="info" texte={t("objectif.introuvable")} />}
      {objectif && <Detail objectif={objectif} />}
    </EcranFormulaire>
  );
}

const styles = StyleSheet.create({
  haut: { flexDirection: "row", alignItems: "center", gap: espaces.l },
  textes: { flex: 1, minWidth: 0, gap: espaces.xs },
});
