/**
 * Dev sign-in: comments, pins and statuses on localhost without Google.
 *
 * It exists only when all three hold, and each is checked where it can't be faked:
 *   1. NODE_ENV is "development". `next build` sets "production" and inlines it, so a
 *      built deck (staging, the client's copy) never has this provider at all.
 *   2. PITCHCRAFT_DEV_SIGNIN is "1" on the server: a person opts in, in .env.local.
 *   3. The request comes to a local host (localhost, 127.0.0.1, ::1, *.localhost),
 *      checked on every sign-in, so a dev server reachable on the network refuses it.
 *
 * A dev identity is never Google-verified: it is team only for an address on the team
 * domain or the owner list, the same rule a real sign-in gets, and emailVerified is false.
 */

export const DEV_SIGNIN_ID = "pitchcraft-dev-signin";

type Env = Record<string, string | undefined>;

/** Whether the dev provider may be registered at all (rules 1 and 2). */
export function devSignInEnabled(env: Env = process.env): boolean {
  return env.NODE_ENV === "development" && env.PITCHCRAFT_DEV_SIGNIN === "1";
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

/** Whether a Host header names this machine (rule 3). Ports are ignored. */
export function isLocalHost(host: string | null | undefined): boolean {
  if (!host) return false;
  const h = host.trim().toLowerCase();
  const name = h.startsWith("[") ? h.slice(0, h.indexOf("]") + 1) : h.replace(/:\d+$/, "");
  return LOCAL_HOSTS.has(name) || name.endsWith(".localhost");
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The user a dev sign-in becomes, or null to refuse. `host` is the request's Host header.
 * Checks all three rules again, so a provider that somehow got registered still refuses.
 */
export function devSignInUser(
  input: { email?: unknown; name?: unknown },
  host: string | null | undefined,
  env: Env = process.env,
): { id: string; email: string; name: string } | null {
  if (!devSignInEnabled(env) || !isLocalHost(host)) return null;
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email)) return null;
  const name = typeof input.name === "string" && input.name.trim() ? input.name.trim().slice(0, 60) : email.split("@")[0]!;
  return { id: `dev:${email}`, email, name };
}
