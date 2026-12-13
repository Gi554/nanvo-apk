import { AppState, type AppStateStatus } from "react-native";

import { demanderEmpreinte } from "./empreinte";
import { deverrouiller, ouvrir, suivreVerrou, useVerrou } from "./verrou";

jest.mock("./empreinte", () => ({ demanderEmpreinte: jest.fn() }));

const etat = () => useVerrou.getState().etat;
let changer: (appli: AppStateStatus) => void;

beforeEach(() => {
  jest.useFakeTimers({ now: 1_000_000 });
  jest.spyOn(AppState, "addEventListener").mockImplementation((_, f) => {
    changer = f as typeof changer;
    return { remove: jest.fn() } as never;
  });
  useVerrou.setState({ etat: "verrouille" });
  suivreVerrou();
});
afterEach(() => jest.useRealTimers());

function sortir(duree: number) {
  changer("background");
  expect(etat()).toBe("couvert");
  jest.setSystemTime(Date.now() + duree);
  changer("active");
}

it("laisse le temps de confirmer un paiement Mobile Money", () => {
  ouvrir();
  sortir(119_000);
  expect(etat()).toBe("ouvert");
});

it.each([["après 2 minutes", 120_000], ["si l'heure du téléphone a reculé", -5_000]])("se verrouille %s", (_, duree) => {
  ouvrir();
  sortir(duree);
  expect(etat()).toBe("verrouille");
});

it("ne s'ouvre pas en sortant et en revenant", () => {
  changer("background");
  changer("active");
  expect(etat()).toBe("verrouille");
});

it.each([["oui", "ouvert"], ["sans-protection", "ouvert"], ["non", "verrouille"]] as const)(
  "si le téléphone répond « %s », l'appli est %s",
  async (reponse, attendu) => {
    jest.mocked(demanderEmpreinte).mockResolvedValue(reponse);
    await deverrouiller();
    expect(etat()).toBe(attendu);
  },
);

it("reste verrouillé si la demande échoue", async () => {
  jest.mocked(demanderEmpreinte).mockRejectedValue(new Error("capteur occupé"));
  await deverrouiller();
  expect(etat()).toBe("verrouille");
});
