import { useState, type ComponentRef, type Ref } from "react";
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from "react-native";

import { t } from "@/coeur/textes";

import { Texte } from "./Texte";
import { couleurs, espaces, HAUTEUR_BOUTON, polices, tailles } from "./theme";

export type RefChamp = ComponentRef<typeof TextInput>;

type Props = Omit<TextInputProps, "style"> & {
  titre: string;
  aide?: string;
  erreur?: string | null;
  prefixe?: string;
  /** Masque la saisie, avec un bouton pour l'afficher. */
  secret?: boolean;
  grand?: boolean;
  ref?: Ref<RefChamp>;
};

export function Champ({ titre, aide, erreur, prefixe, secret = false, grand = false, ref, ...reste }: Props) {
  const [actif, setActif] = useState(false);
  const [visible, setVisible] = useState(false);
  const sousTexte = erreur ?? aide;

  return (
    <View style={styles.bloc}>
      <Texte genre="fort">{titre}</Texte>
      <View style={[styles.cadre, actif && styles.actif, !!erreur && styles.enErreur]}>
        {prefixe && <Texte genre="fort">{prefixe}</Texte>}
        <TextInput
          ref={ref}
          accessibilityLabel={titre}
          accessibilityHint={sousTexte}
          secureTextEntry={secret && !visible}
          selectionColor={couleurs.bissap}
          placeholderTextColor={couleurs.gris}
          {...reste}
          onFocus={(e) => {
            setActif(true);
            reste.onFocus?.(e);
          }}
          onBlur={(e) => {
            setActif(false);
            reste.onBlur?.(e);
          }}
          style={[styles.saisie, grand && styles.grand, reste.multiline && styles.long]}
        />
        {secret && (
          <Pressable accessibilityRole="button" onPress={() => setVisible(!visible)} style={styles.oeil}>
            <Texte genre="fort" couleur="bissap">
              {t(visible ? "champ.masquer" : "champ.afficher")}
            </Texte>
          </Pressable>
        )}
      </View>
      {sousTexte && (
        <Texte accessibilityLiveRegion={erreur ? "polite" : "none"} couleur={erreur ? "bissap" : "nuit"} style={styles.aide}>
          {sousTexte}
        </Texte>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: espaces.s },
  cadre: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaces.s,
    minHeight: HAUTEUR_BOUTON,
    paddingLeft: espaces.m,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: couleurs.gris,
    backgroundColor: couleurs.coton,
  },
  actif: { borderColor: couleurs.nuit },
  enErreur: { borderColor: couleurs.bissap },
  saisie: {
    flex: 1,
    minWidth: 0,
    minHeight: HAUTEUR_BOUTON - 4,
    paddingRight: espaces.m,
    fontFamily: polices.texte,
    fontSize: tailles.texte,
    color: couleurs.nuit,
  },
  grand: { fontFamily: polices.titre, fontSize: 28, letterSpacing: 6 },
  long: { minHeight: 140, paddingVertical: espaces.m, lineHeight: 26 },
  oeil: { minHeight: 48, paddingHorizontal: espaces.m, justifyContent: "center" },
  aide: { fontSize: 16, lineHeight: 22 },
});
