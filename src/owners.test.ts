import { beforeEach, describe, expect, it, vi } from "vitest";
import { deckOwnerEmails, isDeckOwner, LEGACY_OWNER_EMAILS_VAR, resetOwnerWarning } from "./owners";

beforeEach(() => resetOwnerWarning());

describe("the deck owner list", () => {
  it("reads the server-only DECK_OWNER_EMAILS, trimmed and lowercased", () => {
    const warn = vi.fn();
    expect(deckOwnerEmails({ DECK_OWNER_EMAILS: " Ana@Tool.com, bo@tool.com ,," }, warn)).toEqual(["ana@tool.com", "bo@tool.com"]);
    expect(warn).not.toHaveBeenCalled();
  });

  it("falls back to the old NEXT_PUBLIC_ name once, with a deprecation warning", () => {
    const warn = vi.fn();
    const env = { [LEGACY_OWNER_EMAILS_VAR]: "old@tool.com" };
    expect(deckOwnerEmails(env, warn)).toEqual(["old@tool.com"]);
    expect(deckOwnerEmails(env, warn)).toEqual(["old@tool.com"]);
    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0]?.[0]).toContain("DECK_OWNER_EMAILS");
  });

  it("prefers the new name when both are set", () => {
    const warn = vi.fn();
    expect(deckOwnerEmails({ DECK_OWNER_EMAILS: "new@tool.com", [LEGACY_OWNER_EMAILS_VAR]: "old@tool.com" }, warn)).toEqual(["new@tool.com"]);
    expect(warn).not.toHaveBeenCalled();
  });

  it("knows an owner, case-insensitively, and nobody when the list is empty", () => {
    const env = { DECK_OWNER_EMAILS: "ana@tool.com" };
    expect(isDeckOwner("ANA@tool.com", env)).toBe(true);
    expect(isDeckOwner("eve@tool.com", env)).toBe(false);
    expect(isDeckOwner(null, env)).toBe(false);
    expect(isDeckOwner("ana@tool.com", {})).toBe(false);
  });

  it("never names the legacy variable as a literal process.env member Next would inline", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("./owners.ts", import.meta.url), "utf8");
    expect(src).not.toMatch(/process\.env\.NEXT_PUBLIC_/);
  });
});
