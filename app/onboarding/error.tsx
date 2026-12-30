"use client";

import { useT } from "@/components/i18n/language";
import { ErrorFallback } from "@/components/error/error-fallback";

export default function OnboardingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  return (
    <ErrorFallback
      error={error}
      reset={reset}
      title={t("Setup could not be completed")}
    />
  );
}
