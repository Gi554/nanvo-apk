import type { z } from "zod";

import { SERVEUR } from "./config";
import { ErreurApi, erreurDepuisReponse } from "./erreurs";
import { garderJetons, oublierJetons, schemaJetons, useJetons, type Jetons } from "./jetons";

const DELAI = 20_000;

type Options<S extends z.ZodType> = {
  schema: S;
  methode?: "GET" | "POST" | "PATCH" | "DELETE";
  /** Un FormData part tel quel, pour les photos. Une fonction est relue à chaque envoi : utile si le corps contient un jeton renouvelé entre-temps. */
  corps?: object | (() => object);
  /** Envoie le jeton du membre. Faux pour l'inscription et la connexion. */
  connecte?: boolean;
  /** Durée d'attente de la réponse, en millisecondes. */
  delai?: number;
  /** Rend le contenu du fichier tel quel, pour un PDF. */
  brut?: boolean;
  /** Voir `cleEnvoi.ts` : le même envoi reçu deux fois par le serveur n'est traité qu'une fois. */
  cle?: string;
};

async function envoyer(
  chemin: string,
  methode: string,
  corps?: object,
  acces?: string,
  delai = DELAI,
  brut = false,
  cle?: string,
): Promise<{ statut: number; ok: boolean; contenu: unknown }> {
  const arret = new AbortController();
  const minuteur = setTimeout(() => arret.abort(), delai);
  try {
    const reponse = await fetch(`${SERVEUR}${chemin}`, {
      method: methode,
      headers: {
        Accept: brut ? "*/*" : "application/json",
        // Le serveur garde la session 30 jours, au lieu de 8 heures pour le site.
        "X-Nanvo-Client": "android",
        // Pour une photo, fetch écrit lui-même le type et la limite entre les parties.
        ...(corps && !(corps instanceof FormData) && { "Content-Type": "application/json" }),
        ...(acces && { Authorization: `Bearer ${acces}` }),
        ...(cle && { "Idempotency-Key": cle }),
      },
      body: corps instanceof FormData ? corps : corps && JSON.stringify(corps),
      signal: arret.signal,
    });
    if (brut && reponse.ok) {
      return { statut: reponse.status, ok: true, contenu: new Uint8Array(await reponse.arrayBuffer()) };
    }
    const texte = await reponse.text();
    let contenu: unknown = null;
    try {
      contenu = texte ? JSON.parse(texte) : null;
    } catch {
      // Page d'erreur en HTML : le statut suffit, le schéma refusera le reste.
    }
    return { statut: reponse.status, ok: reponse.ok, contenu };
  } catch {
    throw new ErreurApi("reseau");
  } finally {
    clearTimeout(minuteur);
  }
}

let renouvellement: Promise<Jetons> | null = null;

// Le serveur annule un jeton de renouvellement dès qu'il a servi. Deux demandes
// en même temps déconnecteraient le membre : il n'y en a donc jamais qu'une.
function renouveler(): Promise<Jetons> {
  renouvellement ??= (async () => {
    const anciens = useJetons.getState().jetons;
    if (!anciens) throw new ErreurApi("session");
    const { statut, ok, contenu } = await envoyer("/auth/token/refresh/", "POST", { refresh: anciens.refresh });
    // Le membre s'est déconnecté pendant l'attente : on ne rouvre pas sa session.
    if (useJetons.getState().jetons?.refresh !== anciens.refresh) throw new ErreurApi("session");
    if (statut === 401) {
      await oublierJetons({ expiree: true });
      throw new ErreurApi("session", 401);
    }
    if (!ok) throw erreurDepuisReponse(statut, contenu);
    const nouveaux = schemaJetons.safeParse(contenu);
    if (!nouveaux.success) throw new ErreurApi("inattendu", statut);
    await garderJetons(nouveaux.data);
    return nouveaux.data;
  })().finally(() => {
    renouvellement = null;
  });
  return renouvellement;
}

/**
 * Seul point de passage vers le serveur. Ne relance jamais une demande sans
 * réponse : seule une demande refusée en 401, donc non exécutée, est renvoyée.
 */
export async function appeler<S extends z.ZodType>(
  chemin: string,
  { schema, methode = "GET", corps, connecte = true, delai, brut, cle }: Options<S>,
): Promise<z.infer<S>> {
  const lireCorps = () => (typeof corps === "function" ? corps() : corps);
  const jetons = connecte ? useJetons.getState().jetons : null;
  if (connecte && !jetons) throw new ErreurApi("session");

  let reponse = await envoyer(chemin, methode, lireCorps(), jetons?.access, delai, brut, cle);
  if (reponse.statut === 401 && jetons) {
    // Une autre demande a pu renouveler le jeton pendant celle-ci.
    const actuels = useJetons.getState().jetons;
    const frais = actuels && actuels.access !== jetons.access ? actuels : await renouveler();
    reponse = await envoyer(chemin, methode, lireCorps(), frais.access, delai, brut, cle);
    if (reponse.statut === 401) {
      await oublierJetons({ expiree: true });
      throw new ErreurApi("session", 401);
    }
  }
  if (!reponse.ok) throw erreurDepuisReponse(reponse.statut, reponse.contenu);

  const lu = schema.safeParse(reponse.contenu);
  if (!lu.success) throw new ErreurApi("inattendu", reponse.statut);
  return lu.data;
}
