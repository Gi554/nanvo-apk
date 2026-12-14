import { router } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { ecrireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { EtSi } from "@/fonctionnalites/retraite/EtSi";
import { useEstimation } from "@/fonctionnalites/retraite/hooks";
import { useProfil } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { GrandMontant } from "@/ui/GrandMontant";
import { Ligne } from "@/ui/Ligne";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs } from "@/ui/theme";

export default function Retraite() {
  const profil = useProfil();
  const sansDate = profil.data !== undefined && !profil.data.date_naissance;
  const estimation = useEstimation(!!profil.data?.date_naissance);
  const erreur = profil.data ? estimation.error : profil.error;
  const x = estimation.data;

  return (
    <EcranFormulaire
      titre={t("retraite.titre")}
      personnage="mama-adjo-sourire"
      recharge={estimation.isRefetching}
      onRecharger={() => void (x ? estimation : profil).refetch()}
    >
      {sansDate && (
        <>
          <Texte>{t("retraite.sansDate")}</Texte>
          <Bouton titre={t("retirer.naissance")} onPress={() => router.push("/modifier-profil")} />
        </>
      )}
      {erreur && (
        <>
          <Message genre="erreur" texte={messageErreur(erreur)} />
          <Bouton
            titre={t("commun.reessayer")}
            onPress={() => void (profil.data ? estimation : profil).refetch()}
            enCours={profil.isFetching || estimation.isFetching}
          />
        </>
      )}
      {!x && !erreur && !sansDate && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {x && x.capital === 0 && (
        <>
          <Texte>{t("retraite.vide")}</Texte>
          <Bouton titre={t("accueil.poser")} onPress={() => router.push("/poser")} />
        </>
      )}
      {x && x.capital > 0 && (
        <>
          <View>
            <Texte>{x.annees > 0 ? `${t("retraite.a")} ${x.age} ${t("retraite.auriez")}` : t("retraite.avez")}</Texte>
            <GrandMontant montant={x.capital} couleur="nuit" />
          </View>
          <View>
            <Ligne
              nom={`${t("retraite.parMois")} ${x.duree} ${t("retraite.ans")}`}
              valeur={ecrireMontant(x.revenu)}
            />
            {x.annees > 0 && <Ligne nom={t("retraite.rythme")} valeur={ecrireMontant(x.parMois)} />}
            {x.annees > 0 && <Ligne nom={t("retraite.reste")} valeur={`${x.annees} ${t("retraite.ans")}`} />}
            <Ligne nom={t("retraite.rendement")} valeur={`${String(x.rendement).replace(".", ",")} %`} />
          </View>
          <Message genre="info" texte={t("retraite.estimation")} />
        </>
      )}
      {x && x.annees > 0 && <EtSi estimation={x} />}
    </EcranFormulaire>
  );
}
