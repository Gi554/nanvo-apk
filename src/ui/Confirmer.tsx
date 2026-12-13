import { useState } from "react";

import { t } from "@/coeur/textes";

import { Bouton } from "./Bouton";
import { Message } from "./Message";

type Props = { titre: string; question: string; oui: string; onConfirmer: () => void; enCours?: boolean };

/** Action difficile à défaire : le premier appui explique, le second agit. */
export function Confirmer({ titre, question, oui, onConfirmer, enCours = false }: Props) {
  const [demande, setDemande] = useState(false);
  if (!demande) return <Bouton genre="lien" titre={titre} onPress={() => setDemande(true)} />;
  return (
    <>
      <Message genre="erreur" texte={question} />
      <Bouton titre={oui} onPress={onConfirmer} enCours={enCours} />
      <Bouton genre="lien" titre={t("commun.annuler")} onPress={() => setDemande(false)} inactif={enCours} />
    </>
  );
}
