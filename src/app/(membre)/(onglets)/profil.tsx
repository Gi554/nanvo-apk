import { router } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { ecrireDate, ecrireMois } from "@/coeur/date";
import { ecrireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import { useEtatCode } from "@/fonctionnalites/codeRetrait/hooks";
import { useDocuments } from "@/fonctionnalites/identite/hooks";
import { useRappel } from "@/fonctionnalites/rappel/hooks";
import { useDeconnecter, useProfil } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { Bandeau, EcranOnglet } from "@/ui/EcranOnglet";
import { Ligne } from "@/ui/Ligne";
import { LigneMenu } from "@/ui/LigneMenu";
import { Panne } from "@/ui/Panne";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

const initiales = (nom: string) =>
  nom
    .split(/\s+/)
    .slice(0, 2)
    .map((mot) => mot.charAt(0).toUpperCase())
    .join("");

export default function Profil() {
  const profil = useProfil();
  const documents = useDocuments();
  const deconnecter = useDeconnecter();
  const { data: heure } = useRappel();
  const codeRetrait = useEtatCode();
  const membre = profil.data;
  const nom = membre?.full_name?.trim();

  return (
    <EcranOnglet
      recharge={profil.isRefetching}
      onRecharger={() => {
        void profil.refetch();
        void documents.refetch();
      }}
      haut={
        <Bandeau>
          <View style={styles.identite}>
            {nom && (
              <View style={styles.arche} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Svg width={72} height={72} viewBox="0 0 72 72" style={StyleSheet.absoluteFill}>
                  <Path d="M0 72V36A36 36 0 0 1 72 36V72Z" fill={couleurs.dragee} />
                </Svg>
                <Texte genre="titre" style={styles.initiales} allowFontScaling={false}>
                  {initiales(nom)}
                </Texte>
              </View>
            )}
            <Texte genre="titre" couleur="coton" style={styles.nom} maxFontSizeMultiplier={1.1}>
              {nom || t("onglet.profil")}
            </Texte>
          </View>
        </Bandeau>
      }
    >
      {profil.isPending && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {profil.isError && (
        <Panne
          erreur={profil.error}
          ancien={!!membre && t("commun.ancien")}
          onReessayer={() => void profil.refetch()}
          enCours={profil.isFetching}
        />
      )}
      {membre && (
        <>
          <View>
            <Ligne nom={t("profil.numero")} valeur={ecrireTelephone(membre.phone)} />
            <Ligne
              nom={t("profil.reseau")}
              valeur={membre.reseau_mobile_money ? t(`reseau.${membre.reseau_mobile_money}`) : t("profil.manque")}
            />
            <Texte style={styles.aide}>{t("profil.numero.aide")}</Texte>
            <Ligne nom={t("profil.email")} valeur={membre.email || t("profil.manque")} />
            <Ligne nom={t("profil.activite")} valeur={membre.profession || t("profil.manque")} />
            <Ligne
              nom={t("profil.naissance")}
              valeur={membre.date_naissance ? ecrireDate(membre.date_naissance) : t("profil.manque")}
            />
            <Ligne nom={t("profil.depuis")} valeur={ecrireMois(membre.created_at)} />
          </View>
          <Bouton titre={t("profil.modifier")} onPress={() => router.push("/modifier-profil")} />
          <View>
            <LigneMenu nom={t("retraite.titre")} onPress={() => router.push("/retraite")} />
            <LigneMenu nom={t("attestations.titre")} onPress={() => router.push("/attestations")} />
            <LigneMenu nom={t("carnet.titre")} onPress={() => router.push("/carnet")} />
            <LigneMenu
              nom={t("rappel.titre")}
              valeur={heure == null ? undefined : `${heure}\u00a0h`}
              onPress={() => router.push("/rappel")}
            />
            <LigneMenu
              nom={t("documents.titre")}
              valeur={documents.data && t(`documents.${documents.data.etat}`)}
              onPress={() => router.push("/documents")}
            />
            {codeRetrait.data && <LigneMenu nom={t("codeRetrait.titre")} onPress={() => router.push("/code-retrait")} />}
            <LigneMenu nom={t("numero.titre")} onPress={() => router.push("/changer-numero")} />
            <LigneMenu nom={t("profil.motDePasse")} onPress={() => router.push("/mot-de-passe")} />
            <LigneMenu nom={t("aide.titre")} onPress={() => router.push("/aide")} />
          </View>
        </>
      )}
      <View style={styles.bas}>
        <Bouton
          genre="lien"
          titre={t("profil.deconnexion")}
          onPress={() => deconnecter.mutate()}
          enCours={deconnecter.isPending}
        />
        {membre && (
          <Bouton genre="lien" titre={t("supprimer.titre")} onPress={() => router.push("/supprimer-compte")} />
        )}
      </View>
    </EcranOnglet>
  );
}

const styles = StyleSheet.create({
  identite: { flexDirection: "row", alignItems: "center", gap: espaces.m },
  arche: { width: 72, height: 72, alignItems: "center", justifyContent: "center", paddingTop: espaces.s },
  initiales: { fontSize: 24, lineHeight: 30 },
  nom: { flex: 1, minWidth: 0, fontSize: 24, lineHeight: 30 },
  aide: { fontSize: 16, lineHeight: 22, paddingVertical: espaces.m },
  bas: { flexGrow: 1, justifyContent: "flex-end" },
});
