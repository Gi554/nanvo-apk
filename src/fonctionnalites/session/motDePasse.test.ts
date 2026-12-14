import { t } from "@/coeur/textes";

import { fauteMotDePasse } from "./motDePasse";

it("refuse un mot de passe court ou tout en chiffres", () => {
  for (const court of ["", "1234567", "mangue"]) expect(fauteMotDePasse(court)).toBe(t("champ.motDePasse.erreur"));
  for (const chiffres of ["12345678", "0197000000"]) {
    expect(fauteMotDePasse(chiffres)).toBe(t("champ.motDePasse.chiffres"));
  }
});

it("accepte des lettres, avec ou sans chiffres", () => {
  for (const bon of ["trois mangues", "mangue2026", "é1234567"]) expect(fauteMotDePasse(bon)).toBeNull();
});
