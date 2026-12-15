import { fireEvent, render, screen } from "@testing-library/react-native";
import { Share } from "react-native";

import MonCarnet from "@/app/(membre)/carnet";
import { ongletDe } from "@/ui/Menu";

const mockCarnet = jest.fn();
const mockPartager = jest.fn();
const mockArreter = jest.fn();
let mockCree: unknown = undefined;
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true } }));
jest.mock("@/coeur/config", () => ({ SERVEUR: "https://serveur.test" }));
jest.mock("@/fonctionnalites/carnet/hooks", () => ({
  useCarnet: () => mockCarnet(),
  usePartagerCarnet: () => ({ mutate: mockPartager, reset: jest.fn(), data: mockCree, isPending: false, isError: false }),
  useArreterPartage: () => ({ mutate: mockArreter, isPending: false, isError: false }),
}));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const carnet = {
  tontines: 1, aLheure: 9, enRetard: 2, nonPayees: 1, cagnottes: 1, moisEpargne: 5, moisComptes: 7,
  partages: [{ id: "p1", avecEpargne: true, jusquau: "2026-12-22", ouvertures: 3, lien: null }],
  peutPartager: true,
};
const lien = "https://serveur.test/api/carnet/voir/abc/";

beforeEach(() => {
  mockCree = undefined;
  mockCarnet.mockReturnValue({ data: carnet, error: null });
});

test("montre les chiffres et les partages en cours", async () => {
  await render(<MonCarnet />);
  expect(screen.getByText("9")).toBeTruthy();
  expect(screen.getByText("5 sur 7")).toBeTruthy();
  expect(screen.getByText("Ouvert 3 fois, avec votre épargne")).toBeTruthy();
  await fireEvent.press(screen.getByText("Arrêter ce partage"));
  expect(mockArreter).toHaveBeenCalledWith("p1");
});

test("partage sans l'épargne par défaut, pendant 7 jours", async () => {
  await render(<MonCarnet />);
  await fireEvent.press(screen.getByText("Montrer mon carnet"));
  expect(mockPartager).toHaveBeenCalledWith({ duree: 7, avecEpargne: false });
  await fireEvent.press(screen.getByLabelText("30 jours"));
  await fireEvent.press(screen.getByLabelText("Oui"));
  await fireEvent.press(screen.getByText("Montrer mon carnet"));
  expect(mockPartager).toHaveBeenLastCalledWith({ duree: 30, avecEpargne: true });
});

test("montre le code et envoie le lien une fois créé", async () => {
  mockCree = { id: "p2", avecEpargne: false, jusquau: "2026-12-22", ouvertures: 0, lien };
  const partage = jest.spyOn(Share, "share").mockResolvedValue({ action: "sharedAction", activityType: undefined });
  await render(<MonCarnet />);
  expect(screen.getByLabelText("Code à scanner pour ouvrir votre carnet")).toBeTruthy();
  expect(screen.queryByText("Montrer mon carnet")).toBeNull();
  await fireEvent.press(screen.getByText("Envoyer le lien"));
  expect(partage).toHaveBeenCalledWith({ message: lien });
});

test("sans pièce validée, renvoie vers les documents", async () => {
  mockCarnet.mockReturnValue({ data: { ...carnet, peutPartager: false, tontines: 0 }, error: null });
  await render(<MonCarnet />);
  expect(screen.getByText("Vous n’êtes encore dans aucune tontine qui a démarré.")).toBeTruthy();
  expect(screen.queryByText("Montrer mon carnet")).toBeNull();
});

test("le menu allume Profil sur le carnet", () => {
  expect(ongletDe("/carnet")).toBe("profil");
});
