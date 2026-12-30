"use client";

import { useT } from "@/components/i18n/language";
import { AuthCard } from "@/components/auth/auth-card";
import { Button, ErrorMessage, Input, Label } from "@/components/ui";
import { resetPassword } from "@/lib/actions/auth";
import Link from "next/link";
import { useState, useTransition } from "react";

export default function ForgotPasswordForm() {
  const t = useT();
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    setError("");
    const email = formData.get("email") as string;

    startTransition(async () => {
      const result = await resetPassword(email);
      if (result.error) {
        setError(result.error);
      } else {
        setSent(true);
      }
    });
  };

  if (sent) {
    return (
      <AuthCard
        title={t("Check your email")}
        description={t("We sent a password reset link to your email address.")}
        footer={
          <Link href="/login" className="text-brand hover:underline">{t("Back to sign in")}</Link>
        }
      >
        <p className="text-sm text-fg-muted leading-relaxed">
          {t("Did not receive it? Check your spam folder or")}{" "}
          <button type="button" onClick={() => setSent(false)} className="text-brand hover:underline">
            {t("try again")}
          </button>
          .
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t("Reset password")}
      description={t("Enter your email and we will send you a reset link.")}
      footer={
        <>
          {t("Remember your password?")}{" "}
          <Link href="/login" className="text-brand hover:underline">{t("Sign in")}</Link>
        </>
      }
    >
      <form action={handleSubmit} className="space-y-5">
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <div className="space-y-2">
          <Label htmlFor="email">{t("Email")}</Label>
          <Input id="email" name="email" type="email" placeholder={t("you@example.com")} required autoComplete="email" />
        </div>
        <Button type="submit" className="w-full" size="lg" isLoading={pending}>
          {t("Send reset link")}
        </Button>
      </form>
    </AuthCard>
  );
}
