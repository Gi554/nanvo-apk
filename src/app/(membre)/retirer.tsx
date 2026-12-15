import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { ecrireDate } from "@/coeur/date";
import { messageErreur } from "@/coeur/erreurs";
import { ecrireMontant, lireMontant } from "@/coeur/montant";
import { ecrireTelephone } from "@/coeur/telephone";
import { t } from "@/coeur/textes";
import { LONGUEUR, refusDuCode } from "@/fonctionnalites/codeRetrait/api";
import { useEtatCode } from "@/fonctionnalites/codeRetrait/hooks";
import { PieceRequise } from "@/fonctionnalites/identite/PieceRequise";
import { RetraitIncertain } from "@/fonctionnalites/retrait/api";
import {
  EmpreinteRefusee,
  useCalculer,
  useConditions,
  useDemanderRetrait,
  useRetraits,
} from "@/fonctionnalites/retrait/hooks";
import { useObjectifs } from "@/fonctionnalites/objectif/hooks";
import { useProfil } from "@/fonctionnalites/session/hooks";
import { Bouton } from "@/ui/Bouton";
import { Champ } from "@/ui/Champ";
import { EcranFormulaire } from "@/ui/EcranFormulaire";
import { GrandMontant } from "@/ui/GrandMontant";
import { Ligne } from "@/ui/Ligne";
import { LigneMenu } from "@/ui/LigneMenu";
import { Message } from "@/ui/Message";
import { Panne } from "@/ui/Panne";
import { Texte } from "@/ui/Texte";
import { couleurs } from "@/ui/theme";

function messageRetrait(erreur: Error): string {
  if (erreur instanceof RetraitIncertain) return t("retirer.incertain");
  if (erreur instanceof EmpreinteRefusee) return t("retirer.sansEmpreinte");
  return messageErreur(erreur);
}

