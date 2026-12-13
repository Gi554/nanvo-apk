import { ecrireTelephone, lireTelephone } from "./telephone";

it.each([
  ["0197000000", "+2290197000000"],
  ["01 97 00 00 00", "+2290197000000"],
  ["+229 01 97 00 00 00", "+2290197000000"],
  ["002290197000000", "+2290197000000"],
  ["97000000", "+2290197000000"],
  ["+22997000000", "+2290197000000"],
  ["22990112233", "+2290190112233"],
])("lit %p", (saisie, attendu) => expect(lireTelephone(saisie)).toBe(attendu));

it.each(["", "019700000", "01970000001", "0297000000", "+33612345678", "abc"])("refuse %p", (saisie) =>
  expect(lireTelephone(saisie)).toBeNull(),
);

it("écrit un numéro par paires", () => expect(ecrireTelephone("+2290197000000")).toBe("01 97 00 00 00"));
