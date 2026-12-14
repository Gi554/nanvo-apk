import * as Notifications from "expo-notifications";

import { annulerRappel, lireRappel, programmerRappel } from "./rappel";

type Prevu = { identifier: string; content: { body: string; data: object }; trigger: { hour: number } };
const mockPrevus = new Map<string, Prevu>();
jest.mock("expo-notifications", () => ({
  AndroidImportance: { DEFAULT: 5 },
  SchedulableTriggerInputTypes: { DAILY: "daily" },
  setNotificationChannelAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getAllScheduledNotificationsAsync: async () => [...mockPrevus.values()],
  scheduleNotificationAsync: async (prevu: Prevu) => void mockPrevus.set(prevu.identifier, prevu),
  cancelScheduledNotificationAsync: async (nom: string) => void mockPrevus.delete(nom),
}));
const autoriser = (granted: boolean) =>
  jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValue({ granted } as never);

beforeEach(() => mockPrevus.clear());

it("garde un seul rappel, à la dernière heure choisie, puis l'enlève", async () => {
  autoriser(true);
  expect(await lireRappel()).toBeNull();
  expect(await programmerRappel(7)).toBe(true);
  expect(await programmerRappel(19)).toBe(true);
  expect([...mockPrevus.values()].map((x) => x.trigger.hour)).toEqual([19]);
  expect(await lireRappel()).toBe(19);
  await annulerRappel();
  expect(await lireRappel()).toBeNull();
});

it("ne programme rien sans l'accord du membre", async () => {
  autoriser(false);
  expect(await programmerRappel(7)).toBe(false);
  expect(mockPrevus.size).toBe(0);
});

it("n'écrit aucun montant sur l'écran verrouillé", async () => {
  autoriser(true);
  await programmerRappel(7);
  expect([...mockPrevus.values()][0]?.content.body).not.toMatch(/\d|FCFA/);
});
