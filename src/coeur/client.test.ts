import { z } from "zod";

import { appeler } from "./client";
import { garderJetons, oublierJetons, restaurerJetons, useJetons } from "./jetons";

const mockCoffre = new Map<string, string>();
jest.mock("expo-secure-store", () => ({
  getItemAsync: async (cle: string) => mockCoffre.get(cle) ?? null,
  setItemAsync: async (cle: string, valeur: string) => void mockCoffre.set(cle, valeur),
  deleteItemAsync: async (cle: string) => void mockCoffre.delete(cle),
}));
jest.mock("./config", () => ({ SERVEUR: "https://serveur.test" }));

type Reponse = [statut: number, corps: unknown];
type Demande = { chemin: string; client: string | undefined; acces: string | undefined; cle: string | undefined; corps: Record<string, unknown> | undefined };

let demandes: Demande[];
function serveur(repondre: (d: Demande) => Reponse | Promise<Reponse>) {
  demandes = [];
  globalThis.fetch = (async (url: string, options: RequestInit) => {
    const entetes = options.headers as Record<string, string>;
    const demande: Demande = {
      chemin: url.replace("https://serveur.test", ""),
      acces: entetes.Authorization?.replace("Bearer ", ""),
      cle: entetes["Idempotency-Key"],
      client: entetes["X-Nanvo-Client"],
      corps: options.body ? JSON.parse(options.body as string) : undefined,
    };
    demandes.push(demande);
    const [status, corps] = await repondre(demande);
    return { status, ok: status < 400, text: async () => (typeof corps === "string" ? corps : JSON.stringify(corps)) };
  }) as unknown as typeof fetch;
}

const schema = z.object({ ok: z.literal(true) });
const vieux = { access: "acces-1", refresh: "refresh-1" };
const neufs = { access: "acces-2", refresh: "refresh-2" };
const renouvellements = () => demandes.filter((d) => d.chemin === "/auth/token/refresh/");

beforeEach(async () => {
  mockCoffre.clear();
  await garderJetons(vieux);
});

it("ne renouvelle qu'une fois quand plusieurs demandes échouent ensemble, et garde les deux nouveaux jetons", async () => {
  serveur(({ chemin, acces }) =>
    chemin === "/auth/token/refresh/" ? [200, neufs] : acces === "acces-2" ? [200, { ok: true }] : [401, {}],
  );
  await Promise.all([appeler("/a/", { schema }), appeler("/b/", { schema }), appeler("/c/", { schema })]);
  expect(renouvellements()).toHaveLength(1);
  expect(renouvellements()[0]?.corps).toEqual({ refresh: "refresh-1" });
  expect(JSON.parse(mockCoffre.get("nanvo.jetons") ?? "")).toEqual(neufs);
});

it("se présente comme l'application, pour garder la session 30 jours", async () => {
  serveur(() => [200, { ok: true }]);
  await appeler("/auth/login/", { schema, methode: "POST", connecte: false });
  expect(demandes[0]?.client).toBe("android");
});

it("garde la même clé d'envoi quand la demande repart après un renouvellement", async () => {
  serveur(({ chemin, acces }) =>
    chemin === "/auth/token/refresh/" ? [200, neufs] : acces === "acces-2" ? [200, { ok: true }] : [401, {}],
  );
  await appeler("/a/", { schema, methode: "POST", cle: "cle-1" });
  expect(demandes.map(({ chemin, cle }) => [chemin, cle])).toEqual([
    ["/a/", "cle-1"],
    ["/auth/token/refresh/", undefined],
    ["/a/", "cle-1"],
  ]);
});

it("reste connecté si le réseau coupe pendant le renouvellement, et réessaie avec le même jeton", async () => {
  let coupure = true;
  serveur(({ chemin, acces }) => {
    if (chemin !== "/auth/token/refresh/") return acces === "acces-2" ? [200, { ok: true }] : [401, {}];
    if (coupure) throw new TypeError("Network request failed");
    return [200, neufs];
  });
  await expect(appeler("/a/", { schema })).rejects.toMatchObject({ genre: "reseau" });
  expect(useJetons.getState()).toMatchObject({ etat: "connecte", jetons: vieux });
  coupure = false;
  await expect(appeler("/a/", { schema })).resolves.toEqual({ ok: true });
  expect(renouvellements().map((d) => d.corps)).toEqual([{ refresh: "refresh-1" }, { refresh: "refresh-1" }]);
});

