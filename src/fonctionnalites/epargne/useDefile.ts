import { useEffect, useRef, useState } from "react";

/** Fait défiler les chiffres de l'ancien montant vers le nouveau. */
export function useDefile(cible: number, attente: number, immobile: boolean, duree: number): number {
  const [affiche, setAffiche] = useState(immobile ? cible : 0);
  const actuel = useRef(affiche);

  useEffect(() => {
    const depart = actuel.current;
    let image = 0;
    let debut: number | null = null;
    const avancer = (temps: number) => {
      debut ??= temps + attente;
      const part = immobile ? 1 : Math.min(1, Math.max(0, (temps - debut) / duree));
      actuel.current = Math.round(depart + (cible - depart) * (1 - (1 - part) ** 3));
      setAffiche(actuel.current);
      if (part < 1) image = requestAnimationFrame(avancer);
    };
    image = requestAnimationFrame(avancer);
    return () => cancelAnimationFrame(image);
  }, [attente, cible, duree, immobile]);

  return affiche;
}
