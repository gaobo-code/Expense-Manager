import { LoginForm } from "@/components/login-form";
import { AuthShell } from "@/components/auth-shell";

export const instant = false;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <AuthShell>
      <LoginForm requestedPath={next ?? ""} />
    </AuthShell>
  );
}
