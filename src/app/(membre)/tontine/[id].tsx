import { Redirect, router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { ecrireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { useProfil } from "@/fonctionnalites/session/hooks";
import type { Tontine } from "@/fonctionnalites/tontine/api";
import { Demandes } from "@/fonctionnalites/tontine/Demandes";
import { useFermerTontine, useQuitterTontine, useTontine } from "@/fonctionnalites/tontine/hooks";
import { Invitation } from "@/fonctionnalites/tontine/Invitation";
import { ListeMembres } from "@/fonctionnalites/tontine/ListeMembres";
import { Preparation } from "@/fonctionnalites/tontine/Preparation";
import { RetirerMembre } from "@/fonctionnalites/tontine/RetirerMembre";
import { Ronde } from "@/fonctionnalites/tontine/Ronde";
import { Bouton } from "@/ui/Bouton";
import { Confirmer } from "@/ui/Confirmer";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Ligne } from "@/ui/Ligne";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs } from "@/ui/theme";

const versTontines = () => (router.canGoBack() ? router.back() : router.replace("/tontines"));

function Contenu({ tontine }: { tontine: Tontine }) {
  const moi = useProfil().data?.id;
  const quitter = useQuitterTontine();
  const fermer = useFermerTontine();
  const jOrganise = tontine.membres.some((membre) => membre.organise && membre.id === moi);
  const preparation = tontine.etat === "preparation";
  const erreur = quitter.error ?? fermer.error;

  return (
    <>
      <Texte genre="sousTitre" accessibilityRole="header">
        {tontine.nom}
      </Texte>
      {!preparation && <Ronde tontine={tontine} moi={moi} />}
      <View>
        <Ligne nom={t("tontine.etat")} valeur={t(`tontine.${tontine.etat}`)} />
        <Ligne nom={t("tontine.part")} valeur={ecrireMontant(tontine.part)} />
        <Ligne nom={t("tontine.rythme")} valeur={t(`frequence.${tontine.frequence}`)} />
        {tontine.nombre > 1 && <Ligne nom={t("tontine.cagnotte")} valeur={ecrireMontant(tontine.cagnotte)} />}
        {tontine.commission > 0 && (
          <Ligne
            nom={t("tontine.commission")}
            valeur={`${String(tontine.commission).replace(".", ",")} % ${t("tontine.commission.fin")}`}
          />
        )}
      </View>
      <Demandes tontine={tontine} />
      {tontine.code && <Invitation id={tontine.id} nom={tontine.nom} code={tontine.code} />}
      {preparation && <ListeMembres membres={tontine.membres} moi={moi} />}
      {preparation && jOrganise && <RetirerMembre tontine={tontine} />}
      {preparation && moi !== undefined && <Preparation tontine={tontine} jOrganise={jOrganise} />}
      {erreur && <Message genre="erreur" texte={messageErreur(erreur)} />}
      {preparation && moi !== undefined && !jOrganise && (
        <Confirmer
          titre={t("tontine.quitter")}
          question={t("tontine.quitter.question")}
          oui={t("tontine.quitter.oui")}
          enCours={quitter.isPending}
          onConfirmer={() => quitter.mutate(tontine.id, { onSuccess: versTontines })}
        />
      )}
      {preparation && jOrganise && (
        <Confirmer
          titre={t("tontine.fermer")}
          question={t("tontine.fermer.question")}
          oui={t("tontine.fermer.oui")}
          enCours={fermer.isPending}
          onConfirmer={() => fermer.mutate(tontine.id, { onSuccess: versTontines })}
        />
      )}
    </>
  );
}

function Detail({ id }: { id: number }) {
  const { data, error, isFetching, isRefetching, refetch } = useTontine(id);
  return (
    <EcranFormulaire
      titre={t("tontine.titre")}
      personnage="senan-sourire"
      onRetour={versTontines}
      recharge={isRefetching}
      onRecharger={() => void refetch()}
    >
      {error && (
        <>
          <Message genre="erreur" texte={messageErreur(error)} />
          <Bouton genre="lien" titre={t("commun.reessayer")} onPress={() => void refetch()} enCours={isFetching} />
        </>
      )}
      {data && <Contenu tontine={data} />}
      {!data && !error && (
        <ActivityIndicator accessibilityLabel={t("tontines.chargement")} color={couleurs.bissap} size="large" />
      )}
    </EcranFormulaire>
  );
}

export default function EcranTontine() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return /^\d+$/.test(id) ? <Detail id={Number(id)} /> : <Redirect href="/tontines" />;
}
