import { Directory, File, Paths } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as Appareil from "expo-image-picker";

/** Le plus grand côté, en pixels : assez pour lire une carte, dix fois plus léger que l'original. */
const COTE = 1800;

export type Photo = { uri: string; forme: number };
export type Source = "appareil" | "galerie";

export class AppareilRefuse extends Error {}

async function alleger({ uri, width, height }: Appareil.ImagePickerAsset): Promise<Photo> {
  const travail = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > COTE) travail.resize(width > height ? { width: COTE } : { height: COTE });
  const image = await travail.renderAsync();
  const { uri: legere } = await image.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
  return { uri: legere, forme: image.width / image.height };
}

const lire = async (resultat: Appareil.ImagePickerResult) => {
  const photo = resultat.canceled ? undefined : resultat.assets[0];
  return photo ? alleger(photo) : null;
};

/** Null si le membre referme l'appareil sans rien choisir. */
export async function prendrePhoto(source: Source): Promise<Photo | null> {
  if (source === "galerie") return lire(await Appareil.launchImageLibraryAsync({ mediaTypes: "images" }));
  const { granted } = await Appareil.requestCameraPermissionsAsync();
  if (!granted) throw new AppareilRefuse();
  return lire(await Appareil.launchCameraAsync({ mediaTypes: "images" }));
}

/** Sur un petit téléphone, Android peut fermer l'appli pendant la photo. On la retrouve ici. */
export async function reprendrePhoto(): Promise<Photo | null> {
  const resultat = await Appareil.getPendingResultAsync();
  return resultat && "assets" in resultat ? lire(resultat) : null;
}

/** Le fichier à envoyer. Expo sait le lire comme un Blob, sans que son type le dise. */
export const fichier = async ({ uri }: Photo) => new File(uri) as unknown as Blob;

/** Aucune copie de la pièce d'identité ne reste dans le téléphone. */
export function effacerPhotos() {
  for (const nom of ["ImagePicker", "ImageManipulator"]) {
    const dossier = new Directory(Paths.cache, nom);
    if (dossier.exists) dossier.delete();
  }
}
