import { router } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { useEpargne, usePieces } from "@/fonctionnalites/epargne/hooks";
import { LignePiece } from "@/fonctionnalites/epargne/LignePiece";
import { useDocuments } from "@/fonctionnalites/identite/hooks";
import { useProfil } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { EcranOnglet } from "@/ui/EcranOnglet";
import { GrandMontant } from "@/ui/GrandMontant";
import { LigneMenu } from "@/ui/LigneMenu";
import { Message } from "@/ui/Message";
import { Personnage } from "@/ui/Personnage";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces, tailles } from "@/ui/theme";

export default function Accueil() {
  const profil = useProfil();
  const epargne = useEpargne();
  const pieces = usePieces();
  const documents = useDocuments();
  const identite = documents.data?.etat;

  const prenom = profil.data?.full_name?.trim().split(/\s+/)[0];
  const erreur = epargne.error ?? pieces.error;
  const recharge = epargne.isRefetching || pieces.isRefetching;
  const recharger = () => {
    void epargne.refetch();
    void pieces.refetch();
    if (profil.isError) void profil.refetch();
  };

  return (
    <EcranOnglet
      recharge={recharge}
      onRecharger={recharger}
      haut={
        <>
          <Texte genre="sousTitre" couleur="coton">
            {prenom ? `${t("accueil.bonjour")} ${prenom}` : t("accueil.bonjour")}
          </Texte>
          <View>
            <Texte couleur="coton">{t("accueil.epargne")}</Texte>
            {epargne.data ? (
              <GrandMontant montant={epargne.data.solde} couleur="coton" />
            ) : (
              <View style={styles.attente}>
                {epargne.isPending && (
                  <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.coton} size="large" />
                )}
              </View>
            )}
          </View>
        </>
      }
    >
      <Bouton titre={t("accueil.poser")} onPress={() => router.push("/poser")} />
      <Bouton genre="lien" titre={t("accueil.retirer")} onPress={() => router.push("/retirer")} />
      {erreur && (
        <>
          {/* Des chiffres déjà reçus restent affichés, mais on dit qu'ils peuvent être dépassés. */}
          <Message genre="erreur" texte={epargne.data ? t("accueil.ancien") : messageErreur(erreur)} />
          <Bouton genre="lien" titre={t("commun.reessayer")} onPress={recharger} enCours={recharge} />
        </>
      )}
      {(identite === "absente" || identite === "rejetee") && (
        <LigneMenu
          nom={t(identite === "absente" ? "accueil.identite" : "accueil.identite.rejetee")}
          onPress={() => router.push("/documents")}
        />
      )}
      {pieces.data && (
        <View>
          <Texte genre="fort" accessibilityRole="header">
            {t("accueil.pieces")}
          </Texte>
          {pieces.data.length === 0 && (
            <View style={styles.vide}>
              <Personnage nom="mama-adjo-epargne" largeur={200} />
              <Texte style={styles.centre}>{t("accueil.vide")}</Texte>
            </View>
          )}
          {pieces.data.map((piece) => (
            <LignePiece
              key={piece.id}
              piece={piece}
              onSuivre={() => router.push({ pathname: "/paiement/[id]", params: { id: piece.id } })}
            />
          ))}
          {pieces.data.length > 0 && (
            <LigneMenu nom={t("accueil.historique")} onPress={() => router.push("/historique")} />
          )}
        </View>
      )}
    </EcranOnglet>
  );
}

const styles = StyleSheet.create({
  attente: { height: tailles.montant * 1.25, alignItems: "flex-start", justifyContent: "center" },
  vide: { alignItems: "center", gap: espaces.m, paddingVertical: espaces.l },
  centre: { textAlign: "center" },
});
