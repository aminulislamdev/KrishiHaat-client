"use client";

import { useEffect } from "react";
import { authClient, ensureApiToken, getToken } from "@/lib/auth-client";

// Google (and any other OAuth) sign-in is a full-page redirect: the code
// after signIn.social() never runs, so nothing stores the Express API JWT.
// This watcher runs on every page and mints the token once a BetterAuth
// session exists. Email/password login already stores it, so it is a no-op
// there (and after the first successful mint).
export function ApiTokenBootstrap() {
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending || !session || getToken()) return;

    // Failure is not fatal here: pages that need the token ask again and
    // show their own retry/error state.
    void ensureApiToken();
  }, [isPending, session]);

  return null;
}
