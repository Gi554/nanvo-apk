import { act, waitFor } from "@testing-library/react-native";
import { renderRouter } from "expo-router/testing-library";
import { Text } from "react-native";

import Racine from "@/app/_layout";
import GroupeEntree from "@/app/(entree)/_layout";
import Groupe, { unstable_settings } from "@/app/(membre)/_layout";
import Onglets, { unstable_settings as reglagesOnglets } from "@/app/(membre)/(onglets)/_layout";
import { useJetons } from "@/coeur/jetons";

jest.mock("@/coeur/config", () => ({ SERVEUR: "https://serveur.test" }));
jest.mock("expo-font", () => ({ useFonts: () => [true, null] }));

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
  "(membre)/documents": ecran("documents"),
  "(membre)/modifier-profil": ecran("modifier"),
  "(membre)/mot-de-passe": ecran("mot de passe"),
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
  useJetons.setState({ etat: "chargement", jetons: null, expiree: false });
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

it("ne montre aucun écran de membre sans session", async () => {
  const app = await ouvrir("/poser");
  expect(app.getPathname()).toBe("/");
});
