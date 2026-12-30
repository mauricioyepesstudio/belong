"use client";

import { useT } from "@/components/i18n/language";
import { ErrorFallback } from "@/components/error/error-fallback";

export default function CommunityDetailError({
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
      title={t("Could not load this community")}
    />
  );
}
