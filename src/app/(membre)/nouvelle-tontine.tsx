import { router } from "expo-router";
import { useState } from "react";

import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { lireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { MONTANT_MINIMUM } from "@/fonctionnalites/cotisation/api";
import { AvecPieceEnvoyee } from "@/fonctionnalites/identite/PieceRequise";
import { FREQUENCES, type Frequence } from "@/fonctionnalites/tontine/api";
import { useCreerTontine } from "@/fonctionnalites/tontine/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { Choix } from "@/ui/Choix";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";

const OPTIONS = FREQUENCES.map((valeur) => ({ valeur, texte: t(`frequence.${valeur}`) }));

function Formulaire() {
  const [nom, setNom] = useState("");
  const [chiffres, setChiffres] = useState("");
  const [frequence, setFrequence] = useState<Frequence | null>(null);
  const [essaye, setEssaye] = useState(false);
  const creer = useCreerTontine();

  const sansNom = nom.trim().length === 0;
  const sansMontant = Number(chiffres) < MONTANT_MINIMUM;
  const perdue = creer.error instanceof ErreurApi && ["reseau", "serveur", "inattendu"].includes(creer.error.genre);

  function envoyer() {
    setEssaye(true);
    if (creer.isPending || sansNom || sansMontant || !frequence) return;
    creer.mutate(
      { nom: nom.trim(), part: lireMontant(chiffres), frequence },
      { onSuccess: ({ id }) => router.replace({ pathname: "/tontine/[id]", params: { id } }) },
    );
  }

  return (
    <EcranFormulaire titre={t("creer.titre")} personnage="dossou-sourire">
      <Champ
        titre={t("creer.nom")}
        placeholder={t("creer.nom.exemple")}
        value={nom}
        onChangeText={setNom}
        maxLength={60}
        erreur={essaye && sansNom ? t("creer.nom.erreur") : null}
      />
      <Champ
        titre={t("creer.montant")}
        value={chiffres}
        onChangeText={(texte) => setChiffres(texte.replace(/\D/g, "").slice(0, 7))}
        keyboardType="number-pad"
        erreur={essaye && sansMontant ? t("creer.montant.erreur") : null}
      />
      <Choix titre={t("creer.frequence")} options={OPTIONS} choisi={frequence} onChoisir={setFrequence} />
      {essaye && !frequence && <Message genre="erreur" texte={t("creer.frequence.erreur")} />}
      <Texte>{t("creer.explication")}</Texte>
      {creer.isError && <Message genre="erreur" texte={perdue ? t("creer.incertain") : messageErreur(creer.error)} />}
      <Bouton titre={t("tontines.creer")} onPress={envoyer} enCours={creer.isPending} />
    </EcranFormulaire>
  );
}

export default function NouvelleTontine() {
  return (
    <AvecPieceEnvoyee titre={t("creer.titre")}>
      <Formulaire />
    </AvecPieceEnvoyee>
  );
}
