import { router } from "expo-router";
import type { ReactNode } from "react";
import { ActivityIndicator } from "react-native";

import { t } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs } from "@/ui/theme";

import { useDocuments } from "./hooks";

/** Ce qui manque au membre. « attente » : il a envoyé sa pièce, l'équipe doit encore la valider. */
export type Manque = "absente" | "rejetee" | "attente";

/** Explique pourquoi la pièce d'identité est demandée, et y mène. */
export function PieceRequise({ manque, pour }: { manque: Manque; pour: "tontine" | "cotiser" | "sortir" }) {
  return (
    <>
      <Message genre={manque === "rejetee" ? "erreur" : "info"} texte={t(`identite.${manque}`)} />
      <Texte>{t(`identite.${pour}`)}</Texte>
      {manque !== "attente" && (
        <Bouton
          titre={t(manque === "absente" ? "identite.envoyer" : "identite.renvoyer")}
          onPress={() => router.push({ pathname: "/documents", params: { suite: "1" } })}
        />
      )}
    </>
  );
}

type Props = { titre: string; pour: "tontine" | "cotiser"; children: ReactNode };

/**
 * Montre l'écran seulement si la pièce d'identité le permet : envoyée pour
 * entrer dans une tontine, validée pour cotiser. Si l'appli n'arrive pas à le
 * savoir, elle laisse passer : le serveur vérifie toujours.
 */
export function AvecPiece({ titre, pour, children }: Props) {
  const { data, isPending } = useDocuments();
  const etat = data?.etat ?? "validee";
  const manque = etat === "validee" || (etat === "attente" && pour === "tontine") ? null : etat;
  if (!isPending && !manque) return children;

  return (
    <EcranFormulaire titre={titre} personnage="rachidatou-neutre">
      {manque ? (
        <PieceRequise manque={manque} pour={pour} />
      ) : (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
    </EcranFormulaire>
  );
}
