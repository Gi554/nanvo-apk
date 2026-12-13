import { Directory, File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";

/**
 * Ouvre la liste d'Android pour lire, envoyer ou enregistrer un PDF.
 *
 * L'appli choisie lit encore le fichier après la fermeture de la liste : il
 * reste donc dans le téléphone jusqu'au partage suivant, dans un dossier que
 * les autres applis ne voient pas.
 */
export async function partagerPdf(contenu: Uint8Array, nom: string): Promise<void> {
  const dossier = new Directory(Paths.cache, "partage");
  if (dossier.exists) dossier.delete();
  dossier.create();
  const fichier = new File(dossier, nom);
  await fichier.write(contenu);
  await shareAsync(fichier.uri, { mimeType: "application/pdf", dialogTitle: nom });
}
