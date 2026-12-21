import { fireEvent, render, screen } from "@testing-library/react-native";

import { lireMontant } from "@/coeur/montant";

import { Entete as EnteteIphone } from "./Entete.ios";
import { PlaqueMontant } from "./PlaqueMontant";

jest.mock("react-native-reanimated", () => ({
  ...jest.requireActual("react-native-reanimated"),
  __esModule: true,
  useReducedMotion: () => true,
}));
jest.mock("react-native-safe-area-context", () => jest.requireActual("react-native-safe-area-context/jest/mock").default);

// Choisi par Jest selon le téléphone : on demande le nom sans extension.
const { Entete: EnteteCommun } = jest.requireActual<typeof import("./Entete")>("./Entete");

const plaque = <PlaqueMontant nom="Votre épargne" montant={lireMontant(12500)} />;
const montant = "Votre épargne, 12\u00a0500\u00a0FCFA";

it("montre la plaque sur iPhone, et le retour marche", async () => {
  const onRetour = jest.fn();
  await render(<EnteteIphone titre="Votre historique" personnage="koffi-sourire" onRetour={onRetour} plaque={plaque} />);
  expect(screen.getByRole("header", { name: "Votre historique" })).toBeTruthy();
  expect(screen.getByLabelText(montant)).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Retour" }));
  expect(onRetour).toHaveBeenCalledTimes(1);
});

it("garde l'en-tête sans plaque ailleurs que sur iPhone", async () => {
  // Sous le profil iPhone, Jest remplace déjà l'en-tête commun par celui de l'iPhone.
  if (EnteteCommun === EnteteIphone) return;
  await render(<EnteteCommun titre="Votre historique" personnage="koffi-sourire" onRetour={jest.fn()} plaque={plaque} />);
  expect(screen.getByRole("header", { name: "Votre historique" })).toBeTruthy();
  expect(screen.queryByLabelText(montant)).toBeNull();
});

it("dit qu'un montant est inconnu, sans jamais afficher zéro", async () => {
  await render(<PlaqueMontant nom="Votre épargne" montant={null} />);
  expect(screen.getByText("Montant indisponible pour l’instant")).toBeTruthy();
  expect(screen.queryByText("FCFA")).toBeNull();
});
