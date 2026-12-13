import { useEffect, useState } from "react";

import { ErreurApi, messageErreur } from "@/coeur/erreurs";
import { t } from "@/coeur/textes";

/** Code faux, ou bien expiré ou bloqué après trop d'essais : dans ce cas il en faut un nouveau. */
export function messageCode(erreur: unknown): string {
  const refus = erreur instanceof ErreurApi ? erreur.champs.code : undefined;
  if (!refus) return messageErreur(erreur);
  return t(/incorrect/i.test(refus) ? "code.faux" : "code.perime");
}

const ATTENTE = 60_000;

/** Secondes restantes, calculées sur l'horloge : justes même si l'appli est passée en arrière-plan. */
export function useCompteARebours() {
  const [fin, setFin] = useState(() => Date.now() + ATTENTE);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const reste = Math.max(0, Math.ceil((fin - maintenant) / 1000));
  useEffect(() => {
    if (reste === 0) return;
    const minuteur = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(minuteur);
  }, [reste]);
  const relancer = () => {
    setMaintenant(Date.now());
    setFin(Date.now() + ATTENTE);
  };
  return { reste, relancer };
}
