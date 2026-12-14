import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";

import { AvecPieceEnvoyee, PieceRequise } from "@/fonctionnalites/identite/PieceRequise";
import { Texte } from "@/ui/Texte";

const mockDocuments = jest.fn();
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@/fonctionnalites/identite/hooks", () => ({ useDocuments: () => mockDocuments() }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const ouvrir = async (etat: string | null, isPending = false) => {
  mockDocuments.mockReturnValue({ data: etat ? { etat, documents: [] } : undefined, isPending });
  await render(
    <AvecPieceEnvoyee titre="Poser ma pièce">
      <Texte>le formulaire</Texte>
    </AvecPieceEnvoyee>,
  );
  return screen.queryByText("le formulaire") !== null;
};

test.each([
  ["absente", false],
  ["rejetee", false],
  ["attente", true],
  ["validee", true],
])("pièce %s : peut payer = %s", async (etat, passe) => {
  expect(await ouvrir(etat)).toBe(passe);
});

test("attend de savoir, mais une panne ne bloque pas le membre", async () => {
  expect(await ouvrir(null, true)).toBe(false);
  expect(await ouvrir(null)).toBe(true);
});

test("mène à l'envoi de la photo", async () => {
  await ouvrir("absente");
  await fireEvent.press(screen.getByText("Envoyer ma pièce d’identité"));
  expect(router.push).toHaveBeenCalledWith({ pathname: "/documents", params: { suite: "1" } });
});

test("n'a rien à faire pendant la vérification", async () => {
  await render(<PieceRequise manque="attente" pour="sortir" />);
  expect(screen.queryByRole("button")).toBeNull();
});
