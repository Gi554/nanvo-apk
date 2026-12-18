import { fireEvent, render, screen } from "@testing-library/react-native";

import { lireMontant } from "@/coeur/montant";

import { phraseDuJour } from "./accueilDuJour";
import { SceneEpargne as SceneIphone } from "./SceneEpargne.ios";

jest.mock("react-native-reanimated", () => ({
  ...jest.requireActual("react-native-reanimated"),
  __esModule: true,
  useReducedMotion: () => true,
}));

jest.mock("react-native-safe-area-context", () => jest.requireActual("react-native-safe-area-context/jest/mock").default);

// Choisie par Metro et Jest selon le téléphone : on demande le nom sans extension.
const { SceneEpargne: SceneCommune } = jest.requireActual<typeof import("./SceneEpargne")>("./SceneEpargne");

const commun = { prenom: "Marc", enCharge: false, phrases: ["Plus que 12 500 FCFA."], devant: false, onPoser: jest.fn() };
const solde = lireMontant(12500);

describe("sur iPhone", () => {
  it("montre le solde, la phrase du jour et le bouton", async () => {
    const onPoser = jest.fn();
    await render(<SceneIphone {...commun} solde={solde} onPoser={onPoser} />);
    expect(screen.getByText("Bonjour Marc")).toBeTruthy();
    expect(screen.getByLabelText("Votre épargne, 12\u00a0500\u00a0FCFA")).toBeTruthy();
    expect(screen.getByText(phraseDuJour())).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: "Poser ma pièce" }));
    expect(onPoser).toHaveBeenCalledTimes(1);
  });

  it("dit la phrase suivante quand on touche le personnage", async () => {
    await render(<SceneIphone {...commun} solde={solde} />);
    await fireEvent.press(screen.getByRole("button", { name: phraseDuJour() }));
    expect(screen.getByText("Plus que 12 500 FCFA.")).toBeTruthy();
  });

  it("n'affiche jamais zéro à la place d'un montant inconnu", async () => {
    await render(<SceneIphone {...commun} solde={null} />);
    expect(screen.getByText("Montant indisponible pour l’instant")).toBeTruthy();
    expect(screen.queryByText("0")).toBeNull();
    expect(screen.queryByText("FCFA")).toBeNull();
  });

  it("montre l'attente pendant la lecture du solde", async () => {
    await render(<SceneIphone {...commun} solde={null} enCharge />);
    expect(screen.getByLabelText("Chargement de votre compte")).toBeTruthy();
    expect(screen.queryByText("FCFA")).toBeNull();
  });

  it("rapetisse un grand montant pour qu'il reste entier", async () => {
    await render(<SceneIphone {...commun} solde={lireMontant(125000000)} />);
    const { fontSize } = screen.getByText("125\u00a0000\u00a0000").props.style.flat(Infinity).reduce(
      (tout: object, style: object) => ({ ...tout, ...style }), {},
    );
    expect(fontSize).toBeLessThan(42);
  });
});

it("garde l'arche et sa pièce ailleurs que sur iPhone", async () => {
  // Sous le profil iPhone, Jest remplace déjà la scène commune par celle de l'iPhone.
  if (SceneCommune === SceneIphone) return;
  await render(<SceneCommune {...commun} solde={solde} />);
  expect(screen.getByText("Poser")).toBeTruthy();
  expect(screen.queryByText(phraseDuJour())).toBeNull();
});
