// Le navigateur ne sert qu'à prévisualiser les écrans : la photo reste en mémoire, sans être allégée.
import { launchImageLibraryAsync } from "expo-image-picker";

import type { Photo } from "./photo";

export class AppareilRefuse extends Error {}

export async function prendrePhoto(): Promise<Photo | null> {
  const photo = (await launchImageLibraryAsync()).assets?.[0];
  return photo ? { uri: photo.uri, forme: photo.width / photo.height } : null;
}
export const reprendrePhoto = async (): Promise<Photo | null> => null;
export const fichier = async ({ uri }: Photo) =>
  new window.File([await (await fetch(uri)).blob()], "piece.jpg", { type: "image/jpeg" });
export const effacerPhotos = () => undefined;
