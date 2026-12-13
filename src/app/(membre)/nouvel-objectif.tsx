import { router } from "expo-router";
import { useState } from "react";

import { aujourdhui, decalerMois, ecrireMois } from "@/coeur/date";
import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { lireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { BUT_MINIMUM, GENRES, type Genre } from "@/fonctionnalites/objectif/api";
import { useCreerObjectif } from "@/fonctionnalites/objectif/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { Choix } from "@/ui/Choix";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";

const OPTIONS_GENRE = GENRES.map((valeur) => ({ valeur, texte: t(`objectif.genre.${valeur}`) }));
const SANS_DATE = "aucune";

export default function NouvelObjectif() {
  const [genre, setGenre] = useState<Genre | null>(null);
  const [nomEcrit, setNom] = useState<string | null>(null);
  const [chiffres, setChiffres] = useState("");
  const [pour, setPour] = useState(SANS_DATE);
  const [essaye, setEssaye] = useState(false);
  const creer = useCreerObjectif();

  // Le genre donne déjà un nom : beaucoup de membres n'auront rien à écrire.
  const nom = nomEcrit ?? (genre && genre !== "autre" ? t(`objectif.genre.${genre}`) : "");
  const sansNom = nom.trim().length === 0;
  const sansBut = Number(chiffres) < BUT_MINIMUM;
  const perdue = creer.error instanceof ErreurApi && ["reseau", "serveur", "inattendu"].includes(creer.error.genre);
  const dates = [3, 6, 12, 24].map((mois) => decalerMois(aujourdhui(), mois));

  function envoyer() {
    setEssaye(true);
    if (creer.isPending || sansNom || sansBut || !genre) return;
    creer.mutate(
      { nom: nom.trim(), genre, but: lireMontant(chiffres), pour: pour === SANS_DATE ? null : pour },
      { onSuccess: ({ id }) => router.replace({ pathname: "/objectif/[id]", params: { id } }) },
    );
  }

  return (
    <EcranFormulaire titre={t("objectif.nouveau")} personnage="koffi-sourire">
      <Choix titre={t("objectif.pourquoi")} options={OPTIONS_GENRE} choisi={genre} onChoisir={setGenre} />
      {essaye && !genre && <Message genre="erreur" texte={t("objectif.pourquoi.erreur")} />}
      <Champ
        titre={t("objectif.nom")}
        value={nom}
        onChangeText={setNom}
        maxLength={40}
        erreur={essaye && sansNom ? t("objectif.nom.erreur") : null}
      />
      <Champ
        titre={t("objectif.combien")}
        value={chiffres}
        onChangeText={(texte) => setChiffres(texte.replace(/\D/g, "").slice(0, 9))}
        keyboardType="number-pad"
        erreur={essaye && sansBut ? t("objectif.combien.erreur") : null}
      />
      <Choix
        titre={t("objectif.quand")}
        options={[
          { valeur: SANS_DATE, texte: t("objectif.sansDate") },
          ...dates.map((date) => ({ valeur: date, texte: ecrireMois(date) })),
        ]}
        choisi={pour}
        onChoisir={setPour}
      />
      {creer.isError && (
        <Message genre="erreur" texte={perdue ? t("objectif.incertain") : messageErreur(creer.error)} />
      )}
      <Bouton titre={t("objectif.creer")} onPress={envoyer} enCours={creer.isPending} />
    </EcranFormulaire>
  );
}
