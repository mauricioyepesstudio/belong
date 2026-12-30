"use client";

import { useT } from "@/components/i18n/language";
import { Button } from "@/components/ui";
import { toUserErrorMessage } from "@/lib/errors/user-message";
import Link from "next/link";

type ErrorFallbackProps = {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
};

export function ErrorFallback({ error, reset, title = "Something went wrong" }: ErrorFallbackProps) {
  const t = useT();
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-error/10 border border-error/20">
        <span className="text-2xl" aria-hidden>!</span>
      </div>
      <h2 className="mt-6 text-heading text-fg-primary">{title}</h2>
      <p className="mt-2 max-w-md text-body">
        {toUserErrorMessage(error, "An unexpected error occurred. Please try again.")}
      </p>
      <div className="mt-8 flex gap-3">
        <Button onClick={reset}>{t("Try again")}</Button>
        <Link href="/dashboard">
          <Button variant="secondary">{t("Go home")}</Button>
        </Link>
      </div>
    </div>
  );
}
