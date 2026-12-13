import { router } from "expo-router";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { useEpargne, usePieces } from "@/fonctionnalites/epargne/hooks";
import { LignePiece } from "@/fonctionnalites/epargne/LignePiece";
import { useDeconnecter, useProfil } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { GrandMontant } from "@/ui/GrandMontant";
import { Message } from "@/ui/Message";
import { Personnage } from "@/ui/Personnage";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces, tailles } from "@/ui/theme";

export default function Accueil() {
  const marges = useSafeAreaInsets();
  const profil = useProfil();
  const epargne = useEpargne();
  const pieces = usePieces();
  const deconnecter = useDeconnecter();

  const prenom = profil.data?.full_name?.trim().split(/\s+/)[0];
  const erreur = epargne.error ?? pieces.error;
  const recharge = epargne.isRefetching || pieces.isRefetching;
  const recharger = () => {
    void epargne.refetch();
    void pieces.refetch();
    if (profil.isError) void profil.refetch();
  };

  return (
    <ScrollView
      style={styles.fond}
      contentContainerStyle={styles.page}
      refreshControl={<RefreshControl refreshing={recharge} onRefresh={recharger} colors={[couleurs.bissap]} />}
    >
      <View style={[styles.haut, { paddingTop: marges.top + espaces.l }]}>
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
      </View>

      <View style={[styles.panneau, { paddingBottom: marges.bottom + espaces.l }]}>
        <Bouton titre={t("accueil.poser")} onPress={() => router.push("/poser")} />
        {erreur && (
          <>
            {/* Des chiffres déjà reçus restent affichés, mais on dit qu'ils peuvent être dépassés. */}
            <Message genre="erreur" texte={epargne.data ? t("accueil.ancien") : messageErreur(erreur)} />
            <Bouton genre="lien" titre={t("commun.reessayer")} onPress={recharger} enCours={recharge} />
          </>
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
          </View>
        )}
        <View style={styles.bas}>
          <Bouton
            genre="lien"
            titre={t("accueil.deconnexion")}
            onPress={() => deconnecter.mutate()}
            enCours={deconnecter.isPending}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fond: { backgroundColor: couleurs.bissap },
  page: { flexGrow: 1 },
  haut: { paddingHorizontal: espaces.l, paddingBottom: espaces.xl, gap: espaces.l },
  attente: { height: tailles.montant * 1.25, alignItems: "flex-start", justifyContent: "center" },
  panneau: {
    flexGrow: 1,
    backgroundColor: couleurs.coton,
    borderTopRightRadius: 72,
    padding: espaces.l,
    paddingTop: espaces.xl,
    gap: espaces.l,
  },
  vide: { alignItems: "center", gap: espaces.m, paddingVertical: espaces.l },
  centre: { textAlign: "center" },
  bas: { flexGrow: 1, justifyContent: "flex-end" },
});
