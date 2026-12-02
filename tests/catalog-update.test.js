import { it, expect } from "vitest";
import {
  filterCards,
  addCard,
  validateDeck,
  banViolations,
  relatedCards,
} from "../src/domain.js";
const cards = [
  { id: 1, name: "Ritual", type: "Ritual Effect Monster" },
  { id: 2, name: "Synchro", type: "Synchro Monster" },
  { id: 3, name: "Xyz", type: "XYZ Pendulum Effect Monster" },
  { id: 4, name: "Link", type: "Link Monster" },
  { id: 5, name: "Pendulum", type: "Pendulum Effect Monster" },
];
const map = new Map(cards.map((c) => [c.id, c]));
const deck = { name: "Test", format: "casual", main: [], extra: [], side: [] };
const ban = {
  entries: {
    1: { advanced: "Forbidden", traditional: "Limited" },
    2: { advanced: "Limited", traditional: "Limited" },
  },
};
it("hides synchro and xyz only when opted out", () => {
  expect(filterCards(cards, { hideModern: true }).map((c) => c.id)).toEqual([
    1, 4, 5,
  ]);
  expect(filterCards(cards)).toHaveLength(5);
});
it("filters official forbidden and limited cards", () => {
  expect(
    filterCards(cards, { banlist: ban, restriction: "Forbidden" }).map(
      (c) => c.id,
    ),
  ).toEqual([1]);
  expect(
    filterCards(cards, { banlist: ban, restriction: "listed" }),
  ).toHaveLength(2);
});
it("counts limits across all sections and distinguishes Traditional", () => {
  const d = { ...deck, main: [1], extra: [2], side: [2] };
  expect(banViolations(d, ban).map((x) => [x.id, x.limit, x.count])).toEqual([
    [1, 0, 1],
    [2, 1, 2],
  ]);
  expect(
    banViolations({ ...d, format: "traditional" }, ban).map((x) => x.id),
  ).toEqual([2]);
});
it("caps Extra at 15 and rejects ritual and ordinary pendulum in Extra", () => {
  const full = {
    ...deck,
    extra: Array.from({ length: 15 }, (_, i) => 100 + i),
  };
  expect(() => addCard(full, cards[1])).toThrow("sectionFull");
  expect(() => addCard(deck, cards[0], "extra")).toThrow("wrongSection");
  expect(() => addCard(deck, cards[4], "extra")).toThrow("wrongSection");
  expect(addCard(deck, cards[2]).extra).toEqual([3]);
  expect(addCard(deck, cards[3]).extra).toEqual([4]);
  expect(validateDeck({ ...deck, extra: [1] }, map)).toContain("wrongSection");
});
it("resolves named links without inventing generic ritual compatibility", () => {
  expect(relatedCards(1, { 1: [2, 999] }, map).map((c) => c.id)).toEqual([2]);
  expect(relatedCards(3, {}, map)).toEqual([]);
});
