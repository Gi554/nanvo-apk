// Le navigateur ne sert qu'à prévisualiser les écrans : le PDF s'ouvre dans un onglet.
export async function partagerPdf(contenu: Uint8Array, _nom: string): Promise<void> {
  window.open(URL.createObjectURL(new Blob([contenu.slice()], { type: "application/pdf" })));
}
