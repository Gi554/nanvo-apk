import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";

import { Bouton } from "./Bouton";
import { KoffiRoule } from "./KoffiRoule";
import { Message } from "./Message";

type Props = {
  erreur: unknown;
  /** Phrase à dire quand des données déjà reçues restent à l'écran. */
  ancien?: string | false;
  onReessayer: () => void;
  enCours: boolean;
};

/** Une lecture a échoué. Sans réseau et sans rien à montrer, Koffi roule en attendant. */
export function Panne({ erreur, ancien, onReessayer, enCours }: Props) {
  return (
    <>
      {!ancien && erreur instanceof ErreurApi && erreur.genre === "reseau" && <KoffiRoule />}
      <Message genre="erreur" texte={ancien || messageErreur(erreur)} />
      <Bouton
        genre={ancien ? "lien" : "principal"}
        titre={t("commun.reessayer")}
        onPress={onReessayer}
        enCours={enCours}
      />
    </>
  );
}
