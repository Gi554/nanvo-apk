import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Linking, StyleSheet, View } from "react-native";

import { useSansCapture } from "@/coeur/capture";
import { ecrireJour } from "@/coeur/date";
import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";
import { TYPES, type TypePiece } from "@/fonctionnalites/identite/api";
import { useDocuments, useEnvoyerDocument } from "@/fonctionnalites/identite/hooks";
import {
  AppareilRefuse,
  effacerPhotos,
  prendrePhoto,
  reprendrePhoto,
  type Photo,
  type Source,
} from "@/fonctionnalites/identite/photo";
import { useProfil } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { Choix } from "@/ui/Choix";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { Ligne } from "@/ui/Ligne";
import { Message } from "@/ui/Message";
import { Panne } from "@/ui/Panne";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

const OPTIONS = TYPES.map((valeur) => ({ valeur, texte: t(`documents.type.${valeur}`) }));

/** La photo en cours, effacée du téléphone quand on quitte l'écran. */
function usePhoto() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [souci, setSouci] = useState<"refus" | "illisible" | null>(null);
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    reprendrePhoto()
      .then((retrouvee) => retrouvee && setPhoto(retrouvee))
      .catch(() => undefined);
    return effacerPhotos;
  }, []);

  async function prendre(source: Source) {
    setSouci(null);
    setOccupe(true);
    try {
      const nouvelle = await prendrePhoto(source);
      if (nouvelle) setPhoto(nouvelle);
    } catch (erreur) {
      setSouci(erreur instanceof AppareilRefuse ? "refus" : "illisible");
    } finally {
      setOccupe(false);
    }
  }

  return { photo, souci, occupe, prendre, oublier: () => setPhoto(null) };
}

export default function Documents() {
  useSansCapture();
  // Ouvert depuis un écran qui attendait la pièce : on propose d'y retourner.
  const { suite } = useLocalSearchParams<{ suite?: string }>();
  const documents = useDocuments();
  const { data: profil } = useProfil();
  const envoyer = useEnvoyerDocument();
  const { photo, souci, occupe, prendre, oublier } = usePhoto();
  const [type, setType] = useState<TypePiece>("cni");

  const recus = documents.data;
  // L'équipe compare la pièce à ces deux informations : le serveur refuse la photo sans elles.
  const aCompleter = !!profil && (!profil.full_name?.trim() || !profil.date_naissance);
  const raison = recus?.etat === "rejetee" ? recus.documents.find((d) => d.etat === "rejetee")?.raison : null;
  const sansReponse = envoyer.error instanceof ErreurApi && envoyer.error.genre === "reseau";

  return (
    <EcranFormulaire
      titre={t("documents.titre")}
      personnage={recus?.etat === "validee" ? "rachidatou-sourire" : "rachidatou-neutre"}
    >
      {documents.isPending && (
        <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
      )}
      {documents.isError && (
        <Panne
          erreur={documents.error}
          ancien={!!documents.data && t("commun.ancien")}
          onReessayer={() => void documents.refetch()}
          enCours={documents.isFetching}
        />
      )}

      {recus && (
        <>
          <Message
            genre={recus.etat === "rejetee" ? "erreur" : "info"}
            texte={[t(`documents.${recus.etat}.texte`), raison].filter(Boolean).join("\n")}
          />
          {suite && !photo && (recus.etat === "attente" || recus.etat === "validee") && (
            <Bouton titre={t("poser.continuer")} onPress={() => router.back()} />
          )}
          {recus.etat !== "validee" && aCompleter && (
            <>
              <Texte>{t("documents.aCompleter")}</Texte>
              <Bouton titre={t("documents.completer")} onPress={() => router.push("/modifier-profil")} />
            </>
          )}
          {recus.etat !== "validee" && !aCompleter && (
            <>
              {photo ? (
                <>
                  <Image
                    source={{ uri: photo.uri }}
                    accessibilityLabel={t("documents.apercu")}
                    style={[styles.photo, { aspectRatio: photo.forme }]}
                    resizeMode="contain"
                  />
                  <Texte genre="fort">{t("documents.lisible")}</Texte>
                </>
              ) : (
                <>
                  <Choix titre={t("documents.quoi")} options={OPTIONS} choisi={type} onChoisir={setType} />
                  <Texte>{t("documents.conseil")}</Texte>
                </>
              )}

              {souci && (
                <Message
                  genre="erreur"
                  texte={t(souci === "refus" ? "documents.refusAppareil" : "documents.illisible")}
                />
              )}
              {souci === "refus" && (
                <Bouton genre="lien" titre={t("documents.reglages")} onPress={() => void Linking.openSettings()} />
              )}
              {envoyer.isError && (
                <Message
                  genre="erreur"
                  texte={sansReponse ? t("documents.incertain") : messageErreur(envoyer.error)}
                />
              )}

              {photo ? (
                <View style={styles.boutons}>
                  <Bouton
                    titre={t("documents.envoyer")}
                    onPress={() => envoyer.mutate({ type, photo }, { onSuccess: oublier })}
                    enCours={envoyer.isPending}
                  />
                  <Bouton
                    genre="lien"
                    titre={t("documents.reprendre")}
                    onPress={() => {
                      envoyer.reset();
                      oublier();
                    }}
                    inactif={envoyer.isPending}
                  />
                </View>
              ) : (
                <View style={styles.boutons}>
                  <Bouton
                    titre={t("documents.prendre")}
                    onPress={() => void prendre("appareil")}
                    enCours={occupe}
                  />
                  <Bouton
                    genre="lien"
                    titre={t("documents.choisir")}
                    onPress={() => void prendre("galerie")}
                    inactif={occupe}
                  />
                </View>
              )}
            </>
          )}

          {recus.documents.length > 0 && (
            <View>
              <Texte genre="fort" accessibilityRole="header">
                {t("documents.envoyes")}
              </Texte>
              {recus.documents.map((d) => (
                <Ligne
                  key={d.id}
                  nom={`${t(`documents.type.${d.type}`)}, ${ecrireJour(d.jour)}`}
                  valeur={t(`documents.${d.etat}`)}
                />
              ))}
            </View>
          )}
        </>
      )}
    </EcranFormulaire>
  );
}

const styles = StyleSheet.create({
  photo: { width: "100%", maxHeight: 420, borderRadius: 16, backgroundColor: couleurs.dragee },
  boutons: { gap: espaces.s },
});
