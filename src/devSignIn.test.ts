import { describe, expect, it } from "vitest";
import { devSignInEnabled, devSignInUser, isLocalHost } from "./devSignIn";

const dev = { NODE_ENV: "development", PITCHCRAFT_DEV_SIGNIN: "1" };

describe("dev sign-in", () => {
  it("exists only in development, and only when opted in", () => {
    expect(devSignInEnabled(dev)).toBe(true);
    expect(devSignInEnabled({ ...dev, NODE_ENV: "production" })).toBe(false);
    expect(devSignInEnabled({ ...dev, NODE_ENV: "test" })).toBe(false);
    expect(devSignInEnabled({ NODE_ENV: "development" })).toBe(false);
    expect(devSignInEnabled({ ...dev, PITCHCRAFT_DEV_SIGNIN: "true" })).toBe(false);
  });

  it("knows a local host from anything else", () => {
    for (const h of ["localhost:3100", "127.0.0.1:3000", "[::1]:3100", "deck.localhost", "LOCALHOST"]) expect(isLocalHost(h)).toBe(true);
    for (const h of ["", null, "192.168.1.117:3100", "zz.toolofna.dev", "localhost.evil.com", "evil.com#localhost"]) expect(isLocalHost(h)).toBe(false);
  });

  it("signs in on localhost only, never in a production build", () => {
    expect(devSignInUser({ email: "Ana@Tool.com" }, "localhost:3100", dev)).toEqual({ id: "dev:ana@tool.com", email: "ana@tool.com", name: "ana" });
    expect(devSignInUser({ email: "ana@tool.com" }, "192.168.1.117:3100", dev)).toBeNull();
    expect(devSignInUser({ email: "ana@tool.com" }, "localhost:3100", { ...dev, NODE_ENV: "production" })).toBeNull();
    expect(devSignInUser({ email: "ana@tool.com" }, "localhost:3100", { NODE_ENV: "development" })).toBeNull();
    expect(devSignInUser({ email: "not an email" }, "localhost:3100", dev)).toBeNull();
  });
});
