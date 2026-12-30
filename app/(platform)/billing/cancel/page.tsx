import { getT } from "@/lib/i18n/server";
import { Button, Card, CardContent, FeatureScreen } from "@/systems/design-system";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Payment canceled" };

export default async function BillingCancelPage() {
  const t = await getT();
  return (
    <FeatureScreen
      label={t("Billing")}
      title={t("Payment canceled")}
      description={t("No charges were made. You can try again anytime.")}
    >
      <Card className="mx-auto max-w-md">
        <CardContent className="flex flex-col items-center py-12 text-center">
          <p className="text-lg font-semibold text-fg-primary">{t("Checkout canceled")}</p>
          <p className="mt-2 text-sm text-fg-muted">
            {t("Your payment was not completed. Return when you are ready.")}
          </p>
          <div className="mt-6 flex gap-3">
            <Link href="/pricing">
              <Button variant="brand">{t("View plans")}</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="secondary">{t("Go home")}</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </FeatureScreen>
  );
}
