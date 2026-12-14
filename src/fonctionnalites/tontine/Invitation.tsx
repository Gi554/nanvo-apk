import { Share, StyleSheet, View } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { Bouton } from "@/ui/Bouton";
import { Confirmer } from "@/ui/Confirmer";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

import { ecrireCode } from "./code";
import { useChangerCode } from "./hooks";

type Props = { id: number; nom: string; code: string };

/** Le code secret, réservé à la personne qui organise. */
export function Invitation({ id, nom, code }: Props) {
  const changer = useChangerCode();
  // Le membre choisit lui-même l'appli et la personne. S'il renonce, il n'y a rien à faire.
  const inviter = () =>
    Share.share({
      message: `${t("tontine.inviter.debut")} « ${nom} » ${t("tontine.inviter.fin")} ${ecrireCode(code)}`,
    }).catch(() => undefined);

  return (
    <View style={styles.bloc}>
      <View style={styles.carte}>
        <Texte genre="fort">{t("secret.titre")}</Texte>
        {/* Épelé par TalkBack : « K, 7, M… » et non un mot sans sens. */}
        <Texte genre="titre" style={styles.code} maxFontSizeMultiplier={1.1} accessibilityLabel={code.split("").join(", ")}>
          {ecrireCode(code)}
        </Texte>
        <Texte>{t("secret.texte")}</Texte>
      </View>
      <Bouton titre={t("tontine.inviter")} onPress={() => void inviter()} />
      {changer.isError && <Message genre="erreur" texte={messageErreur(changer.error)} />}
      <Confirmer
        key={code}
        titre={t("secret.changer")}
        question={t("secret.changer.question")}
        oui={t("secret.changer.oui")}
        enCours={changer.isPending}
        onConfirmer={() => changer.mutate(id)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: espaces.s },
  carte: { gap: espaces.s, padding: espaces.m, borderRadius: 24, backgroundColor: couleurs.dragee },
  code: { fontSize: 32, lineHeight: 42, letterSpacing: 3 },
});
