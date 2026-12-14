import { Linking } from "react-native";

import { t } from "@/coeur/textes";
import { useChoisirRappel, useRappel } from "@/fonctionnalites/rappel/hooks";
import { Bouton } from "@/ui/Bouton";
import { Choix } from "@/ui/Choix";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";

const HEURES = [7, 12, 19, 21];
const JAMAIS = -1;

export default function Rappel() {
  const { data: heure, isError } = useRappel();
  const choisir = useChoisirRappel();
  const refuse = choisir.data === false;

  return (
    <EcranFormulaire titre={t("rappel.titre")} personnage="rachidatou-sourire">
      <Texte>{t("rappel.texte")}</Texte>
      <Choix
        titre={t("rappel.quand")}
        options={[
          ...HEURES.map((valeur) => ({ valeur, texte: `${valeur}\u00a0h` })),
          { valeur: JAMAIS, texte: t("rappel.jamais") },
        ]}
        choisi={heure === undefined ? null : (heure ?? JAMAIS)}
        onChoisir={(valeur) => {
          if (!choisir.isPending) choisir.mutate(valeur === JAMAIS ? null : valeur);
        }}
      />
      {refuse && (
        <>
          <Message genre="erreur" texte={t("rappel.refuse")} />
          <Bouton titre={t("rappel.reglages")} onPress={() => void Linking.openSettings()} />
        </>
      )}
      {(choisir.isError || isError) && <Message genre="erreur" texte={t("rappel.erreur")} />}
      {choisir.isSuccess && !refuse && (
        <Message genre="info" texte={heure == null ? t("rappel.enleve") : `${t("rappel.pret")} ${heure}\u00a0h.`} />
      )}
    </EcranFormulaire>
  );
}
