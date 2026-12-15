import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Share, StyleSheet, View } from "react-native";

import { ecrireDate } from "@/coeur/date";
import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { DUREES, type Duree, type Partage } from "@/fonctionnalites/carnet/api";
import { useArreterPartage, useCarnet, usePartagerCarnet } from "@/fonctionnalites/carnet/hooks";
import { Bouton } from "@/ui/Bouton";
import { Choix } from "@/ui/Choix";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Ligne } from "@/ui/Ligne";
import { Message } from "@/ui/Message";
import { Panne } from "@/ui/Panne";
import { QrCode } from "@/ui/QrCode";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

const OPTIONS_DUREE = DUREES.map((valeur) => ({
  valeur,
  texte: valeur === 1 ? t("carnet.unJour") : `${valeur} ${t("carnet.jours")}`,
}));
const OPTIONS_EPARGNE = [
  { valeur: "non", texte: t("carnet.non") },
  { valeur: "oui", texte: t("carnet.oui") },
] as const;

function LienCree({ lien, jusquau, onFini }: { lien: string; jusquau: string; onFini: () => void }) {
  return (
    <View style={styles.lien}>
      <Texte genre="fort">{t("carnet.scanner")}</Texte>
      <QrCode valeur={lien} taille={240} description={t("carnet.qr")} />
      <Texte>
        {t("carnet.valable")} {ecrireDate(jusquau)}.
      </Texte>
      <Bouton titre={t("carnet.envoyer")} onPress={() => void Share.share({ message: lien })} />
      <Bouton genre="lien" titre={t("carnet.fini")} onPress={onFini} />
    </View>
  );
}

function PartageEnCours({ partage }: { partage: Partage }) {
  const arreter = useArreterPartage();
  return (
    <View style={styles.partage}>
      <View accessible>
        <Texte genre="fort">
          {t("carnet.jusquau")} {ecrireDate(partage.jusquau)}
        </Texte>
        <Texte>
          {partage.ouvertures === 0 ? t("carnet.pasOuvert") : `${t("carnet.ouvert")} ${partage.ouvertures} ${t("carnet.fois")}`}
          {partage.avecEpargne ? `, ${t("carnet.avecEpargne")}` : ""}
        </Texte>
      </View>
      {arreter.isError && <Message genre="erreur" texte={messageErreur(arreter.error)} />}
      <Bouton
        genre="lien"
        titre={t("carnet.arreter")}
        onPress={() => arreter.mutate(partage.id)}
        enCours={arreter.isPending}
      />
    </View>
  );
}

export default function MonCarnet() {
  const { data, error, isFetching, isRefetching, refetch } = useCarnet();
  const partager = usePartagerCarnet();
  const [duree, setDuree] = useState<Duree>(7);
  const [epargne, setEpargne] = useState<"oui" | "non">("non");
  const cree = partager.data?.lien ? { lien: partager.data.lien, jusquau: partager.data.jusquau } : null;

  return (
    <EcranFormulaire
      titre={t("carnet.titre")}
      personnage="mama-adjo-sourire"
      recharge={isRefetching}
      onRecharger={() => void refetch()}
    >
      <Texte>{t("carnet.texte")}</Texte>
      {!data && !error && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {error && (
        <Panne erreur={error} ancien={!!data && t("commun.ancien")} onReessayer={() => void refetch()} enCours={isFetching} />
      )}
      {data && (
        <>
          <View>
            {data.tontines === 0 ? (
              <Texte>{t("carnet.sansTontine")}</Texte>
            ) : (
              <>
                <Ligne nom={t("carnet.aLheure")} valeur={String(data.aLheure)} />
                <Ligne nom={t("carnet.enRetard")} valeur={String(data.enRetard)} />
                <Ligne nom={t("carnet.nonPayees")} valeur={String(data.nonPayees)} />
                <Ligne nom={t("carnet.cagnottes")} valeur={String(data.cagnottes)} />
              </>
            )}
            <Ligne nom={t("carnet.moisEpargne")} valeur={`${data.moisEpargne} ${t("carnet.sur")} ${data.moisComptes}`} />
          </View>

          {!data.peutPartager ? (
            <>
              <Message genre="info" texte={t("carnet.piece")} />
              <Bouton genre="lien" titre={t("documents.titre")} onPress={() => router.push("/documents")} />
            </>
          ) : cree ? (
            <LienCree lien={cree.lien} jusquau={cree.jusquau} onFini={() => partager.reset()} />
          ) : (
            <>
              <Choix titre={t("carnet.duree")} options={OPTIONS_DUREE} choisi={duree} onChoisir={setDuree} />
              <Choix titre={t("carnet.epargne")} options={OPTIONS_EPARGNE} choisi={epargne} onChoisir={setEpargne} />
              {partager.isError && <Message genre="erreur" texte={messageErreur(partager.error)} />}
              <Bouton
                titre={t("carnet.montrer")}
                onPress={() => {
                  if (!partager.isPending) partager.mutate({ duree, avecEpargne: epargne === "oui" });
                }}
                enCours={partager.isPending}
              />
            </>
          )}

          {data.partages.length > 0 && (
            <View style={styles.liste}>
              <Texte genre="fort">{t("carnet.enCours")}</Texte>
              {data.partages.map((partage) => (
                <PartageEnCours key={partage.id} partage={partage} />
              ))}
            </View>
          )}
        </>
      )}
    </EcranFormulaire>
  );
}

const styles = StyleSheet.create({
  lien: { alignItems: "center", gap: espaces.m, padding: espaces.m, borderRadius: 16, backgroundColor: couleurs.ciel },
  liste: { gap: espaces.s },
  partage: { gap: espaces.xs, paddingTop: espaces.m, borderTopWidth: 1, borderTopColor: couleurs.dragee },
});
