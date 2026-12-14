import { fireEvent, render } from "@testing-library/react-native";

import { ErreurApi } from "@/coeur/erreurs";
import { Panne } from "@/ui/Panne";

jest.mock("expo-router", () => ({ useIsFocused: () => true }));

const afficher = async (genre: "reseau" | "serveur", ancien?: string) => {
  const onReessayer = jest.fn();
  const ecran = await render(
    <Panne erreur={new ErreurApi(genre)} ancien={ancien} onReessayer={onReessayer} enCours={false} />,
  );
  return { ecran, onReessayer, images: ecran.container.queryAll((x) => x.type === "Image").length };
};

test("sans réseau, Koffi roule et on peut réessayer", async () => {
  const { ecran, onReessayer, images } = await afficher("reseau");
  expect(images).toBe(3); // la moto et ses deux roues
  expect(ecran.getByText(/Vérifiez votre connexion/)).toBeTruthy();
  await fireEvent.press(ecran.getByRole("button", { name: "Réessayer" }));
  expect(onReessayer).toHaveBeenCalledTimes(1);
});

test("une panne du serveur ou des données gardées ne montrent pas Koffi", async () => {
  expect((await afficher("serveur")).images).toBe(0);
  const { ecran, images } = await afficher("reseau", "Ces chiffres peuvent avoir changé.");
  expect(images).toBe(0);
  expect(ecran.getByText("Ces chiffres peuvent avoir changé.")).toBeTruthy();
});
