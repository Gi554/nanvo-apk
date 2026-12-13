// Le navigateur ne sert qu'à prévisualiser les écrans : rien n'y est enregistré.
const memoire = new Map<string, string>();

export const lire = async (cle: string) => memoire.get(cle) ?? null;
export const ecrire = async (cle: string, valeur: string) => void memoire.set(cle, valeur);
export const effacer = async (cle: string) => void memoire.delete(cle);
