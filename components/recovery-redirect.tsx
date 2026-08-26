"use client";

import { useEffect } from "react";

/**
 * Supabase falls back to the configured Site URL when a redirect URL is not
 * allow-listed. Preserve an implicit recovery fragment in that case and send
 * it to the password form, where the recovery client consumes it.
 */
export function RecoveryRedirect() {
  useEffect(() => {
    if (window.location.pathname === "/auth/update-password") return;

    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const isRecovery = fragment.get("type") === "recovery"
      && fragment.has("access_token")
      && fragment.has("refresh_token");

    if (isRecovery) {
      window.location.replace(`/auth/update-password${window.location.hash}`);
    }
  }, []);

  return null;
}
