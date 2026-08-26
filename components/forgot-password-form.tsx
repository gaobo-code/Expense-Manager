"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createRecoveryClient } from "@/lib/supabase/recovery-client";

export function ForgotPasswordForm() {
  const { language } = useLanguage();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const zh = language === "zh";

  const getResetErrorMessage = (resetError: { code?: string; message: string; status?: number }) => {
    const detail = `${resetError.code ?? ""} ${resetError.message}`.toLowerCase();

    if (resetError.status === 429 || detail.includes("rate limit")) {
      return zh
        ? "发送过于频繁，请等待几分钟后再试。"
        : "Too many reset emails were requested. Please wait a few minutes and try again.";
    }
    if (detail.includes("email provider") || detail.includes("smtp") || detail.includes("email_not_confirmed")) {
      return zh
        ? "邮件服务尚未正确配置，请联系网站管理员。"
        : "The email service is not configured correctly. Please contact the site administrator.";
    }
    if (detail.includes("not authorized") || detail.includes("email_address_not_authorized")) {
      return zh
        ? "当前邮件服务仅允许向已授权地址发信，请配置自定义 SMTP 后再试。"
        : "The current email service only permits authorized recipients. Configure custom SMTP and try again.";
    }
    if (detail.includes("redirect") || detail.includes("url")) {
      return zh
        ? "密码重置回调地址未获授权，请检查 Supabase 的 Redirect URLs 设置。"
        : "The password reset callback is not authorized. Check the Supabase Redirect URLs setting.";
    }
    if (resetError.status === 400 || detail.includes("invalid")) {
      return zh ? "请输入有效的邮箱地址。" : "Enter a valid email address.";
    }

    return zh
      ? `暂时无法发送重置邮件（${resetError.code ?? "未知错误"}）。请稍后重试。`
      : `We couldn't send the reset email (${resetError.code ?? "unknown error"}). Please try again later.`;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    // Keep the redirect on the origin that initiated recovery. Besides avoiding
    // preview/production hostname mismatches, the implicit recovery flow does
    // not depend on a PKCE verifier stored in the requesting browser.
    const { error: resetError } = await createRecoveryClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/update-password`,
    });

    if (resetError) {
      console.error("Password reset email failed", {
        code: resetError.code,
        message: resetError.message,
        status: resetError.status,
      });
      setError(getResetErrorMessage(resetError));
    } else {
      setSent(true);
    }
    setIsLoading(false);
  };

  return (
    <Card className="rounded-3xl border-slate-200/80 bg-white/90 shadow-2xl shadow-slate-900/10 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <CardHeader className="space-y-3 px-6 pb-6 pt-7 sm:px-8 sm:pt-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">{zh ? "找回账户" : "Account recovery"}</p>
        <CardTitle className="text-3xl tracking-tight">{zh ? "重置密码" : "Reset your password"}</CardTitle>
        <CardDescription className="leading-6">{zh ? "输入注册邮箱，我们会向你发送密码重置链接。" : "Enter your account email and we'll send you a password reset link."}</CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
        {sent ? (
          <div className="space-y-5">
            <div className="flex gap-3 rounded-2xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
              <CheckCircle2 className="mt-0.5 shrink-0" size={19} />
              <p>{zh ? "如果该邮箱已注册，你将收到一封密码重置邮件。请检查收件箱和垃圾邮件。" : "If an account exists for this email, you'll receive a reset message. Check your inbox and spam folder."}</p>
            </div>
            <Button className="h-11 w-full rounded-xl" variant="outline" onClick={() => setSent(false)}>{zh ? "重新发送" : "Send again"}</Button>
          </div>
        ) : (
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid gap-2">
              <Label htmlFor="recovery-email">{zh ? "邮箱" : "Email"}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                <Input id="recovery-email" type="email" inputMode="email" autoComplete="email" required className="h-11 rounded-xl bg-slate-50 pl-10 dark:bg-slate-950/60" placeholder={zh ? "请输入邮箱地址" : "Enter your email address"} value={email} onChange={(event) => setEmail(event.target.value)} />
              </div>
            </div>
            {error && <p className="text-sm text-red-500" role="alert">{error}</p>}
            <Button type="submit" className="h-11 w-full rounded-xl bg-emerald-600 text-white hover:bg-emerald-700" disabled={isLoading}>
              {isLoading ? (zh ? "正在发送…" : "Sending…") : <>{zh ? "发送重置链接" : "Send reset link"}<ArrowRight /></>}
            </Button>
          </form>
        )}
        <div className="mt-5 text-center text-sm"><Link href="/auth/login" className="underline underline-offset-4">{zh ? "返回登录" : "Back to sign in"}</Link></div>
      </CardContent>
    </Card>
  );
}
