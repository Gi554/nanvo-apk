import { act, fireEvent, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import { Text } from "react-native";

import Racine from "@/app/_layout";
import GroupeEntree from "@/app/(entree)/_layout";
import Bienvenue from "@/app/(entree)/index";
import Groupe, { unstable_settings } from "@/app/(membre)/_layout";
import Onglets, { unstable_settings as reglagesOnglets } from "@/app/(membre)/(onglets)/_layout";
import { demanderEmpreinte } from "@/coeur/empreinte";
import { useJetons } from "@/coeur/jetons";
import { useVerrou } from "@/coeur/verrou";
import { useOuverture } from "@/ui/Ouverture";

jest.mock("@/coeur/config", () => ({ SERVEUR: "https://serveur.test" }));
jest.mock("@/coeur/empreinte", () => ({ demanderEmpreinte: jest.fn() }));
jest.mock("@/coeur/rappel", () => ({ annulerRappel: jest.fn() }));
jest.mock("expo-font", () => ({ useFonts: () => [true, null] }));

jest.mock("react-native-reanimated", () => ({
  ...jest.requireActual("react-native-reanimated"),
  __esModule: true,
  useReducedMotion: () => false,
}));

const mockCoffre = new Map<string, string>();
jest.mock("expo-secure-store", () => ({
  getItemAsync: async (cle: string) => mockCoffre.get(cle) ?? null,
  setItemAsync: async (cle: string, valeur: string) => void mockCoffre.set(cle, valeur),
  deleteItemAsync: async (cle: string) => void mockCoffre.delete(cle),
}));

function ecran(nom: string) {
  return function Ecran() {
    return <Text>{nom}</Text>;
  };
}
const routes = {
  _layout: Racine,
  "(entree)/_layout": GroupeEntree,
  "(entree)/index": ecran("bienvenue"),
  "(entree)/connexion": ecran("connexion"),
  "(membre)/_layout": { default: Groupe, unstable_settings },
  "(membre)/(onglets)/_layout": { default: Onglets, unstable_settings: reglagesOnglets },
  "(membre)/(onglets)/accueil": ecran("accueil"),
  "(membre)/(onglets)/profil": ecran("profil"),
  "(membre)/(onglets)/tontines": ecran("tontines"),
  "(membre)/nouvel-objectif": ecran("nouvel objectif"),
  "(membre)/objectif/[id]": ecran("objectif"),
  "(membre)/objectif/modifier/[id]": ecran("modifier objectif"),
  "(membre)/nouvelle-tontine": ecran("nouvelle tontine"),
  "(membre)/rejoindre": ecran("rejoindre"),
  "(membre)/tontine/[id]": ecran("tontine"),
  "(membre)/tontine/ordre/[id]": ecran("ordre"),
  "(membre)/tontine/payer/[id]": ecran("payer"),
  "(membre)/piece/[id]": ecran("piece"),
  "(membre)/historique": ecran("historique"),
  "(membre)/retirer": ecran("retirer"),
  "(membre)/retraits": ecran("retraits"),
  "(membre)/retraite": ecran("retraite"),
  "(membre)/attestations": ecran("attestations"),
  "(membre)/carnet": ecran("carnet"),
  "(membre)/rappel": ecran("rappel"),
  "(membre)/aide": ecran("aide"),
  "(membre)/documents": ecran("documents"),
  "(membre)/modifier-profil": ecran("modifier"),
  "(membre)/mot-de-passe": ecran("mot de passe"),
  "(membre)/supprimer-compte": ecran("supprimer"),
  "(membre)/changer-numero": ecran("numéro"),
  "(membre)/code-retrait": ecran("code de retrait"),
  "(membre)/paiement/[id]": ecran("paiement"),
  "(membre)/poser": ecran("poser"),
};
const jetons = { access: "a", refresh: "r" };

async function ouvrir(initialUrl: string) {
  const app = await renderRouter(routes, { initialUrl });
  await act(async () => undefined);
  return app;
}

beforeEach(() => {
  mockCoffre.clear();
  jest.mocked(demanderEmpreinte).mockResolvedValue("oui");
  useVerrou.setState({ etat: "verrouille" });
  useOuverture.setState({ levee: true });
  jest.mocked(demanderEmpreinte).mockClear();
  useJetons.setState({ etat: "chargement", jetons: null, expiree: false });
});

it("affiche les deux choix de bienvenue au démarrage sans session", async () => {
  const app = await renderRouter({ ...routes, "(entree)/index": Bienvenue }, { initialUrl: "/" });
  await waitFor(() => expect(useJetons.getState().etat).toBe("anonyme"));
  expect(app.getByRole("button", { name: "Créer mon compte" })).toBeTruthy();
  expect(app.getByRole("button", { name: "J’ai déjà un compte" })).toBeTruthy();
  expect(app.queryByText("accueil")).toBeNull();
  expect(demanderEmpreinte).not.toHaveBeenCalled();
});

it("ouvre l'accueil quand une session est déjà là", async () => {
  mockCoffre.set("nanvo.jetons", JSON.stringify(jetons));
  const app = await ouvrir("/");
  await waitFor(() => expect(app.getPathname()).toBe("/accueil"));
});

it("ouvre l'accueil après la connexion", async () => {
  const app = await ouvrir("/connexion");
  expect(app.getPathname()).toBe("/connexion");
  await act(async () => useJetons.setState({ etat: "connecte", jetons }));
  await waitFor(() => expect(app.getPathname()).toBe("/accueil"));
});

it("garde le menu sur les autres écrans, et il ramène aux onglets", async () => {
  mockCoffre.set("nanvo.jetons", JSON.stringify(jetons));
  const app = await ouvrir("/");
  await waitFor(() => expect(app.getPathname()).toBe("/accueil"));
  await act(async () => router.push("/retirer"));
  await act(async () => router.push("/retraits"));
  expect(app.getPathname()).toBe("/retraits");
  await fireEvent.press(app.getByRole("tab", { name: "Tontines" }));
  await waitFor(() => expect(app.getPathname()).toBe("/tontines"));
  // Les écrans du dessus sont bien fermés, pas seulement cachés.
  expect(app.queryByText("retraits")).toBeNull();
  await act(async () => router.push("/tontine/5"));
  expect(app.getByRole("tab", { name: "Tontines" }).props.accessibilityState).toMatchObject({ selected: true });
  await fireEvent.press(app.getByRole("tab", { name: "Tontines" }));
  await waitFor(() => expect(app.getPathname()).toBe("/tontines"));
});

it("ne montre aucun écran de membre sans session", async () => {
  const app = await ouvrir("/poser");
  expect(app.getPathname()).toBe("/");
});

it("cache les écrans d'une session retrouvée tant que l'empreinte manque", async () => {
  mockCoffre.set("nanvo.jetons", JSON.stringify(jetons));
  jest.mocked(demanderEmpreinte).mockResolvedValue("non");
  const app = await ouvrir("/");
  await waitFor(() => expect(app.getByRole("button", { name: "Ouvrir Nanvo" })).toBeTruthy());
  jest.mocked(demanderEmpreinte).mockResolvedValue("oui");
  await fireEvent.press(app.getByRole("button", { name: "Ouvrir Nanvo" }));
  await waitFor(() => expect(app.queryByRole("button", { name: "Ouvrir Nanvo" })).toBeNull());
  expect(app.getPathname()).toBe("/accueil");
});

it("attend la fin de l'ouverture pour demander l'empreinte, et un toucher la passe", async () => {
  useOuverture.setState({ levee: false });
  mockCoffre.set("nanvo.jetons", JSON.stringify(jetons));
  const app = await ouvrir("/");
  expect(demanderEmpreinte).not.toHaveBeenCalled();
  await fireEvent.press(app.getByLabelText("Passer l’ouverture"));
  await waitFor(() => expect(demanderEmpreinte).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(app.getPathname()).toBe("/accueil"));
});
