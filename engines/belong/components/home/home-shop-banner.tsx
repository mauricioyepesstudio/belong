"use client";

/* eslint-disable @next/next/no-img-element */

const PIECES = ["a1", "a2", "a3", "a4"];

/** Home entry point to the storefront. Plain anchor: /drop is static HTML. */
export function HomeShopBanner() {
  const t = useT();
  return (
    <a
      href="/drop"
      className="focus-ring block overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-600 to-cyan-500 p-5 transition-transform hover:-translate-y-0.5"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-white/80">{t("BELONG Shop")}</p>
      <p className="mt-1 text-2xl font-bold text-white">{t("Wear what you stand for.")}</p>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {PIECES.map((piece) => (
          <img
            key={piece}
            src={`/drop/${piece}.webp`}
            alt=""
            loading="lazy"
            className="aspect-square w-full rounded-2xl bg-black/20 object-contain"
          />
        ))}
      </div>
      <span className="mt-4 inline-block rounded-full bg-white px-5 py-2 text-sm font-semibold text-violet-700">
        {t("Shop now")}
      </span>
    </a>
  );
}import { useT } from "@/components/i18n/language";

