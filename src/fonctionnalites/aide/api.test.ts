import { appeler } from "@/coeur/client";

import { ecrireEquipe, emailPossible } from "./api";

jest.mock("@/coeur/client", () => ({ appeler: jest.fn() }));

it("envoie le message, avec le numéro à la place du nom s'il manque", async () => {
  await ecrireEquipe({ nom: " ", telephone: "+2290197000000", email: " afi@exemple.bj ", message: " Bonjour à vous " });
  expect(appeler).toHaveBeenCalledWith("/contact/", expect.objectContaining({
    corps: { nom: "+2290197000000", telephone: "+2290197000000", email: "afi@exemple.bj", message: "Bonjour à vous" },
  }));
});

it("reconnaît une adresse possible", () => {
  expect(["afi@exemple.bj", " a@b.co "].every(emailPossible)).toBe(true);
  expect(["", "afi", "afi@exemple", "a fi@b.co"].some(emailPossible)).toBe(false);
});
