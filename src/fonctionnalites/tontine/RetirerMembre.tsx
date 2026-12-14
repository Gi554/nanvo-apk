import { useState } from "react";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { Choix } from "@/ui/Choix";
import { Message } from "@/ui/Message";

import type { Tontine } from "./api";
import { useRetirerMembre } from "./hooks";
import { nomMembre } from "./ListeMembres";

/** Avant le démarrage seulement, pour la personne qui organise. */
export function RetirerMembre({ tontine }: { tontine: Tontine }) {
  const [ouvert, setOuvert] = useState(false);
  const [choisi, setChoisi] = useState<number | null>(null);
  const [parti, setParti] = useState<string | null>(null);
  const retirer = useRetirerMembre();
  const autres = tontine.membres.filter((membre) => !membre.organise);
  const membre = autres.find(({ id }) => id === choisi);

  const fermer = () => {
    setOuvert(false);
    setChoisi(null);
    retirer.reset();
  };

  if (!ouvert) {
    return (
      <>
        {parti && <Message genre="info" texte={`${parti} ${t("retirerMembre.fait")}`} />}
        {autres.length > 0 && (
          <Bouton
            genre="lien"
            titre={t("retirerMembre.bouton")}
            onPress={() => {
              setParti(null);
              setOuvert(true);
            }}
          />
        )}
      </>
    );
  }

  return (
    <>
      <Choix
        titre={t("retirerMembre.qui")}
        options={autres.map((autre) => ({
          valeur: autre.id,
          texte: nomMembre(autre),
        }))}
        choisi={choisi}
        onChoisir={setChoisi}
      />
      {retirer.isError && <Message genre="erreur" texte={messageErreur(retirer.error)} />}
      {membre && (
        <>
          <Message genre="erreur" texte={t("retirerMembre.question")} />
          <Bouton
            titre={t("retirerMembre.oui")}
            enCours={retirer.isPending}
            onPress={() =>
              retirer.mutate(
                { tontine: tontine.id, membre: membre.id },
                {
                  onSuccess: () => {
                    setParti(nomMembre(membre));
                    fermer();
                  },
                },
              )
            }
          />
        </>
      )}
      <Bouton genre="lien" titre={t("commun.annuler")} onPress={fermer} inactif={retirer.isPending} />
    </>
  );
}
