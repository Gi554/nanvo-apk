import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { messageErreur } from "@/coeur/erreurs";
import { ecrireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { useVerrou } from "@/coeur/verrou";
import { ArcheEpargne } from "@/fonctionnalites/epargne/ArcheEpargne";
import { useEpargne, usePieces } from "@/fonctionnalites/epargne/hooks";
import { LignePiece } from "@/fonctionnalites/epargne/LignePiece";
import { ecrireSemaine, MaSemaine } from "@/fonctionnalites/epargne/MaSemaine";
import { CartePremiersPas } from "@/fonctionnalites/epargne/CartePremiersPas";
import { premiersPas } from "@/fonctionnalites/epargne/premiersPas";
import { prochainPalier } from "@/fonctionnalites/epargne/progres";
import { useDocuments } from "@/fonctionnalites/identite/hooks";
import { useObjectifs } from "@/fonctionnalites/objectif/hooks";
import { MesObjectifs } from "@/fonctionnalites/objectif/MesObjectifs";
import { useRappel } from "@/fonctionnalites/rappel/hooks";
import { useProfil } from "@/fonctionnalites/session/hooks";
import { CarteTontine } from "@/fonctionnalites/tontine/CarteTontine";
import { useTontines } from "@/fonctionnalites/tontine/hooks";
import { Bouton } from "@/ui/Bouton";
import { LigneMenu } from "@/ui/LigneMenu";
import { Message } from "@/ui/Message";
import { Pagne } from "@/ui/Pagne";
import { Personnage, type NomPersonnage } from "@/ui/Personnage";
import { PersonnageQuiParle } from "@/ui/PersonnageQuiParle";
import { Raccourci } from "@/ui/Raccourci";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces } from "@/ui/theme";

/** Une personne différente accueille le membre chaque jour, du dimanche au samedi. */
const HOTES: readonly NomPersonnage[] = [
  "mama-adjo-sourire", "afi-sourire", "koffi-sourire", "senan-sourire", "rachidatou-sourire", "dossou-sourire", "afi-sourire",
];
/** Partie du personnage cachée par l'arche. */
const DERRIERE = 82;
const CARREAUX = 13;
const DERNIERES = 3;

/** Les blocs du panneau arrivent l'un après l'autre, une fois l'arche en place. */
const arrivee = (rang: number) => FadeInDown.delay(900 + rang * 120).duration(380);

