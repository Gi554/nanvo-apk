import fr from "@/langues/fr.json";

export type CleTexte = keyof typeof fr;

/** Texte affiché à l'écran. Une clé inconnue est refusée par TypeScript. */
export function t(cle: CleTexte): string {
  return fr[cle];
}
