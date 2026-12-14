import { useState } from "react";

import { aujourdhui, decalerMois, ecrireMois } from "@/coeur/date";
import { lireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { Choix } from "@/ui/Choix";
import { Message } from "@/ui/Message";

import { BUT_MINIMUM, GENRES, type Genre, type NouvelObjectif, type Objectif } from "./api";

const OPTIONS_GENRE = GENRES.map((valeur) => ({ valeur, texte: t(`objectif.genre.${valeur}`) }));
const SANS_DATE = "aucune";

type Props = {
  /** Objectif à modifier. Sans lui, le formulaire est vide. */
  depart?: Objectif;
  bouton: string;
  enCours: boolean;
  erreur: string | null;
  onEnvoyer: (objectif: NouvelObjectif) => void;
};

/** Les trois questions d'un objectif : pour quoi, combien, pour quand. */
export function FormulaireObjectif({ depart, bouton, enCours, erreur, onEnvoyer }: Props) {
  const [genre, setGenre] = useState<Genre | null>(depart?.genre ?? null);
  const [nomEcrit, setNom] = useState<string | null>(depart?.nom ?? null);
  const [chiffres, setChiffres] = useState(depart ? String(depart.but) : "");
  const [pour, setPour] = useState(depart?.pour ?? SANS_DATE);
  const [essaye, setEssaye] = useState(false);

  // Le genre donne déjà un nom : beaucoup de membres n'auront rien à écrire.
  const nom = nomEcrit ?? (genre && genre !== "autre" ? t(`objectif.genre.${genre}`) : "");
  const sansNom = nom.trim().length === 0;
  const sansBut = Number(chiffres) < BUT_MINIMUM;
  const dates = [3, 6, 12, 24].map((mois) => decalerMois(aujourdhui(), mois));
  // La date déjà choisie reste proposée, même si elle est passée.
  if (depart?.pour && !dates.includes(depart.pour)) dates.push(depart.pour);

  function envoyer() {
    setEssaye(true);
    if (enCours || sansNom || sansBut || !genre) return;
    onEnvoyer({ nom: nom.trim(), genre, but: lireMontant(chiffres), pour: pour === SANS_DATE ? null : pour });
  }

  return (
    <>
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
          ...dates.sort().map((date) => ({ valeur: date, texte: ecrireMois(date) })),
        ]}
        choisi={pour}
        onChoisir={setPour}
      />
      {erreur && <Message genre="erreur" texte={erreur} />}
      <Bouton titre={bouton} onPress={envoyer} enCours={enCours} />
    </>
  );
}
