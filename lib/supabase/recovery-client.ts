import { createClient } from "@supabase/supabase-js";

let recoveryClient: ReturnType<typeof createClient> | undefined;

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
