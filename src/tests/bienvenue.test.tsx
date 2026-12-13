import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";

import Bienvenue from "@/app/(entree)/index";
import { useOuverture } from "@/ui/Ouverture";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe("écran de bienvenue", () => {
  it.each([
    ["Créer mon compte", "/inscription"],
    ["J’ai déjà un compte", "/connexion"],
  ])("« %s » ouvre %s", async (bouton, chemin) => {
    useOuverture.setState({ levee: true });
    await render(<Bienvenue />);
    await fireEvent.press(screen.getByRole("button", { name: bouton }));
    expect(router.push).toHaveBeenLastCalledWith(chemin);
  });
});
