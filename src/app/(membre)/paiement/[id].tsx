import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { useSuivi } from "@/fonctionnalites/cotisation/hooks";
import { ArcheEtPiece } from "@/ui/ArcheEtPiece";
import { Bouton } from "@/ui/Bouton";
import { GrandMontant } from "@/ui/GrandMontant";
import { Message } from "@/ui/Message";
import { Personnage } from "@/ui/Personnage";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

const versAccueil = () => (router.canGoBack() ? router.back() : router.replace("/accueil"));

function Suivi({ id }: { id: number }) {
  const marges = useSafeAreaInsets();
  const { data, error, long } = useSuivi(id);
  const etat = data?.etat ?? "attente";

  const fond = { attente: "mais", reussi: "bissap", echoue: "dragee" } as const;
  const personnage = {
    attente: "rachidatou-neutre",
    reussi: "mama-adjo-sourire",
    echoue: "senan-inquiet",
  } as const;
  const encre = etat === "reussi" ? "coton" : "nuit";
  const texte = etat === "attente" && long ? t("paiement.attente.long") : t(`paiement.${etat}.texte`);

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
        <View style={styles.scene}>
          <ArcheEtPiece
            taille={120}
            posee={etat === "reussi"}
            arche={etat === "reussi" ? "coton" : "nuit"}
            piece={etat === "reussi" ? "mais" : "bissap"}
          />
          <Personnage key={etat} nom={personnage[etat]} largeur={140} seLeve />
        </View>
        <View accessibilityLiveRegion="polite" style={styles.textes}>
          <Texte genre="titre" couleur={encre} style={styles.titre}>
            {t(`paiement.${etat}.titre`)}
          </Texte>
          <Texte couleur={encre}>{texte}</Texte>
        </View>
        {data && <GrandMontant montant={data.montant} couleur={encre} />}
        {error && etat === "attente" && <Message genre="erreur" texte={messageErreur(error)} />}
      </View>
      {etat === "echoue" ? (
        <View style={styles.boutons}>
          <Bouton titre={t("commun.reessayer")} onPress={() => router.replace("/poser")} />
          <Bouton genre="lien" titre={t("paiement.accueil")} onPress={versAccueil} />
        </View>
      ) : (
        <Bouton genre={etat === "reussi" ? "principal" : "lien"} titre={t("paiement.accueil")} onPress={versAccueil} />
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
