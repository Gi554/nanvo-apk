import { Redirect, router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Share, View } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { useRecu } from "@/fonctionnalites/cotisation/hooks";
import { ecrireRecu, lignesRecu } from "@/fonctionnalites/cotisation/recu";
import { Bouton } from "@/ui/Bouton";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { GrandMontant } from "@/ui/GrandMontant";
import { Ligne } from "@/ui/Ligne";
import { Message } from "@/ui/Message";
import { couleurs } from "@/ui/theme";

/** Détail d'un paiement terminé. S'il est encore en attente, on passe au suivi. */
export default function Piece() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const numero = /^\d+$/.test(id) ? Number(id) : null;
  const { data: suivi, error, isFetching, refetch } = useRecu(numero);

  if (numero === null) return <Redirect href="/historique" />;
  if (suivi?.etat === "attente") return <Redirect href={{ pathname: "/paiement/[id]", params: { id } }} />;

  return (
    <EcranFormulaire
      titre={t(suivi?.tontine == null ? "recu.piece" : "recu.part")}
      personnage={suivi?.etat === "echoue" ? "senan-inquiet" : "mama-adjo-sourire"}
    >
      {!suivi && !error && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {!suivi && error && (
        <>
          <Message genre="erreur" texte={messageErreur(error)} />
          <Bouton titre={t("commun.reessayer")} onPress={() => void refetch()} enCours={isFetching} />
        </>
      )}
      {suivi && (
        <>
          <GrandMontant montant={suivi.montant} couleur="nuit" />
          <View>
            {lignesRecu(suivi).map(({ nom, valeur }) => (
              <Ligne key={nom} nom={nom} valeur={valeur} />
            ))}
          </View>
          {suivi.etat === "reussi" && (
            <Bouton titre={t("recu.envoyer")} onPress={() => void Share.share({ message: ecrireRecu(suivi) }).catch(() => undefined)} />
          )}
          {suivi.etat === "echoue" && (
            <Message genre="info" texte={t(suivi.raison ? `paiement.echoue.${suivi.raison}` : "recu.nonPasse")} />
          )}
          <Bouton genre="lien" titre={t("recu.souci")} onPress={() => router.push("/aide")} />
        </>
      )}
    </EcranFormulaire>
  );
}
