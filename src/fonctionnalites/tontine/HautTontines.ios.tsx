import { lireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { Entete } from "@/ui/Entete";
import { PlaqueMontant } from "@/ui/PlaqueMontant";

import { partsDues, type ResumeTontine } from "./api";
import type { PropsHaut } from "./HautTontines";
import { useToursDe } from "./hooks";

/** Ce que le membre doit maintenant, toutes tontines réunies. Inconnu tant qu'un seul tour manque. */
function PlaqueAPayer({ tontines }: { tontines: ResumeTontine[] }) {
  const lectures = useToursDe(tontines.map(({ id }) => id));
  const parts = lectures.map(({ data, isError }) => (data && !isError ? partsDues(data) : undefined));
  const connu = parts.every((part) => part !== undefined);
  const somme = tontines.reduce((total, { part }, i) => total + part * (parts[i]?.aPayer ?? 0), 0);
  const dues = tontines.filter((_, i) => parts[i]?.aPayer);

  let note = t("tontines.aJour");
  if (dues.length === 1) note = dues.map(({ nom }) => nom).join();
  if (dues.length > 1) note = `${t("tontines.pour")} ${dues.length} ${t("tontines.pluriel")}`;
  if (parts.some((part) => part?.enAttente)) note = t("tontines.enAttente");

  return (
    <PlaqueMontant
      nom={t("tontines.aPayer")}
      montant={connu ? lireMontant(somme) : null}
      enCharge={lectures.some(({ isPending }) => isPending)}
      note={note}
    />
  );
}

/** Le haut de la liste sur iPhone : la même tête que les autres écrans, et ce qu'il faut payer. */
export function HautTontines({ tontines }: PropsHaut) {
  const enCours = tontines?.filter(({ etat }) => etat === "enCours") ?? [];
  return (
    <Entete
      titre={t("tontines.titre")}
      personnage="koffi-sourire"
      plaque={enCours.length > 0 && <PlaqueAPayer tontines={enCours} />}
    />
  );
}
