import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";

import { AvecPiece, PieceRequise } from "@/fonctionnalites/identite/PieceRequise";
import { Texte } from "@/ui/Texte";

const mockDocuments = jest.fn();
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@/fonctionnalites/identite/hooks", () => ({ useDocuments: () => mockDocuments() }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const ouvrir = async (pour: "tontine" | "cotiser", etat: string | null, isPending = false) => {
  mockDocuments.mockReturnValue({ data: etat ? { etat, documents: [] } : undefined, isPending });
  await render(
    <AvecPiece titre="Poser ma pièce" pour={pour}>
      <Texte>le formulaire</Texte>
    </AvecPiece>,
  );
  return screen.queryByText("le formulaire") !== null;
};

test.each([
  ["tontine", "absente", false],
  ["tontine", "rejetee", false],
  ["tontine", "attente", true],
  ["tontine", "validee", true],
  ["cotiser", "absente", false],
  ["cotiser", "rejetee", false],
  ["cotiser", "attente", false],
  ["cotiser", "validee", true],
] as const)("%s, pièce %s : passe = %s", async (pour, etat, passe) => {
  expect(await ouvrir(pour, etat)).toBe(passe);
});

test("attend de savoir, mais une panne ne bloque pas le membre", async () => {
  expect(await ouvrir("cotiser", null, true)).toBe(false);
  expect(await ouvrir("cotiser", null)).toBe(true);
});

test("mène à l'envoi de la photo", async () => {
  await ouvrir("cotiser", "absente");
  await fireEvent.press(screen.getByText("Envoyer ma pièce d’identité"));
  expect(router.push).toHaveBeenCalledWith({ pathname: "/documents", params: { suite: "1" } });
});

test("n'a rien à faire pendant la vérification", async () => {
  await render(<PieceRequise manque="attente" pour="sortir" />);
  expect(screen.queryByRole("button")).toBeNull();
});
