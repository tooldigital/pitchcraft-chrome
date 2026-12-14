/**
 * deckId is interpolated directly into Redis key namespaces
 * (`comments:{deckId}:…`). A deckId containing `:` (or other separators)
 * could collide with or escape its namespace on a shared Redis. Decks are
 * created by the factory from a URL-safe slug, so a strict slug regex is
 * the right shape. Validate at every route entry before the value can
 * reach the store.
 */
const DECK_ID_RE = /^[a-z0-9][a-z0-9-]*$/;

type Env = Record<string, string | undefined>;

// Redis is shared by every deck, so a deck's routes answer only for its own
// id. In production an unset NEXT_PUBLIC_DECK_ID refuses every id rather than
// letting one deck read all the others; local development stays permissive.
export function isHostDeck(deckId: string, env: Env = process.env): boolean {
  const host = env.NEXT_PUBLIC_DECK_ID;
  if (!host) return env.NODE_ENV !== "production";
  return deckId === host;
}

export function isValidDeckId(deckId: unknown, env: Env = process.env): deckId is string {
  return (
    typeof deckId === "string" &&
    deckId.length > 0 &&
    deckId.length <= 100 &&
    DECK_ID_RE.test(deckId) &&
    isHostDeck(deckId, env)
  );
}
