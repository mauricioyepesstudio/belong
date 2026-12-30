"use client";

import { useT } from "@/components/i18n/language";
import { AuthCard } from "@/components/auth/auth-card";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { Button, ErrorMessage, Input, Label } from "@/components/ui";
import { signUpWithEmail } from "@/lib/actions/auth";
import {
  ANALYTICS_ANONYMOUS_USER_ID,
  AnalyticsScreen,
  AnalyticsSource,
  trackClientEvent,
} from "@/systems/analytics";
import Link from "next/link";
import { useState, useTransition } from "react";

export default function RegisterForm() {
  const t = useT();
  const [error, setError] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [pending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    setError("");
    setEmailSent(false);
    const fullName = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    startTransition(async () => {
      await trackClientEvent({
        name: "signup_started",
        userId: ANALYTICS_ANONYMOUS_USER_ID,
        screen: AnalyticsScreen.REGISTER,
        source: AnalyticsSource.AUTH_REGISTER_FORM,
      });
      const result = await signUpWithEmail(email, password, fullName);
      if (result?.error) {
        setError(result.error);
        return;
      }
      if (result?.needsEmailConfirmation) {
        setPendingEmail(email);
        setEmailSent(true);
      }
    });
  };

  if (emailSent) {
    return (
      <AuthCard
        title={t("Check your email")}
        description={`We sent a confirmation link to ${pendingEmail}. Click it to activate your account, then sign in to continue.`}
        footer={
          <>
            {t("Already confirmed?")}{" "}
            <Link href="/login" className="text-brand hover:underline">{t("Sign in")}</Link>
          </>
        }
      >
        <p className="text-body text-fg-secondary">
          {t("After confirming, you'll complete a short onboarding to personalize BELONG for your goals.")}
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t("Join BELONG")}
      description={t("Start building meaningful connections today.")}
      footer={
        <>
          {t("Already have an account?")}{" "}
          <Link href="/login" className="text-brand hover:underline">{t("Sign in")}</Link>
        </>
      }
    >
      <form action={handleSubmit} className="space-y-5">
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <div className="space-y-2">
          <Label htmlFor="name">{t("Full name")}</Label>
          <Input id="name" name="name" type="text" placeholder={t("Your name")} required autoComplete="name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">{t("Email")}</Label>
          <Input id="email" name="email" type="email" placeholder={t("you@example.com")} required autoComplete="email" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">{t("Password")}</Label>
          <Input id="password" name="password" type="password" placeholder="••••••••" required autoComplete="new-password" minLength={8} />
        </div>
        <Button type="submit" className="w-full" size="lg" isLoading={pending}>
          {t("Create account")}
        </Button>
      </form>
      <div className="mt-5">
        <OAuthButtons />
      </div>
    </AuthCard>
  );
}