it("ferme la session si le serveur refuse de la renouveler", async () => {
  serveur(() => [401, {}]);
  await expect(appeler("/a/", { schema })).rejects.toMatchObject({ genre: "session" });
  expect(useJetons.getState()).toMatchObject({ etat: "anonyme", expiree: true });
  expect(mockCoffre.size).toBe(0);
});

it.each([["sans réseau", () => Promise.reject(new TypeError("réseau"))], ["serveur en panne", () => [502, "<html>"] as Reponse]])(
  "garde la session si le renouvellement échoue : %s",
  async (_, echec) => {
    serveur(({ chemin }) => (chemin === "/auth/token/refresh/" ? echec() : [401, {}]));
    await expect(appeler("/a/", { schema })).rejects.toBeDefined();
    expect(useJetons.getState()).toMatchObject({ etat: "connecte", jetons: vieux });
  },
);

it("ne rouvre pas une session fermée pendant le renouvellement", async () => {
  serveur(async ({ chemin }) => {
    if (chemin !== "/auth/token/refresh/") return [401, {}];
    await oublierJetons();
    return [200, neufs];
  });
  await expect(appeler("/a/", { schema })).rejects.toMatchObject({ genre: "session" });
  expect(useJetons.getState().jetons).toBeNull();
  expect(mockCoffre.size).toBe(0);
});

it("ne renvoie jamais un envoi resté sans réponse", async () => {
  serveur(() => Promise.reject(new TypeError("réseau")));
  await expect(appeler("/payer/", { schema, methode: "POST", corps: {} })).rejects.toMatchObject({ genre: "reseau" });
  expect(demandes).toHaveLength(1);
});

it("refuse une réponse d'une forme inattendue", async () => {
  serveur(() => [200, { ok: "oui" }]);
  await expect(appeler("/a/", { schema })).rejects.toMatchObject({ genre: "inattendu" });
});

it("n'envoie pas le jeton du membre sur une demande publique", async () => {
  serveur(() => [200, { ok: true }]);
  await appeler("/auth/login/", { schema, methode: "POST", corps: {}, connecte: false });
  expect(demandes[0]?.acces).toBeUndefined();
});

it("retrouve la session à l'ouverture, et repart à zéro si elle est illisible", async () => {
  await restaurerJetons();
  expect(useJetons.getState()).toMatchObject({ etat: "connecte", jetons: vieux });
  mockCoffre.set("nanvo.jetons", "{abîmé");
  await restaurerJetons();
  expect(useJetons.getState()).toMatchObject({ etat: "anonyme", jetons: null });
  expect(mockCoffre.size).toBe(0);
});

it("laisse fetch écrire le type d'un formulaire avec photo", async () => {
  let recu: RequestInit | undefined;
  globalThis.fetch = (async (_: string, options: RequestInit) => {
    recu = options;
    return { status: 200, ok: true, text: async () => '{"ok":true}' };
  }) as unknown as typeof fetch;
  const corps = new FormData();
  await appeler("/photo/", { schema, methode: "POST", corps });
  expect(recu?.body).toBe(corps);
  expect(recu?.headers).not.toHaveProperty("Content-Type");
});

it("rend un fichier tel quel, même après un jeton renouvelé", async () => {
  const pdf = new Uint8Array([37, 80, 68, 70]);
  globalThis.fetch = (async (url: string, options: RequestInit) => {
    if (url.endsWith("/auth/token/refresh/")) {
      return { status: 200, ok: true, text: async () => JSON.stringify(neufs) };
    }
    const frais = (options.headers as Record<string, string>).Authorization === "Bearer acces-2";
    return { status: frais ? 200 : 401, ok: frais, text: async () => "", arrayBuffer: async () => pdf.buffer };
  }) as unknown as typeof fetch;
  expect(await appeler("/fichier/", { schema: z.instanceof(Uint8Array), brut: true })).toEqual(pdf);
});
