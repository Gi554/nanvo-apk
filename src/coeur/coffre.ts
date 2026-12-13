// Stockage chiffré par le téléphone. Seul endroit où les jetons sont écrits.
import * as SecureStore from "expo-secure-store";

export const lire = (cle: string) => SecureStore.getItemAsync(cle);
export const ecrire = (cle: string, valeur: string) => SecureStore.setItemAsync(cle, valeur);
export const effacer = (cle: string) => SecureStore.deleteItemAsync(cle);
