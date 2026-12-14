import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";

import Documents from "@/app/(membre)/documents";
import ModifierProfil from "@/app/(membre)/modifier-profil";

const mockDocuments = jest.fn();
const mockProfil = jest.fn();
const mockModifier = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => ({}),
}));
jest.mock("@/coeur/config", () => ({ SERVEUR: "https://serveur.test" }));
jest.mock("@/coeur/capture", () => ({ useSansCapture: () => undefined }));
jest.mock("@/fonctionnalites/identite/photo", () => ({
  AppareilRefuse: class extends Error {},
  effacerPhotos: () => undefined,
  reprendrePhoto: async () => null,
}));
jest.mock("@/fonctionnalites/identite/hooks", () => ({
  useDocuments: () => mockDocuments(),
  useEnvoyerDocument: () => ({ error: null }),
}));
jest.mock("@/fonctionnalites/session/hooks", () => ({
  useProfil: () => mockProfil(),
  useModifierProfil: () => ({ mutate: mockModifier }),
  changements: (avant: Record<string, unknown>, apres: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(apres).filter(([cle, valeur]) => avant[cle] !== valeur)),
}));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const profil = {
  full_name: "Afi Dossa", date_naissance: "1990-05-02", profession: "", email: null, reseau_mobile_money: "mtn",
};
const preparer = (etat: string, change = {}) => {
  mockDocuments.mockReturnValue({ data: { etat, documents: [] } });
  mockProfil.mockReturnValue({ data: { ...profil, ...change } });
};

test.each([{ full_name: " " }, { date_naissance: null }])("demande %j avant la photo", async (change) => {
  preparer("absente", change);
  await render(<Documents />);
  expect(screen.queryByText("Prendre la photo")).toBeNull();
  await fireEvent.press(screen.getByText("Compléter mes infos"));
  expect(router.push).toHaveBeenCalledWith("/modifier-profil");
});

test("propose la photo quand le profil est complet", async () => {
  preparer("absente");
  await render(<Documents />);
  expect(screen.getByText("Prendre la photo")).toBeTruthy();
});

test("une fois la pièce validée, le nom et la naissance se lisent sans se modifier", async () => {
  preparer("validee");
  await render(<ModifierProfil />);
  expect(screen.queryByLabelText("Votre date de naissance")).toBeNull();
  expect(screen.getByText("02/05/1990")).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText("Votre activité"), "Couturière");
  await fireEvent.press(screen.getByText("Enregistrer"));
  expect(mockModifier.mock.lastCall?.[0]).toEqual({ profession: "Couturière" });
});
