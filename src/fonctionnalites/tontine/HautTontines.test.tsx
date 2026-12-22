import { render, screen } from "@testing-library/react-native";

import { lireMontant } from "@/coeur/montant";

import type { ResumeTontine, Tour } from "./api";
import { HautTontines } from "./HautTontines.ios";
import { useToursDe } from "./hooks";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));
jest.mock("./hooks", () => ({ useToursDe: jest.fn() }));
jest.mock("react-native-reanimated", () => ({
  ...jest.requireActual("react-native-reanimated"),
  __esModule: true,
  useReducedMotion: () => true,
}));
jest.mock("react-native-safe-area-context", () => jest.requireActual("react-native-safe-area-context/jest/mock").default);
// Les tests tournent aussi sous le profil Android : on y prend quand même l'en-tête de l'iPhone.
jest.mock("@/ui/Entete", () => jest.requireActual("@/ui/Entete.ios"));

const tontine = (id: number, nom: string, part: number, etat: ResumeTontine["etat"] = "enCours"): ResumeTontine => ({
  id,
  nom,
  part: lireMontant(part),
  etat,
  frequence: "mensuelle",
  nombre: 4,
  aRepondre: 0,
  cagnotte: lireMontant(part * 4),
});
const tour = (maPart: Tour["maPart"], debut = "2020-01-01") => ({ etat: "collecte", debut, maPart }) as Tour;
const repondre = (...lectures: (Tour[] | null)[]) =>
  jest
    .mocked(useToursDe)
    .mockReturnValue(
      lectures.map((data) => ({ data: data ?? undefined, isError: !data, isPending: false })) as ReturnType<typeof useToursDe>,
    );
const plaque = (texte: string) => screen.getByLabelText(new RegExp(`^À payer maintenant, ${texte}$`));

const marche = tontine(1, "Tontine du marché", 5000);
const voisins = tontine(2, "Les voisins", 1000);

it("additionne les parts dues, retards compris, sans compter les tours à venir", async () => {
  repondre([tour("due"), tour("due"), tour("due", "2999-01-01")], [tour("due")]);
  await render(<HautTontines tontines={[marche, voisins]} />);
  expect(plaque("11\\s000\\sFCFA. Pour 2 tontines")).toBeTruthy();
});

it("nomme la tontine quand une seule attend une part", async () => {
  repondre([tour("payee")], [tour("due")]);
  await render(<HautTontines tontines={[marche, voisins]} />);
  expect(plaque("1\\s000\\sFCFA. Les voisins")).toBeTruthy();
});

it("ne redemande pas une part dont le paiement attend", async () => {
  repondre([tour("attente")]);
  await render(<HautTontines tontines={[marche]} />);
  expect(plaque("0\\sFCFA. Un paiement attend d’être confirmé.")).toBeTruthy();
});

it("dit que le montant est inconnu si une tontine ne répond pas", async () => {
  repondre([tour("due")], null);
  await render(<HautTontines tontines={[marche, voisins]} />);
  expect(screen.getByText("Montant indisponible pour l’instant")).toBeTruthy();
  expect(screen.queryByText("FCFA")).toBeNull();
});

it("ne montre pas de plaque sans tontine en cours", async () => {
  await render(<HautTontines tontines={[tontine(3, "Bientôt", 500, "preparation")]} />);
  expect(screen.getByRole("header", { name: "Vos tontines" })).toBeTruthy();
  expect(screen.queryByText("À payer maintenant")).toBeNull();
});
