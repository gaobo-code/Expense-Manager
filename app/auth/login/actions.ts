"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export type LoginState = {
  error: "invalid_credentials" | "failed" | null;
};

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const requestedPath = String(formData.get("next") ?? "");
  const destination =
    requestedPath.startsWith("/") && !requestedPath.startsWith("//")
      ? requestedPath
      : "/";

  if (!email || !password) {
    return { error: "invalid_credentials" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return {
      error:
        error.code === "invalid_credentials"
          ? "invalid_credentials"
          : "failed",
    };
  }

  // Finish authentication through a separate request before rendering an
  // RLS-protected page. This prevents the first App Router navigation from
  // reusing route data produced before the new session cookie was available.
  redirect(`/auth/complete?next=${encodeURIComponent(destination)}`);
}
