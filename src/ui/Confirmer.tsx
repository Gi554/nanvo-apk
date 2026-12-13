import { useState } from "react";

import { t } from "@/coeur/textes";

import { Bouton } from "./Bouton";
import { Message } from "./Message";

type Props = {
  titre: string;
  question: string;
  oui: string;
  onConfirmer: () => void;
  enCours?: boolean;
  genre?: "principal" | "lien";
};

/** Action difficile à défaire : le premier appui explique, le second agit. */
export function Confirmer({ titre, question, oui, onConfirmer, enCours = false, genre = "lien" }: Props) {
  const [demande, setDemande] = useState(false);
  if (!demande) return <Bouton genre={genre} titre={titre} onPress={() => setDemande(true)} />;
  return (
    <>
      <Message genre={genre === "lien" ? "erreur" : "info"} texte={question} />
      <Bouton titre={oui} onPress={onConfirmer} enCours={enCours} />
      <Bouton genre="lien" titre={t("commun.annuler")} onPress={() => setDemande(false)} inactif={enCours} />
    </>
  );
}