export default function Accueil() {
  const { width } = useWindowDimensions();
  const marges = useSafeAreaInsets();
  const devant = useIsFocused();
  const profil = useProfil();
  const epargne = useEpargne();
  const pieces = usePieces();
  const objectifs = useObjectifs();
  const tontines = useTontines();
  const documents = useDocuments();
  const rappel = useRappel();

  // L'entrée animée attend que le verrou s'ouvre, sinon elle se jouerait derrière lui.
  const ouvert = useVerrou((s) => s.etat === "ouvert");
  const [montre, setMontre] = useState(ouvert);
  if (ouvert && !montre) setMontre(true);
  if (!montre) return <View style={styles.fond} />;

  const prenom = profil.data?.full_name?.trim().split(/\s+/)[0];
  const solde = epargne.data?.solde ?? null;
  const identite = documents.data?.etat;
  const enCours = tontines.data?.filter((tontine) => tontine.etat === "enCours").slice(0, 2) ?? [];
  const aRepondre = tontines.data?.filter((tontine) => tontine.aRepondre > 0) ?? [];
  const erreur = epargne.error ?? pieces.error;
  const lectures = [epargne, pieces, objectifs, tontines, documents, profil];
  const recharge = epargne.isRefetching || pieces.isRefetching;
  const recharger = () => lectures.forEach((lecture) => void lecture.refetch());

  const phrases: string[] = [];
  if (solde === 0) phrases.push(t("accueil.premiere"));
  if (solde !== null && solde > 0) {
    const { reste, but } = prochainPalier(solde);
    phrases.push(`${t("accueil.encore")} ${ecrireMontant(reste)} ${t("accueil.avant")} ${ecrireMontant(but)}.`);
  }
  if (solde && pieces.data) phrases.push(`${t("accueil.cetteSemaine")} ${ecrireSemaine(pieces.data)}.`);

  // Rien tant que tout n'est pas lu : la carte ne doit pas s'afficher puis disparaître.
  const pas =
    pieces.data && objectifs.data !== undefined && rappel.data !== undefined
      ? premiersPas({ pieces: pieces.data, objectifs: objectifs.data?.length ?? null, rappel: rappel.data !== null })
      : null;

  const arche = Math.min(width - espaces.l * 2, 380);
  const echelle = arche / 312;

  return (
    <ScrollView
      style={styles.fond}
      contentContainerStyle={styles.page}
      refreshControl={<RefreshControl refreshing={recharge} onRefresh={recharger} colors={[couleurs.bissap]} />}
    >
      {devant && <StatusBar style="dark" />}
      <View style={[styles.scene, { paddingTop: marges.top + espaces.m }]}>
        <View style={{ width: arche, paddingRight: 20 * echelle, marginBottom: -DERRIERE * echelle }}>
          <PersonnageQuiParle
            nom={HOTES[new Date().getDay()] ?? "mama-adjo-sourire"}
            largeur={140 * echelle}
            cache={DERRIERE * echelle}
            titre={prenom ? `${t("accueil.bonjour")} ${prenom}` : t("accueil.bonjour")}
            phrases={phrases}
            aide={t("accueil.autrePhrase")}
          />
        </View>
        <ArcheEpargne
          solde={solde}
          enCharge={epargne.isPending}
          largeur={arche}
          onPoser={() => router.push("/poser")}
        />
      </View>
      <Pagne colonnes={CARREAUX} lignes={1} largeur={width} />
      <View style={styles.panneau}>
        {erreur && (
          <>
            {/* Des chiffres déjà reçus restent affichés, mais on dit qu'ils peuvent être dépassés. */}
            <Message genre="erreur" texte={epargne.data ? t("accueil.ancien") : messageErreur(erreur)} />
            <Bouton genre="lien" titre={t("commun.reessayer")} onPress={recharger} enCours={recharge} />
          </>
        )}
        <Animated.View entering={arrivee(0)} style={styles.raccourcis}>
          <Raccourci dessin="retirer" nom={t("retirer.titre")} onPress={() => router.push("/retirer")} />
          <Raccourci dessin="retraite" nom={t("accueil.retraite")} onPress={() => router.push("/retraite")} />
          <Raccourci dessin="historique" nom={t("accueil.historique")} onPress={() => router.push("/historique")} />
        </Animated.View>
        {pas && (
          <Animated.View entering={arrivee(1)}>
            <CartePremiersPas pas={pas} />
          </Animated.View>
        )}
        {objectifs.data && (
          <Animated.View entering={arrivee(1)}>
            <MesObjectifs objectifs={objectifs.data} />
          </Animated.View>
        )}
        {pieces.data && (
          <Animated.View entering={arrivee(2)}>
            <MaSemaine pieces={pieces.data} />
          </Animated.View>
        )}
        {(identite === "absente" || identite === "rejetee") && (
          <LigneMenu
            nom={t(identite === "absente" ? "accueil.identite" : "accueil.identite.rejetee")}
            onPress={() => router.push("/documents")}
          />
        )}
        {aRepondre.map(({ id, nom }) => (
          <LigneMenu
            key={id}
            nom={`${t("accueil.demande")} ${nom}`}
            onPress={() => router.push({ pathname: "/tontine/[id]", params: { id } })}
          />
        ))}
        {enCours.map((tontine) => (
          <CarteTontine key={tontine.id} tontine={tontine} moi={profil.data?.id} />
        ))}
        {tontines.data?.length === 0 && (
          <Animated.View entering={arrivee(3)}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/tontines")}
              style={({ pressed }) => [styles.invitation, pressed && styles.appuye]}
            >
              <View style={styles.texteInvitation}>
                <Texte genre="fort">{t("accueil.aPlusieurs")}</Texte>
                <Texte>{t("accueil.aPlusieurs.texte")}</Texte>
              </View>
              <Personnage nom="troupe" largeur={Math.min(width - espaces.l * 2, 300)} />
            </Pressable>
          </Animated.View>
        )}
        {!!pieces.data?.length && (
          <Animated.View entering={arrivee(4)}>
            <Texte genre="fort" accessibilityRole="header">
              {t("accueil.pieces")}
            </Texte>
            {pieces.data.slice(0, DERNIERES).map((piece) => (
              <LignePiece key={piece.id} piece={piece} />
            ))}
          </Animated.View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: couleurs.ciel },
  page: { flexGrow: 1 },
  scene: { alignItems: "center" },
  panneau: { flexGrow: 1, backgroundColor: couleurs.coton, padding: espaces.l, gap: espaces.l },
  raccourcis: { flexDirection: "row", gap: espaces.m },
  invitation: { backgroundColor: couleurs.mais, borderRadius: 24, alignItems: "center", overflow: "hidden" },
  texteInvitation: { alignSelf: "stretch", padding: espaces.m, paddingBottom: espaces.s },
  appuye: { opacity: 0.8 },
});