export default function Retirer() {
  const parametres = useLocalSearchParams<{ objectif?: string }>();
  const objectif = Number(parametres.objectif) || null;
  const { data: objectifs } = useObjectifs();
  const nom = objectifs?.find((x) => x.id === objectif)?.nom;
  const profil = useProfil();
  const conditions = useConditions(objectif);
  const retraits = useRetraits();
  const calcul = useCalculer();
  const { demander, enCours, erreur } = useDemanderRetrait();
  const etatCode = useEtatCode();
  const [chiffres, setChiffres] = useState("");
  const [code, setCode] = useState("");
  const [essaye, setEssaye] = useState(false);

  if (!profil.data || !conditions.data || etatCode.data === undefined) {
    const panne = profil.error ?? conditions.error ?? etatCode.error;
    return (
      <EcranFormulaire titre={t("retirer.titre")} personnage="mama-adjo-sourire">
        {panne ? (
          <Panne
            erreur={panne}
            onReessayer={() => {
              void profil.refetch();
              void conditions.refetch();
              void etatCode.refetch();
            }}
            enCours={profil.isFetching || conditions.isFetching || etatCode.isFetching}
          />
        ) : (
          <ActivityIndicator accessibilityLabel={t("accueil.chargement")} color={couleurs.bissap} size="large" />
        )}
      </EcranFormulaire>
    );
  }

  const { minimum, solde, taux, ageRetraite, manque, attente } = conditions.data;
  const { phone, reseau_mobile_money: reseau, date_naissance: naissance } = profil.data;

  if (calcul.data) {
    const { montant, retenue, recu } = calcul.data;
    // Null : le serveur ne demande pas encore de code.
    const avecCode = etatCode.data !== null;
    // Montré sous le champ du code, là où le membre regarde.
    const codeRefuse = refusDuCode(erreur);
    const aChoisir = etatCode.data !== null && (!etatCode.data.defini || etatCode.data.bloque);
    return (
      <EcranFormulaire titre={t("poser.verifier")} personnage="rachidatou-neutre" onRetour={() => calcul.reset()}>
        {erreur && !enCours && !codeRefuse && <Message genre="erreur" texte={messageRetrait(erreur)} />}
        {enCours && <Message genre="info" texte={t("retirer.envoi")} />}
        <View>
          <Texte>{t("retirer.recevez")}</Texte>
          <GrandMontant montant={recu} couleur="nuit" />
        </View>
        <View>
          {nom && <Ligne nom={t("objectif.titre")} valeur={nom} />}
          <Ligne nom={t("retirer.sort")} valeur={ecrireMontant(montant)} />
          {retenue > 0 && (
            <Ligne nom={`${t("retirer.retenue")} (${calcul.data.taux} %)`} valeur={ecrireMontant(retenue)} />
          )}
          <Ligne nom={t("poser.numero")} valeur={ecrireTelephone(phone)} />
          {reseau && <Ligne nom={t("poser.reseau")} valeur={t(`reseau.${reseau}`)} />}
        </View>
        {retenue > 0 && (
          <Message
            genre="erreur"
            texte={`${t("retirer.perdu.debut")} ${ecrireMontant(retenue)}. ${t("retirer.perdu.fin")}`}
          />
        )}
        <Texte>{t("retirer.explication")}</Texte>
        {aChoisir ? (
          <>
            <Message genre="info" texte={t(etatCode.data?.bloque ? "retirer.code.bloque" : "retirer.code.absent")} />
            <Bouton titre={t("retirer.code.choisir")} onPress={() => router.push("/code-retrait")} />
          </>
        ) : (
          <>
            {avecCode && (
              <Champ
                grand
                secret
                titre={t("retirer.code")}
                value={code}
                erreur={erreur && codeRefuse && !code && !enCours ? messageErreur(erreur) : null}
                onChangeText={(texte) => setCode(texte.replace(/\D/g, "").slice(0, LONGUEUR))}
                keyboardType="number-pad"
                autoComplete="off"
                importantForAutofill="no"
              />
            )}
            <Bouton
              titre={t("retirer.bouton")}
              enCours={enCours}
              inactif={avecCode && code.length !== LONGUEUR}
              onPress={() =>
                demander(
                  { montant, objectif, code: avecCode ? code : null },
                  {
                    onSuccess: () => router.replace("/retraits"),
                    onError: (refus) => {
                      if (refusDuCode(refus)) setCode("");
                    },
                  },
                )
              }
            />
            {avecCode && (
              <Bouton
                genre="lien"
                titre={t("retirer.code.oublie")}
                onPress={() => router.push("/code-retrait")}
                inactif={enCours}
              />
            )}
          </>
        )}
      </EcranFormulaire>
    );
  }

  const demande = Number(chiffres);
  const faute =
    demande < minimum
      ? `${t("retirer.minimum")} ${ecrireMontant(minimum)}.`
      : demande > solde
        ? `${t("retirer.maximum")} ${ecrireMontant(solde)}.`
        : null;
  const encours = retraits.data?.some(({ etat }) => etat === "demande" || etat === "envoi" || etat === "bloque");
  const suffisant = solde >= minimum;
  const possible = suffisant && !manque && !attente;

  return (
    <EcranFormulaire titre={t("retirer.titre")} personnage="mama-adjo-sourire">
      {encours && <Message genre="info" texte={t("retirer.dejaEnCours")} />}
      {!!retraits.data?.length && (
        <View>
          <LigneMenu nom={t("retraits.titre")} onPress={() => router.push("/retraits")} />
        </View>
      )}
      <View>
        {nom && <Texte genre="fort">{nom}</Texte>}
        <Texte>{t(manque || attente ? "retirer.epargne" : "retirer.disponible")}</Texte>
        <GrandMontant montant={solde} couleur="nuit" />
      </View>
      {objectif === null && objectifs?.some((x) => x.solde > 0) && (
        <Message genre="info" texte={t("retirer.horsObjectifs")} />
      )}
      {suffisant && manque && <PieceRequise manque={manque} pour="sortir" />}
      {suffisant && !manque && attente && (
        <>
          <Message
            genre="info"
            texte={`${t("retirer.attente")} ${ecrireDate(attente)} ${t("retirer.a")} ${attente.slice(11, 13)}\u00a0h\u00a0${attente.slice(14, 16)}. ${t("retirer.attente.pasVous")}`}
          />
          <Bouton genre="lien" titre={t("retirer.attente.aide")} onPress={() => router.push("/aide")} />
        </>
      )}
      {!suffisant && <Message genre="info" texte={`${t("retirer.minimum")} ${ecrireMontant(minimum)}.`} />}
      {possible && !reseau && (
        <>
          <Message genre="erreur" texte={t("retirer.sansReseau")} />
          <Bouton titre={t("retirer.choisirReseau")} onPress={() => router.push("/modifier-profil")} />
        </>
      )}
      {possible && reseau && (
        <>
          <Champ
            titre={t("retirer.combien")}
            value={chiffres}
            onChangeText={(texte) => setChiffres(texte.replace(/\D/g, "").slice(0, 9))}
            keyboardType="number-pad"
            erreur={essaye ? faute : null}
          />
          {taux > 0 && (
            <Texte>
              {`${t("retirer.avant")} ${ageRetraite} ${t(naissance ? "retirer.ans" : "retirer.ansOuSans")}, Nanvo ${t("retirer.garde")} ${taux} % ${t("retirer.duMontant")}`}
            </Texte>
          )}
          {taux > 0 && !naissance && (
            <LigneMenu nom={t("retirer.naissance")} onPress={() => router.push("/modifier-profil")} />
          )}
          {calcul.isError && <Message genre="erreur" texte={messageErreur(calcul.error)} />}
          <Bouton
            titre={t("poser.continuer")}
            enCours={calcul.isPending}
            onPress={() => {
              setEssaye(true);
              if (!faute && !calcul.isPending) calcul.mutate({ montant: lireMontant(chiffres), objectif });
            }}
          />
        </>
      )}
    </EcranFormulaire>
  );
}
