import { describe, expect, it } from "vitest";
import { isHostDeck, isValidDeckId } from "./deckId";

describe("a deck's routes answer only for its own id", () => {
  it("accepts the host deck and refuses every other", () => {
    const env = { NEXT_PUBLIC_DECK_ID: "acme", NODE_ENV: "production" };
    expect(isValidDeckId("acme", env)).toBe(true);
    expect(isValidDeckId("other", env)).toBe(false);
  });

  it("refuses every id in production when NEXT_PUBLIC_DECK_ID is unset", () => {
    expect(isHostDeck("acme", { NODE_ENV: "production" })).toBe(false);
    expect(isHostDeck("acme", { NODE_ENV: "production", NEXT_PUBLIC_DECK_ID: "" })).toBe(false);
  });

  it("stays permissive in development and tests", () => {
    expect(isHostDeck("acme", { NODE_ENV: "development" })).toBe(true);
    expect(isHostDeck("acme", { NODE_ENV: "test" })).toBe(true);
    expect(isHostDeck("acme", {})).toBe(true);
  });

  it("still refuses ids that could escape their Redis namespace", () => {
    expect(isValidDeckId("acme:other", {})).toBe(false);
    expect(isValidDeckId("Acme", {})).toBe(false);
    expect(isValidDeckId("", {})).toBe(false);
    expect(isValidDeckId(42, {})).toBe(false);
  });
});
