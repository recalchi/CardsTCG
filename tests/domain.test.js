import { describe, it, expect } from "vitest";
import {
  addCard,
  removeCard,
  validateDeck,
  parseDeck,
  exportYdk,
  filterCards,
  summaryFor,
  normalize,
  deckCount,
} from "../src/domain.js";
const cards = [
  {
    id: 1,
    name: "Dragon",
    name_pt: "Dragão",
    type: "Effect Monster",
    desc: "Once per turn: draw 1 card.",
    race: "Dragon",
    attribute: "DARK",
  },
  { id: 2, name: "Fusion", type: "Fusion Monster", desc: "Materials" },
  { id: 3, name: "Token", type: "Token" },
];
const map = new Map(cards.map((c) => [c.id, c]));
const deck = () => ({
  id: "test",
  name: "Test",
  format: "casual",
  main: [],
  extra: [],
  side: [],
});
describe("deck operations", () => {
  it("routes fusion to extra and preserves prior state", () => {
    const a = deck(),
      b = addCard(a, cards[1], "auto");
    expect(b.extra).toEqual([2]);
    expect(a.extra).toEqual([]);
  });
  it("enforces shared three-copy limit", () => {
    const a = { ...deck(), main: [1, 1], side: [1] };
    expect(() => addCard(a, cards[0], "main")).toThrow();
  });
  it("rejects token and wrong sections", () => {
    expect(() => addCard(deck(), cards[2], "auto")).toThrow();
    expect(() => addCard(deck(), cards[1], "main")).toThrow();
    expect(() => addCard(deck(), cards[0], "extra")).toThrow();
    expect(() => addCard(deck(), cards[0], "bad")).toThrow();
  });
  it("enforces capacities", () => {
    expect(() =>
      addCard({ ...deck(), main: Array(60).fill(9) }, cards[0], "main"),
    ).toThrow();
    expect(() =>
      addCard({ ...deck(), side: Array(15).fill(9) }, cards[0], "side"),
    ).toThrow();
  });
  it("removes one occurrence only", () => {
    const a = { ...deck(), main: [1, 1] };
    expect(removeCard(a, 1, "main").main).toEqual([1]);
    expect(removeCard(a, 2, "main").main).toEqual([1, 1]);
    expect(deckCount(a)).toBe(2);
  });
  it("reports structure without certifying legality", () => {
    expect(validateDeck(deck(), map).length).toBeGreaterThan(0);
    expect(
      validateDeck(
        {
          ...deck(),
          main: [1, 1, 1, 1, 2, 3, 99],
          extra: [1],
          side: Array(16).fill(1),
        },
        map,
      ).length,
    ).toBeGreaterThan(4);
  });
  it("imports JSON and YDK and rejects invalid inputs", () => {
    const a = { ...deck(), main: [1], extra: [2] };
    expect(parseDeck(JSON.stringify(a), map).main).toEqual([1]);
    expect(parseDeck(exportYdk(a), map).extra).toEqual([2]);
    for (const txt of [
      "{}",
      '{"name":"x","main":[999],"extra":[],"side":[]}',
      "garbage",
      "#main\n999",
      '{"name":"x","main":"x"}',
    ])
      expect(() => parseDeck(txt, map)).toThrow();
  });
});
describe("catalog and explanations", () => {
  it("searches both languages without accents", () => {
    expect(normalize("RÁ")).toBe("ra");
    expect(normalize(null)).toBe("");
    expect(filterCards(cards, { query: "dragao" })).toHaveLength(1);
    expect(filterCards(cards, { category: "Fusion" })).toHaveLength(1);
    expect(
      filterCards(cards, { race: "Dragon", attribute: "DARK" }),
    ).toHaveLength(1);
    expect(
      filterCards(cards, { favorites: [2], onlyFavorites: true }),
    ).toHaveLength(1);
    expect(filterCards(cards, { query: "zz" })).toHaveLength(0);
  });
  it("never invents an explanation when unreviewed", () => {
    const s = summaryFor(cards[0], "pt", {});
    expect(s.reviewed).toBe(false);
    expect(s.text).toContain("Once per turn");
    const reviewed = {
      1: { pt: { text: "Compre uma carta.", watch: "Uma vez por turno." } },
    };
    expect(summaryFor(cards[0], "pt", reviewed).reviewed).toBe(true);
  });
});
