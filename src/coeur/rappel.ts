// Rappel quotidien programmé dans le téléphone : aucun serveur, aucune donnée envoyée.
import {
  AndroidImportance,
  SchedulableTriggerInputTypes,
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
} from "expo-notifications";

import { t } from "./textes";

const RAPPEL = "rappel-piece";
const CANAL = "rappels";

/** Heure du rappel, ou null. C'est le téléphone qui le sait : rien n'est recopié ailleurs. */
export async function lireRappel(): Promise<number | null> {
  const prevus = await getAllScheduledNotificationsAsync();
  const heure = prevus.find(({ identifier }) => identifier === RAPPEL)?.content.data?.heure;
  return typeof heure === "number" ? heure : null;
}

/** Remplace le rappel existant. Faux si le membre n'autorise pas les notifications. */
export async function programmerRappel(heure: number): Promise<boolean> {
  // Depuis Android 13, la permission n'est demandée que si un canal existe.
  await setNotificationChannelAsync(CANAL, {
    name: t("rappel.titre"),
    importance: AndroidImportance.DEFAULT,
  });
  if (!(await requestPermissionsAsync()).granted) return false;
  // Ni montant ni solde : le texte se lit sur un téléphone verrouillé.
  await scheduleNotificationAsync({
    identifier: RAPPEL,
    content: { title: t("rappel.notification.titre"), body: t("rappel.notification.texte"), data: { heure } },
    trigger: { type: SchedulableTriggerInputTypes.DAILY, channelId: CANAL, hour: heure, minute: 0 },
  });
  return true;
}

export const annulerRappel = () => cancelScheduledNotificationAsync(RAPPEL);
