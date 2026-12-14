import { render } from "@testing-library/react-native";

import Paiement from "@/app/(membre)/paiement/[id]";

const mockSuivi = jest.fn();
jest.mock("expo-router", () => ({ useLocalSearchParams: () => ({ id: "9" }), router: {}, Redirect: () => null }));
jest.mock("@/fonctionnalites/cotisation/hooks", () => ({ useSuivi: () => mockSuivi() }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const afficher = async (etat: string | null) => {
  const data = etat ? { etat, montant: 500, tontine: null, objectif: null, raison: null } : undefined;
  mockSuivi.mockReturnValue({ data, error: null, long: false });
  const ecran = await render(<Paiement />);
  return { ecran, images: ecran.container.queryAll((x) => x.type === "Image").length };
};

test("Afi ne fête la pièce que lorsque le serveur a confirmé", async () => {
  const { ecran, images } = await afficher("reussi");
  expect(images).toBe(3); // ses deux poses et la pièce
  expect(ecran.getByText("Votre pièce est posée")).toBeTruthy();
});

test.each([
  [null, 4], // Dossou, ses deux regards et son téléphone
  ["attente", 4],
  ["echoue", 1],
])("pas de fête quand l'état est %s", async (etat, attendues) => {
  const { ecran, images } = await afficher(etat);
  expect(images).toBe(attendues);
  expect(ecran.queryByText("Votre pièce est posée")).toBeNull();
});
