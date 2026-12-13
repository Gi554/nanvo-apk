import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

import { messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import type { Tontine } from "@/fonctionnalites/tontine/api";
import { useFixerOrdre, useTontine } from "@/fonctionnalites/tontine/hooks";
import { nomMembre } from "@/fonctionnalites/tontine/ListeMembres";
import { Bouton } from "@/ui/Bouton";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Message } from "@/ui/Message";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

function Choisir({ tontine }: { tontine: Tontine }) {
  const [ordre, setOrdre] = useState<number[]>([]);
  const [essaye, setEssaye] = useState(false);
  const fixer = useFixerOrdre();
  const complet = tontine.membres.every(({ id }) => ordre.includes(id));
  const fini = { onSuccess: () => router.back() };

  return (
    <>
      <Texte>{t("ordre.texte")}</Texte>
      <View>
        {tontine.membres.map((membre) => {
          const rang = ordre.indexOf(membre.id) + 1;
          return (
            <Pressable
              key={membre.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: rang > 0 }}
              accessibilityLabel={rang ? `${nomMembre(membre)}, ${t("ordre.rang")} ${rang}` : nomMembre(membre)}
              onPress={() => setOrdre(rang ? ordre.filter((id) => id !== membre.id) : [...ordre, membre.id])}
              style={styles.ligne}
            >
              <View style={[styles.rond, rang > 0 && styles.choisi]}>
                <Texte genre="fort">{rang || ""}</Texte>
              </View>
              <Texte genre="fort" style={styles.nom}>
                {nomMembre(membre)}
              </Texte>
            </Pressable>
          );
        })}
      </View>
      {essaye && !complet && <Message genre="erreur" texte={t("ordre.incomplet")} />}
      {fixer.isError && <Message genre="erreur" texte={messageErreur(fixer.error)} />}
      <Bouton
        titre={t("ordre.enregistrer")}
        enCours={fixer.isPending}
        onPress={() => {
          setEssaye(true);
          if (complet) fixer.mutate({ id: tontine.id, ordre }, fini);
        }}
      />
      <Bouton
        genre="lien"
        titre={t("ordre.tirer")}
        inactif={fixer.isPending}
        onPress={() => fixer.mutate({ id: tontine.id, ordre: null }, fini)}
      />
    </>
  );
}

function Ordre({ id }: { id: number }) {
  const { data, error, isFetching, refetch } = useTontine(id);
  return (
    <EcranFormulaire titre={t("ordre.titre")} personnage="mama-adjo-sourire">
      {data && <Choisir key={data.membres.map((membre) => membre.id).join()} tontine={data} />}
      {!data && error && (
        <>
          <Message genre="erreur" texte={messageErreur(error)} />
          <Bouton titre={t("commun.reessayer")} onPress={() => void refetch()} enCours={isFetching} />
        </>
      )}
      {!data && !error && (
        <ActivityIndicator accessibilityLabel={t("tontines.chargement")} color={couleurs.bissap} size="large" />
      )}
    </EcranFormulaire>
  );
}

export default function EcranOrdre() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return /^\d+$/.test(id) ? <Ordre id={Number(id)} /> : <Redirect href="/tontines" />;
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaces.m,
    minHeight: 64,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.dragee,
  },
  rond: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: couleurs.gris,
    alignItems: "center",
    justifyContent: "center",
  },
  choisi: { backgroundColor: couleurs.mais, borderColor: couleurs.nuit },
  nom: { flex: 1, minWidth: 0 },
});
