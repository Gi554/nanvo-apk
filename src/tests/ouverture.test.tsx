import { act, fireEvent, render, screen } from "@testing-library/react-native";

import { Ouverture, useOuverture } from "@/ui/Ouverture";

beforeEach(() => {
  jest.useFakeTimers();
  useOuverture.setState({ levee: false });
});
afterEach(() => jest.useRealTimers());

it("se lève toute seule en moins de cinq secondes, puis disparaît", async () => {
  await render(<Ouverture />);
  await act(() => jest.advanceTimersByTime(3000));
  expect(useOuverture.getState().levee).toBe(false);
  await act(() => jest.advanceTimersByTime(2000));
  expect(useOuverture.getState().levee).toBe(true);
  await act(() => jest.advanceTimersByTime(1000));
  expect(screen.queryByLabelText("Passer l’ouverture")).toBeNull();
}, 60_000); // chaque image du film est calculée : long sur une machine chargée

it("se passe d'un toucher", async () => {
  await render(<Ouverture />);
  await fireEvent.press(screen.getByLabelText("Passer l’ouverture"));
  expect(useOuverture.getState().levee).toBe(true);
});
