import { ActivityIndicator, StyleSheet, View } from "react-native";

import { ecrireDate } from "@/coeur/date";
import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { ecrireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { useEpargne } from "@/fonctionnalites/epargne/hooks";
import type { Attestation } from "@/fonctionnalites/retraite/api";
import { useAttestations, useCreerAttestation, usePartagerAttestation } from "@/fonctionnalites/retraite/hooks";
import { Bouton } from "@/ui/Bouton";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Panne } from "@/ui/Panne";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

function Document({ attestation }: { attestation: Attestation }) {
  const partager = usePartagerAttestation();
  return (
    <View style={styles.document}>
      <View accessible>
        <Texte genre="fort">{ecrireMontant(attestation.montant)}</Texte>
        <Texte>
          {t("attestations.du")} {ecrireDate(attestation.jour)}
        </Texte>
        {attestation.coffre && (
          <Texte>
            {t("attestations.dont")} {ecrireMontant(attestation.coffre.montant)} {t("attestations.coffre")}{" "}
            {ecrireDate(attestation.coffre.jusquau)}
          </Texte>
        )}
        {attestation.valable && attestation.ancienne && <Texte>{t("attestations.ancienne")}</Texte>}
        {!attestation.valable && <Texte>{t("attestations.revoquee")}</Texte>}
      </View>
      {partager.isError && (
        <Message
          genre="erreur"
          texte={partager.error instanceof ErreurApi ? messageErreur(partager.error) : t("attestations.illisible")}
        />
      )}
      {attestation.valable && !attestation.ancienne && (
        <Bouton
          genre="lien"
          titre={t("attestations.ouvrir")}
          onPress={() => partager.mutate(attestation)}
          enCours={partager.isPending}
        />
      )}
    </View>
  );
}

export default function Attestations() {
  const { data, error, isFetching, isRefetching, refetch } = useAttestations();
  const epargne = useEpargne();
  const creer = useCreerAttestation();
  const rien = epargne.data?.solde === 0;

  return (
    <EcranFormulaire
      titre={t("attestations.titre")}
      personnage="rachidatou-sourire"
      recharge={isRefetching}
      onRecharger={() => void refetch()}
    >
      <Texte>{t("attestations.texte")}</Texte>
      {creer.isError && <Message genre="erreur" texte={messageErreur(creer.error)} />}
      {rien ? (
        <Message genre="info" texte={t("attestations.sansEpargne")} />
      ) : (
        <Bouton
          titre={t("attestations.creer")}
          onPress={() => {
            if (!creer.isPending) creer.mutate();
          }}
          enCours={creer.isPending}
        />
      )}
      {!data && !error && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {error && (
        <Panne
          erreur={error}
          ancien={!!data && t("commun.ancien")}
          onReessayer={() => void refetch()}
          enCours={isFetching}
        />
      )}
      {data?.map((attestation) => <Document key={attestation.id} attestation={attestation} />)}
    </EcranFormulaire>
  );
}

const styles = StyleSheet.create({
  document: { gap: espaces.s, paddingTop: espaces.m, borderTopWidth: 1, borderTopColor: couleurs.dragee },
});
