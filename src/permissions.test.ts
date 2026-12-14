import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { canCurate, canReorderSlides, isVerifiedTeamIdentity } from "./permissions";

describe("permission gates take the owner flag from the server", () => {
  it("lets an owner curate and reorder on the server's word, whatever the role", () => {
    expect(canCurate("ana@x.com", "client", { isOwner: true })).toBe(true);
    expect(canReorderSlides("ana@x.com", null, { isOwner: true })).toBe(true);
    expect(isVerifiedTeamIdentity("ana@x.com", { isOwner: true })).toBe(true);
  });

  it("never falls open: no flags, no curation, whatever role is claimed", () => {
    expect(canCurate("ana@x.com", "creative")).toBe(false);
    expect(canCurate("ana@x.com", "creative", { isOwner: false, isVerifiedTeam: false })).toBe(false);
    expect(canReorderSlides("ana@x.com", "producer", {})).toBe(false);
    expect(canCurate(null, "creative", { isOwner: true })).toBe(false);
  });

  it("lets verified team curate as creative and reorder as producer", () => {
    expect(canCurate("t@toolofna.com", "creative", { isVerifiedTeam: true })).toBe(true);
    expect(canCurate("t@toolofna.com", "producer", { isVerifiedTeam: true })).toBe(false);
    expect(canReorderSlides("t@toolofna.com", "producer", { isVerifiedTeam: true })).toBe(true);
  });

  it("reads no environment, so browser code can't carry the owner list", () => {
    const src = readFileSync(new URL("./permissions.ts", import.meta.url), "utf8");
    expect(src).not.toMatch(/process\.env/);
  });
});
