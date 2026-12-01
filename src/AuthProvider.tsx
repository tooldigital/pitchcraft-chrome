"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";

/**
 * Thin wrapper around NextAuth's SessionProvider. Lets the host wrap
 * the deck once at the root and not import next-auth/react directly.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  // A deck built for a path of its own (/staging, /production) has sign-in
  // under that path too. With none set this is next-auth's own default.
  const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
  return (
    <SessionProvider basePath={`${base}/api/auth`}>{children}</SessionProvider>
  );
}
