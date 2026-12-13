import { router } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { ecrireMois } from "@/coeur/date";
import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { useHistorique } from "@/fonctionnalites/epargne/hooks";
import { LignePiece } from "@/fonctionnalites/epargne/LignePiece";
import { parMois } from "@/fonctionnalites/epargne/parMois";
import { Bouton } from "@/ui/Bouton";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { LigneMenu } from "@/ui/LigneMenu";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs } from "@/ui/theme";

export default function Historique() {
  const { data, error, isRefetching, isFetching, isFetchingNextPage, hasNextPage, fetchNextPage, refetch } =
    useHistorique();

  return (
    <EcranFormulaire
      titre={t("historique.titre")}
      personnage="mama-adjo-sourire"
      recharge={isRefetching && !isFetchingNextPage}
      onRecharger={() => void refetch()}
    >
      <LigneMenu nom={t("retraits.titre")} onPress={() => router.push("/retraits")} />
      {!data && !error && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {data?.length === 0 && <Texte>{t("accueil.vide")}</Texte>}
      {parMois(data ?? []).map(({ mois, pieces }) => (
        <View key={mois}>
          <Texte genre="fort" accessibilityRole="header">
            {ecrireMois(`${mois}-01`)}
          </Texte>
          {pieces.map((piece) => (
            <LignePiece
              key={piece.id}
              piece={piece}
              onSuivre={() => router.push({ pathname: "/paiement/[id]", params: { id: piece.id } })}
            />
          ))}
        </View>
      ))}
      {error && <Message genre="erreur" texte={messageErreur(error)} />}
      {error && !data && (
        <Bouton titre={t("commun.reessayer")} onPress={() => void refetch()} enCours={isFetching} />
      )}
      {hasNextPage && (
        <Bouton
          genre="lien"
          titre={t("historique.suite")}
          onPress={() => void fetchNextPage()}
          enCours={isFetchingNextPage}
        />
      )}
    </EcranFormulaire>
  );
}
