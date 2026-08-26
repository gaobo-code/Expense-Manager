import { createClient } from "@supabase/supabase-js";

let recoveryClient: ReturnType<typeof createClient> | undefined;

/**
 * Password recovery deliberately uses the implicit flow. A PKCE recovery link
 * can only be exchanged by the browser that requested the email because its
 * verifier is stored locally. Email links are commonly opened in another
 * browser or device, so the one-time recovery session needs to travel in the
 * URL fragment instead.
 */
export function createRecoveryClient() {
  if (!recoveryClient) {
    recoveryClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          flowType: "implicit",
          detectSessionInUrl: true,
          persistSession: true,
          storageKey: "money-manager-password-recovery",
        },
      },
    );
  }

  return recoveryClient;
}
