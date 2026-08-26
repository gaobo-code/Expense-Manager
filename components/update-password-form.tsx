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

  const getUpdateErrorMessage = (updateError: { code?: string; message: string; status?: number }) => {
    const detail = `${updateError.code ?? ""} ${updateError.message}`.toLowerCase();

    if (updateError.code === "same_password" || detail.includes("same password")) {
      return zh
        ? "新密码不能与当前密码相同，请换一个密码。"
        : "Your new password must be different from your current password.";
    }
    if (updateError.code === "weak_password" || detail.includes("weak password")) {
      return zh
        ? "新密码未达到安全要求，请使用更长且包含不同类型字符的密码。"
        : "This password does not meet the security requirements. Use a longer password with a mix of character types.";
    }
    if (updateError.status === 429 || detail.includes("rate limit")) {
      return zh
        ? "尝试次数过多，请稍后再试。"
        : "Too many attempts. Please wait a moment and try again.";
    }
    if (
      detail.includes("session")
      || detail.includes("jwt")
      || detail.includes("refresh token")
      || detail.includes("expired")
    ) {
      return zh
        ? "重置链接无效或已过期，请重新申请。"
        : "This reset link is invalid or expired. Please request a new one.";
    }

    return zh
      ? `无法更新密码（${updateError.code ?? updateError.message}），请稍后重试。`
      : `Unable to update the password (${updateError.code ?? updateError.message}). Please try again.`;
  };

  useEffect(() => {
    const supabase = createRecoveryClient();
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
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

    // Validate the access token with Auth instead of trusting only the locally
    // persisted session before attempting a security-sensitive update.
    const { error: userError } = await supabase.auth.getUser();
    if (userError) {
      console.error("Password recovery user validation failed", {
        code: userError.code,
        message: userError.message,
        status: userError.status,
      });
      setError(getUpdateErrorMessage(userError));
      setIsLoading(false);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      console.error("Password update failed", {
        code: updateError.code,
        message: updateError.message,
        status: updateError.status,
      });
      setError(getUpdateErrorMessage(updateError));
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
