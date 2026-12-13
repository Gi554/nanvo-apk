import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { useDeconnecter, useProfil } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

/** Provisoire : prouve que la session marche. Le vrai accueil arrive à l'étape suivante. */
export default function Accueil() {
  const marges = useSafeAreaInsets();
  const profil = useProfil();
  const deconnecter = useDeconnecter();
  const prenom = profil.data?.full_name?.trim().split(/\s+/)[0];

  return (
    <View style={[styles.page, { paddingTop: marges.top + espaces.xl, paddingBottom: marges.bottom + espaces.l }]}>
      <View style={styles.haut}>
        {profil.isPending && <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.coton} />}
        {profil.isError && (
          <>
            <Message genre="erreur" texte={messageErreur(profil.error)} />
            <Bouton titre={t("commun.reessayer")} onPress={() => void profil.refetch()} enCours={profil.isFetching} />
          </>
        )}
        {profil.isSuccess && (
          <>
            <Texte genre="titre" couleur="coton">
              {prenom ? `${t("accueil.bonjour")} ${prenom}` : t("accueil.bonjour")}
            </Texte>
            <Texte couleur="coton">{t("accueil.texte")}</Texte>
          </>
        )}
      </View>
      <Bouton
        genre="discret"
        titre={t("accueil.deconnexion")}
        onPress={() => deconnecter.mutate()}
        enCours={deconnecter.isPending}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: couleurs.bissap, paddingHorizontal: espaces.l, justifyContent: "space-between" },
  haut: { gap: espaces.m },
});
