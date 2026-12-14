import { PLACES, piecesDuPanier } from "./panier";

test("une pièce par part payée", () => {
  expect(piecesDuPanier(0, 8)).toBe(0);
  expect(piecesDuPanier(5, 8)).toBe(5);
  expect(piecesDuPanier(8, 8)).toBe(8);
});

test("une grande tontine garde la proportion, sans montrer un panier plein trop tôt", () => {
  expect(piecesDuPanier(1, 100)).toBe(1);
  expect(piecesDuPanier(50, 100)).toBe(PLACES.length / 2);
  expect(piecesDuPanier(99, 100)).toBe(PLACES.length - 1);
  expect(piecesDuPanier(100, 100)).toBe(PLACES.length);
});
