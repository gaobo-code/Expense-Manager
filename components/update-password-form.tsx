"use client";

import { useEffect, useState } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createRecoveryClient } from "@/lib/supabase/recovery-client";

export function UpdatePasswordForm() {
  const { language } = useLanguage();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecoveryReady, setIsRecoveryReady] = useState(false);
  const zh = language === "zh";

  useEffect(() => {
    const usesPkceCode = new URLSearchParams(window.location.search).has("code");
    if (usesPkceCode) {
      setError(language === "zh"
        ? "这封邮件仍使用旧的 PKCE 链接，请返回找回密码页面重新发送一封新邮件。"
        : "This email still uses the old PKCE link. Return to password recovery and request a new email.");
      return;
    }

    const supabase = createRecoveryClient();
    void supabase.auth.initialize().then(async ({ error: sessionError }) => {
      if (sessionError) {
        console.error("Password recovery session failed", {
          code: sessionError.code,
          message: sessionError.message,
          status: sessionError.status,
        });
        setError(language === "zh"
          ? `无法读取恢复会话（${sessionError.code ?? "链接无效"}），请重新申请。`
          : `Unable to read the recovery session (${sessionError.code ?? "invalid link"}). Please request a new one.`);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setError(language === "zh"
          ? "邮件中没有有效的恢复会话，请返回找回密码页面重新发送。"
          : "The email does not contain a valid recovery session. Request a new reset email.");
        return;
      }
      setIsRecoveryReady(true);
    });
  }, [language]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (password !== confirmation) {
      setError(zh ? "两次输入的密码不一致。" : "Passwords do not match.");
      return;
    }
    setIsLoading(true);
    const supabase = createRecoveryClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(zh ? "重置链接无效或已过期，请重新申请。" : "This reset link is invalid or expired. Please request a new one.");
      setIsLoading(false);
      return;
    }
    await supabase.auth.signOut();
    window.location.assign("/auth/login?password_updated=1");
  };

  return (
    <Card className="rounded-3xl border-slate-200/80 bg-white/90 shadow-2xl shadow-slate-900/10 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <CardHeader className="space-y-3 px-6 pb-6 pt-7 sm:px-8 sm:pt-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">{zh ? "账户安全" : "Account security"}</p>
        <CardTitle className="text-3xl tracking-tight">{zh ? "设置新密码" : "Choose a new password"}</CardTitle>
        <CardDescription className="leading-6">{zh ? "新密码至少需要 6 个字符。" : "Your new password must contain at least 6 characters."}</CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
        <form className="space-y-6" onSubmit={handleSubmit}>
          {[["new-password", zh ? "新密码" : "New password", password, setPassword], ["confirm-password", zh ? "确认新密码" : "Confirm new password", confirmation, setConfirmation]].map(([id, label, value, setter]) => (
            <div className="grid gap-2" key={id as string}>
              <Label htmlFor={id as string}>{label as string}</Label>
              <div className="relative"><LockKeyhole className="absolute left-3 top-3 text-slate-400" size={18} /><Input id={id as string} type="password" autoComplete="new-password" minLength={6} required className="h-11 rounded-xl bg-slate-50 pl-10 dark:bg-slate-950/60" value={value as string} onChange={(event) => (setter as React.Dispatch<React.SetStateAction<string>>)(event.target.value)} /></div>
            </div>
          ))}
          {error && <p className="text-sm text-red-500" role="alert">{error}</p>}
          <Button type="submit" className="h-11 w-full rounded-xl bg-emerald-600 text-white hover:bg-emerald-700" disabled={isLoading || !isRecoveryReady}>
            {isLoading ? (zh ? "正在保存…" : "Saving…") : !isRecoveryReady ? (zh ? "正在验证链接…" : "Verifying link…") : <>{zh ? "保存新密码" : "Save new password"}<ArrowRight /></>}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
