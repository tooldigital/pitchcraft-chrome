/**
 * The deck owner allowlist. Server-only: the page learns only whether the
 * signed-in viewer is an owner (`session.user.isDeckOwner`), never the list.
 *
 * `DECK_OWNER_EMAILS` (comma-separated) is the setting. The old
 * `NEXT_PUBLIC_DECK_OWNER_EMAILS` is still read here as a fallback while
 * decks migrate, with a warning; a NEXT_PUBLIC_ value is inlined into any
 * browser code that names it, so it must go. The legacy name is looked up
 * by a computed key so Next never inlines it, even if this file is bundled.
 */

export const OWNER_EMAILS_VAR = "DECK_OWNER_EMAILS";
const LEGACY_PREFIX = "NEXT_PUBLIC_";
export const LEGACY_OWNER_EMAILS_VAR = `${LEGACY_PREFIX}${OWNER_EMAILS_VAR}`;

type Env = Record<string, string | undefined>;

let warned = false;

/** Test hook: forget that the deprecation warning was already logged. */
export function resetOwnerWarning(): void {
  warned = false;
}

export function deckOwnerEmails(
  env: Env = process.env,
  warn: (message: string) => void = console.warn
): string[] {
  let raw = env[OWNER_EMAILS_VAR];
  if (raw === undefined || raw.trim() === "") {
    const legacy = env[LEGACY_OWNER_EMAILS_VAR];
    if (legacy && legacy.trim() !== "") {
      if (!warned) {
        warned = true;
        warn(
          `[pitchcraft-chrome] ${LEGACY_OWNER_EMAILS_VAR} is deprecated: it ships the owner list to the browser. ` +
            `Rename it to ${OWNER_EMAILS_VAR} (server-only). The old name stops working in a later release.`
        );
      }
      raw = legacy;
    }
  }
  return (raw ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** True if the email is explicitly listed as a deck owner. Server-only. */
export function isDeckOwner(
  email: string | null | undefined,
  env: Env = process.env,
  warn?: (message: string) => void
): boolean {
  if (!email) return false;
  return deckOwnerEmails(env, warn).includes(email.toLowerCase());
}
