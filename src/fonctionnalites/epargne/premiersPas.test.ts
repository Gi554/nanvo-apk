import { premiersPas } from "./premiersPas";

const pieces = (nombre: number, etat: "posee" | "attente" | "ratee" = "posee") => Array.from({ length: nombre }, () => ({ etat }));
const faits = (connu: Parameters<typeof premiersPas>[0]) => premiersPas(connu)?.map(({ nom, fait }) => `${nom}:${fait}`);

it.each([
  ["tout est à faire", { pieces: [], objectifs: 0, rappel: false }, ["piece:false", "objectif:false", "rappel:false"]],
  ["une pièce en attente ne compte pas", { pieces: pieces(1, "attente"), objectifs: 0, rappel: true }, ["piece:false", "objectif:false", "rappel:true"]],
  ["sans objectifs sur le serveur", { pieces: pieces(1), objectifs: null, rappel: false }, ["piece:true", "rappel:false"]],
  ["tout est fait", { pieces: pieces(1), objectifs: 1, rappel: true }, undefined],
  ["membre habitué", { pieces: pieces(5), objectifs: 0, rappel: false }, undefined],
])("%s", (_, connu, attendu) => expect(faits(connu)).toEqual(attendu));
