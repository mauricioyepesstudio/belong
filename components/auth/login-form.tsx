"use client";

import { useT } from "@/components/i18n/language";
import { AuthCard } from "@/components/auth/auth-card";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { Button, ErrorMessage, Input, Label } from "@/components/ui";
import { signInWithEmail } from "@/lib/actions/auth";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

const AUTH_ERRORS: Record<string, string> = {
  auth_callback_failed: "Sign in failed. Please try again or use email instead.",
  access_denied: "Sign in was cancelled.",
  server_error: "The sign-in provider returned an error. Try again shortly.",
};

export default function LoginForm() {
  const t = useT();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const authError = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const displayedError =
    error ||
    (authError
      ? errorDescription ?? (AUTH_ERRORS[authError] ? t(AUTH_ERRORS[authError]) : undefined) ?? t("Sign in failed. Please try again.")
      : "");

  const handleSubmit = (formData: FormData) => {
    setError("");
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    startTransition(async () => {
      const result = await signInWithEmail(email, password, next ?? undefined);
      if (result?.error) setError(result.error);
    });
  };

  return (
    <AuthCard
      title={t("Welcome back")}
      description={t("Sign in to continue building with your community.")}
      footer={
        <>
          {t("Don't have an account?")}{" "}
          <Link href="/register" className="text-brand hover:underline">{t("Create one")}</Link>
        </>
      }
    >
      <form action={handleSubmit} className="space-y-5">
        {displayedError && <ErrorMessage>{displayedError}</ErrorMessage>}
        <div className="space-y-2">
          <Label htmlFor="email">{t("Email")}</Label>
          <Input id="email" name="email" type="email" placeholder={t("you@example.com")} required autoComplete="email" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{t("Password")}</Label>
            <Link href="/forgot-password" className="text-xs text-brand hover:underline">{t("Forgot password?")}</Link>
          </div>
          <Input id="password" name="password" type="password" placeholder="••••••••" required autoComplete="current-password" />
        </div>
        <Button type="submit" className="w-full" size="lg" isLoading={pending}>
          {t("Sign in")}
        </Button>
      </form>
      <div className="mt-5">
        <OAuthButtons />
      </div>
    </AuthCard>
  );
}
