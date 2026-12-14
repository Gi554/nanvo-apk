import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { useSuivi } from "@/fonctionnalites/cotisation/hooks";
import { AfiFete } from "@/ui/AfiFete";
import { ArcheEtPiece } from "@/ui/ArcheEtPiece";
import { Bouton } from "@/ui/Bouton";
import { GrandMontant } from "@/ui/GrandMontant";
import { Message } from "@/ui/Message";
import { Personnage } from "@/ui/Personnage";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

const versAccueil = () => (router.canGoBack() ? router.back() : router.replace("/accueil"));
const versTontine = (id: number) => router.dismissTo({ pathname: "/tontine/[id]", params: { id } });

function Suivi({ id }: { id: number }) {
  const marges = useSafeAreaInsets();
  const { data, error, long } = useSuivi(id);
  const etat = data?.etat ?? "attente";
  const tontine = data?.tontine ?? null;
  const quoi = tontine === null ? "piece" : "part";

  const fond = { attente: "mais", reussi: "bissap", echoue: "dragee" } as const;
  const encre = etat === "reussi" ? "coton" : "nuit";
  const titre = etat === "attente" ? t("paiement.attente.titre") : t(`paiement.${etat}.${quoi}`);
  const texte = {
    attente: t(long ? "paiement.attente.long" : "paiement.attente.texte"),
    reussi: t(`paiement.reussi.${quoi}.texte`),
    echoue: t(data?.raison ? `paiement.echoue.${data.raison}` : "paiement.echoue.texte"),
  }[etat];
  const sortie = tontine === null
    ? { titre: t("paiement.accueil"), onPress: versAccueil }
    : { titre: t("paiement.tontine"), onPress: () => versTontine(tontine) };

  return (
    <ScrollView
      style={{ backgroundColor: couleurs[fond[etat]] }}
      contentContainerStyle={[
        styles.page,
        { paddingTop: marges.top + espaces.xl, paddingBottom: marges.bottom + espaces.l },
      ]}
    >
      <StatusBar style={etat === "reussi" ? "light" : "dark"} />
      <View style={styles.haut}>
        {/* La fête attend le oui du serveur : jamais pendant l'attente. */}
        {etat === "reussi" ? (
          <AfiFete />
        ) : (
          <View style={styles.scene}>
            <ArcheEtPiece taille={120} arche="nuit" piece="bissap" />
            <Personnage
              key={etat}
              nom={etat === "attente" ? "rachidatou-neutre" : "senan-inquiet"}
              largeur={140}
              seLeve
            />
          </View>
        )}
        <View accessibilityLiveRegion="polite" style={styles.textes}>
          <Texte genre="titre" couleur={encre} style={styles.titre}>
            {titre}
          </Texte>
          <Texte couleur={encre}>{texte}</Texte>
        </View>
        {data && <GrandMontant montant={data.montant} couleur={encre} />}
        {error && etat === "attente" && <Message genre="erreur" texte={messageErreur(error)} />}
      </View>
      {etat === "echoue" ? (
        <View style={styles.boutons}>
          <Bouton titre={t("commun.reessayer")} onPress={() =>
              tontine === null
                ? router.replace({ pathname: "/poser", params: data?.objectif ? { objectif: data.objectif } : {} })
                : router.replace({ pathname: "/tontine/payer/[id]", params: { id: tontine } })
            } />
          <Bouton genre="lien" {...sortie} />
        </View>
      ) : (
        <Bouton genre={etat === "reussi" ? "principal" : "lien"} {...sortie} />
      )}
    </ScrollView>
  );
}

export default function Paiement() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return /^\d+$/.test(id) ? <Suivi id={Number(id)} /> : <Redirect href="/accueil" />;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: espaces.l, justifyContent: "space-between", gap: espaces.l },
  haut: { gap: espaces.l },
  scene: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  textes: { gap: espaces.s },
  titre: { fontSize: 28, lineHeight: 34 },
  boutons: { gap: espaces.s },
});
