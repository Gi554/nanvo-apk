/** Un UUID v4. Il doit être unique, pas secret : le serveur le range par membre. */
export function nouvelleCle(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (lettre) => {
    const hasard = Math.floor(Math.random() * 16);
    return (lettre === "x" ? hasard : (hasard & 3) | 8).toString(16);
  });
}

/**
 * Donne la même clé tant que le membre envoie la même demande. Si la première a
 * abouti sans qu'on le sache, le serveur la reconnaît au lieu d'en créer une autre.
 */
export function suivreEnvoi() {
  let envoi: { contenu: string; cle: string } | null = null;
  return {
    cle(demande: unknown): string {
      const contenu = JSON.stringify(demande);
      if (envoi?.contenu !== contenu) envoi = { contenu, cle: nouvelleCle() };
      return envoi.cle;
    },
    /** La demande est arrivée : la prochaine, même identique, en sera une autre. */
    fini() {
      envoi = null;
    },
  };
}
