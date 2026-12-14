import { router } from "expo-router";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { Confirmer } from "@/ui/Confirmer";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";

import { ordreFixe, type Tontine } from "./api";
import { useDemarrerTontine, useFixerOrdre } from "./hooks";
import { nomMembre } from "./ListeMembres";

/** Fixer l'ordre puis démarrer. Réservé à la personne qui organise. */
export function Preparation({ tontine, jOrganise, moi }: { tontine: Tontine; jOrganise: boolean; moi: number }) {
  const fixer = useFixerOrdre();
  const demarrer = useDemarrerTontine();
  const pret = ordreFixe(tontine);
  const erreur = fixer.error ?? demarrer.error;
  const manquants = tontine.sansIdentite.map((membre) => (membre.id === moi ? t("tontine.vous") : nomMembre(membre)));
  const choisir = () => router.push({ pathname: "/tontine/ordre/[id]", params: { id: tontine.id } });

  if (!jOrganise) return <Message genre="info" texte={t(pret ? "ordre.pret" : "ordre.attente")} />;
  if (tontine.nombre < 2) return <Message genre="info" texte={t("ordre.seul")} />;

  return (
    <>
      {erreur && <Message genre="erreur" texte={messageErreur(erreur)} />}
      <Texte>{t(pret ? "ordre.pret" : "ordre.aFaire")}</Texte>
      {pret ? (
        <>
          {manquants.length > 0 ? (
            <Message genre="info" texte={`${t("demarrer.identite")}\n${manquants.join(", ")}.`} />
          ) : (
            <Confirmer
              genre="principal"
              titre={t("demarrer.bouton")}
              question={t("demarrer.question")}
              oui={t("demarrer.oui")}
              enCours={demarrer.isPending}
              onConfirmer={() => demarrer.mutate(tontine.id)}
            />
          )}
          <Bouton genre="lien" titre={t("ordre.refaire")} onPress={choisir} inactif={demarrer.isPending} />
        </>
      ) : (
        <>
          <Bouton
            titre={t("ordre.tirer")}
            onPress={() => fixer.mutate({ id: tontine.id, ordre: null })}
            enCours={fixer.isPending}
          />
          <Bouton genre="lien" titre={t("ordre.choisir")} onPress={choisir} inactif={fixer.isPending} />
        </>
      )}
    </>
  );
}
