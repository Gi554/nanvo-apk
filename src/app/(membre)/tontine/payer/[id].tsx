import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { ecrirePeriode } from "@/coeur/date";
import { messageErreur } from "@/coeur/erreurs";
import { ecrireMontant } from "@/coeur/montant";
import { ecrireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import { PaiementIncertain, RESEAUX, type Reseau } from "@/fonctionnalites/cotisation/api";
import { usePayerPart } from "@/fonctionnalites/cotisation/hooks";
import { AvecPieceEnvoyee } from "@/fonctionnalites/identite/PieceRequise";
import type { Profil } from "@/fonctionnalites/session/api";
import { useProfil } from "@/fonctionnalites/session/hooks";
import { tourAPayer, type Tontine, type Tour } from "@/fonctionnalites/tontine/api";
import { useTontine, useTours } from "@/fonctionnalites/tontine/hooks";
import { nomMembre } from "@/fonctionnalites/tontine/ListeMembres";
import { Bouton } from "@/ui/Bouton";
import { Choix } from "@/ui/Choix";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { GrandMontant } from "@/ui/GrandMontant";
import { Ligne } from "@/ui/Ligne";
import { Message } from "@/ui/Message";
import { Panne } from "@/ui/Panne";
import { Texte } from "@/ui/Texte";
import { couleurs } from "@/ui/theme";

const OPTIONS_RESEAU = RESEAUX.map((valeur) => ({ valeur, texte: t(`reseau.${valeur}`) }));

function Part({ tontine, tour, profil }: { tontine: Tontine; tour: Tour; profil: Profil }) {
  const { payer, enCours, erreur } = usePayerPart();
  const [choisi, setChoisi] = useState<Reseau | null>(null);
  const [essaye, setEssaye] = useState(false);
  const reseau = choisi ?? profil.reseau_mobile_money ?? null;

  function envoyer() {
    setEssaye(true);
    if (!reseau) return;
    payer(
      { tontine: tontine.id, reseau },
      { onSuccess: (id) => router.replace({ pathname: "/paiement/[id]", params: { id } }) },
    );
  }

  return (
    <>
      {erreur && !enCours && (
        <Message
          genre="erreur"
          texte={erreur instanceof PaiementIncertain ? t("part.incertain") : messageErreur(erreur)}
        />
      )}
      {enCours && <Message genre="info" texte={t("poser.envoi")} />}
      {!tour.enCours && !enCours && <Message genre="info" texte={t("ronde.retard")} />}
      <GrandMontant montant={tontine.part} couleur="nuit" />
      <View>
        <Ligne nom={t("poser.pour")} valeur={tontine.nom} />
        <Ligne nom={t("part.tour")} valeur={`${tour.numero} · ${ecrirePeriode(tour.debut, tontine.frequence)}`} />
        <Ligne nom={t("part.recoit")} valeur={tour.recoit.id === profil.id ? t("tontine.vous") : nomMembre(tour.recoit)} />
        <Ligne nom={t("poser.numero")} valeur={ecrireTelephone(profil.phone)} />
      </View>
      <Choix titre={t("poser.avec")} options={OPTIONS_RESEAU} choisi={reseau} onChoisir={setChoisi} />
      {essaye && !reseau && <Message genre="erreur" texte={t("poser.sansReseau")} />}
      <Texte>{t("poser.explication")}</Texte>
      <Bouton titre={`${t("part.bouton")} ${ecrireMontant(tontine.part)}`} onPress={envoyer} enCours={enCours} />
    </>
  );
}

function Payer({ id }: { id: number }) {
  const profil = useProfil();
  const tontine = useTontine(id);
  const tours = useTours(id);
  const lectures = [profil, tontine, tours];
  const erreur = lectures.find((lecture) => lecture.error && !lecture.data)?.error;
  const tour = tours.data && tourAPayer(tours.data);

  return (
    <EcranFormulaire titre={t("part.titre")} personnage="rachidatou-sourire">
      {erreur ? (
        <Panne
          erreur={erreur}
          onReessayer={() => lectures.forEach((lecture) => void lecture.refetch())}
          enCours={lectures.some((lecture) => lecture.isFetching)}
        />
      ) : !profil.data || !tontine.data || tour === undefined ? (
        <ActivityIndicator accessibilityLabel={t("ronde.chargement")} color={couleurs.bissap} size="large" />
      ) : tour ? (
        <Part tontine={tontine.data} tour={tour} profil={profil.data} />
      ) : (
        <Message genre="info" texte={t("part.aJour")} />
      )}
    </EcranFormulaire>
  );
}

export default function EcranPayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!/^\d+$/.test(id)) return <Redirect href="/tontines" />;
  return (
    <AvecPieceEnvoyee titre={t("part.titre")}>
      <Payer id={Number(id)} />
    </AvecPieceEnvoyee>
  );
}
