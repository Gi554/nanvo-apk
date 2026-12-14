// Le navigateur ne sert qu'à prévisualiser les écrans. « apercu-rappel » à « non » y simule un refus.
let rappel: number | null = null;

export const lireRappel = async (): Promise<number | null> => rappel;
export async function programmerRappel(heure: number): Promise<boolean> {
  if (window.localStorage.getItem("apercu-rappel") === "non") return false;
  rappel = heure;
  return true;
}
export const annulerRappel = async (): Promise<void> => {
  rappel = null;
};
