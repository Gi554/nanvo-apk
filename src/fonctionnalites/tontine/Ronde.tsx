import { router } from "expo-router";
import { ActivityIndicator, StyleSheet, useWindowDimensions, View } from "react-native";

import { ecrirePeriode } from "@/coeur/date";
import { ecrireMontant } from "@/coeur/montant";
import { t } from "@/coeur/textes";
import { usePaiementEnAttente } from "@/fonctionnalites/cotisation/hooks";
import { useDocuments } from "@/fonctionnalites/identite/hooks";
import { PieceRequise } from "@/fonctionnalites/identite/PieceRequise";
import { Bouton } from "@/ui/Bouton";
import { Message } from "@/ui/Message";
import { Panne } from "@/ui/Panne";
import { Texte } from "@/ui/Texte";
import { couleurs, espaces, type Couleur } from "@/ui/theme";

import { tourAPayer, type Tontine, type Tour } from "./api";
import { useTours } from "./hooks";
import { nomMembre } from "./ListeMembres";
import { PanierCagnotte } from "./PanierCagnotte";

const FOND: Record<Tour["etat"], Couleur> = { collecte: "ciel", versement: "ciel", verse: "mais", echec: "dragee" };

const ecrirePaye = (tour: Tour) => `${tour.payees} ${t("ronde.sur")} ${tour.attendues} ${t("ronde.ontPaye")}`;

/** Ce que je dois faire maintenant : payer, suivre un paiement, ou rien. */
function MaPart({ tontine, tours }: { tontine: Tontine; tours: Tour[] }) {
  const tour = tourAPayer(tours);
  const suivi = usePaiementEnAttente(tontine.id, tour?.maPart === "attente").data;
  if (!tour) return tours.some((x) => x.enCours) && <Message genre="info" texte={t("ronde.payee")} />;

  if (tour.maPart === "attente") {
    return (
      <>
        <Message genre="info" texte={t("ronde.enAttente")} />
        {suivi && (
          <Bouton
            titre={t("ronde.suivre")}
            onPress={() => router.push({ pathname: "/paiement/[id]", params: { id: suivi } })}
          />
        )}
      </>
    );
  }
  return (
    <>
      {!tour.enCours && <Message genre="erreur" texte={t("ronde.retard")} />}
      <Bouton
        titre={t("ronde.payer")}
        onPress={() => router.push({ pathname: "/tontine/payer/[id]", params: { id: tontine.id } })}
      />
    </>
  );
}

/** Ma cagnotte est complète, mais elle attend que ma pièce d'identité soit validée. */
function CagnotteRetenue() {
  const etat = useDocuments().data?.etat;
  return etat && etat !== "validee" && <PieceRequise manque={etat} pour="sortir" />;
}

export function Ronde({ tontine, moi }: { tontine: Tontine; moi: number | undefined }) {
  const { data: tours, error, isFetching, refetch } = useTours(tontine.id);
  const courant = tours?.find((tour) => tour.enCours);
  const largeur = Math.min(useWindowDimensions().width - espaces.l * 2, 420);
  // Le panier n'annonce pas l'argent : il se montre tant que la cagnotte n'est pas versée.
  const panier = courant?.recoit.id === moi && (courant?.etat === "collecte" || courant?.etat === "versement");

  return (
    <>
      {error && (
        <Panne
          erreur={error}
          ancien={!!tours && t("tontines.ancien")}
          onReessayer={() => void refetch()}
          enCours={isFetching}
        />
      )}
      {!tours && !error && (
        <ActivityIndicator accessibilityLabel={t("ronde.chargement")} color={couleurs.bissap} size="large" />
      )}
      {courant && (
        <View accessible style={[styles.carte, panier && { width: largeur }]}>
          {panier && <PanierCagnotte largeur={largeur} payees={courant.payees} attendues={courant.attendues} />}
          <View style={styles.courant}>
            <Texte>
              {t("ronde.tour")} {courant.numero} {t("ronde.sur")} {tours?.length} ·{" "}
              {ecrirePeriode(courant.debut, tontine.frequence)}
            </Texte>
            <Texte genre="sousTitre" style={styles.recoit}>
              {courant.recoit.id === moi ? t("ronde.jeRecois") : `${nomMembre(courant.recoit)} ${t("ronde.recoit")}`}
            </Texte>
            <Texte genre="fort">{ecrirePaye(courant)}</Texte>
          </View>
        </View>
      )}
      {tours?.some((tour) => tour.prete && tour.recoit.id === moi) && <CagnotteRetenue />}
      {tours && tontine.etat === "enCours" && <MaPart tontine={tontine} tours={tours} />}
      {tours && (
        <View>
          <Texte genre="fort" accessibilityRole="header">
            {t("ronde.titre")}
          </Texte>
          {tours.map((tour) => (
            <View key={tour.id} accessible style={styles.ligne}>
              <View style={[styles.rond, { backgroundColor: couleurs[FOND[tour.etat]] }]}>
                <Texte genre="fort">{tour.numero}</Texte>
              </View>
              <View style={styles.milieu}>
                <Texte genre="fort">
                  {nomMembre(tour.recoit)}
                  {tour.recoit.id === moi && ` (${t("tontine.vous")})`}
                </Texte>
                <Texte style={styles.petit}>
                  {ecrirePeriode(tour.debut, tontine.frequence)}
                  {tour.etat === "collecte"
                    ? tour.payees > 0 && ` · ${ecrirePaye(tour)}`
                    : ` · ${t(`ronde.etat.${tour.etat}`)}`}
                </Texte>
                {tour.etat === "verse" && tour.recu !== null && (
                  <Texte style={styles.petit}>{ecrireMontant(tour.recu)}</Texte>
                )}
              </View>
            </View>
          ))}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  carte: { backgroundColor: couleurs.ciel, borderRadius: 16, overflow: "hidden" },
  courant: { padding: espaces.m, gap: espaces.xs },
  recoit: { fontSize: 22, lineHeight: 28 },
  ligne: { flexDirection: "row", alignItems: "center", gap: espaces.m, paddingVertical: espaces.s, minHeight: 64 },
  rond: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: couleurs.nuit,
    alignItems: "center",
    justifyContent: "center",
  },
  milieu: { flex: 1, minWidth: 0 },
  petit: { fontSize: 16, lineHeight: 22 },
});
