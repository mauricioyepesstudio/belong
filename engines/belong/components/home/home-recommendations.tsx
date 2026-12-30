"use client";

import { useT } from "@/components/i18n/language";
import type { OpportunityRecommendations, ScoredRecommendation } from "@/engines/opportunity";
import { confidenceVariant } from "@/engines/opportunity";
import { RecommendationDetailsDrawer } from "@/engines/opportunity/components/recommendation-details-drawer";
import { RecommendationExplanation } from "@/engines/opportunity/components/recommendation-explanation";
import { recommendationActionLabel } from "@/engines/opportunity/components/recommendation-action";
import { Avatar, Badge, Button } from "@/systems/design-system";
import { formatInitials } from "@/lib/format";
import {
  AnalyticsScreen,
  AnalyticsSource,
  trackClientEvent,
} from "@/systems/analytics";
import type {
  AnalyticsScreenName,
  AnalyticsSourceName,
} from "@/systems/analytics";
import {
  Building2,
  FolderKanban,
  Sparkles,
  Target,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { memo, useState } from "react";
import { cn } from "@/lib/utils";
import { GlassCard } from "../dashboard/primitives";
import { selectCompactRecommendations } from "@/engines/belong/home/recommendations";

const SECTIONS: Array<{
  key: keyof OpportunityRecommendations;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "people", title: "People you should meet", icon: UserPlus },
  { key: "projects", title: "Projects you could join", icon: FolderKanban },
  { key: "communities", title: "Communities you may like", icon: Users },
  {
    key: "organizations",
    title: "Organizations looking for your skills",
    icon: Building2,
  },
  { key: "missions", title: "Missions matching your interests", icon: Target },
];

function RecommendationCardComponent({
  item,
  onDetails,
  onAccept,
}: {
  item: ScoredRecommendation;
  onDetails: (item: ScoredRecommendation) => void;
  onAccept: (item: ScoredRecommendation) => void;
}) {
  const t = useT();
  const avatarUrl = item.meta?.avatarUrl ?? undefined;
  const actionHref = item.meta?.actionHref ?? item.href;
  const actionLabel = item.meta?.actionLabel ?? recommendationActionLabel(item.category);
  const actionHint = item.meta?.actionHint;

  return (
    <div className="rounded-2xl border border-border-subtle bg-white/[0.02] p-4 transition-colors hover:border-brand/30 hover:bg-brand/5">
      <div className="flex items-start gap-3">
        {item.category === "people" && (
          <Avatar
            src={avatarUrl}
            fallback={formatInitials(item.title)}
            size="sm"
            className="mt-0.5 shrink-0"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-fg-primary">{item.title}</p>
            <Badge variant="outline" className="text-micro">
              {item.score}%
            </Badge>
            <Badge
              variant={confidenceVariant(item.explanation.confidence)}
              className="text-micro capitalize"
            >
              {item.explanation.confidence}
            </Badge>
          </div>
          {item.subtitle && (
            <p className="mt-0.5 text-caption capitalize text-fg-muted">{item.subtitle}</p>
          )}

          <RecommendationExplanation item={item} className="mt-3" limit={3} />
          {actionHint && <p className="mt-3 text-xs text-brand">{actionHint}</p>}

          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => onDetails(item)}>
              {t("Details")}
            </Button>
            <Link
              href={actionHref}
              onClick={() => onAccept(item)}
              className={cn(
                "inline-flex h-8 items-center justify-center rounded-lg bg-brand px-3 text-xs font-medium text-white",
                "transition-colors hover:bg-brand/90"
              )}
            >
              {actionLabel}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const RecommendationCard = memo(RecommendationCardComponent);

export function HomeRecommendations({
  recommendations,
  compact = false,
  userId,
  heading = "Recommended for You",
  description = "Every match includes a compatibility score, confidence level, and explained reasons.",
  analyticsScreen = AnalyticsScreen.DASHBOARD,
  analyticsSource = AnalyticsSource.RECOMMENDATION_HOME,
}: {
  recommendations: OpportunityRecommendations;
  compact?: boolean;
  userId: string;
  heading?: string;
  description?: string;
  analyticsScreen?: AnalyticsScreenName;
  analyticsSource?: AnalyticsSourceName;
}) {
  const t = useT();
  const [selected, setSelected] = useState<ScoredRecommendation | null>(null);

  const openRecommendation = (item: ScoredRecommendation) => {
    void trackClientEvent({
      name: "recommendation_opened",
      userId,
      screen: analyticsScreen,
      source: analyticsSource,
      entityId: item.id,
      properties: { category: item.category },
    });
    setSelected(item);
  };

  const acceptRecommendation = (item: ScoredRecommendation) => {
    void trackClientEvent({
      name: "recommendation_accepted",
      userId,
      screen: analyticsScreen,
      source: analyticsSource,
      entityId: item.id,
      properties: { category: item.category },
    });
  };

  const allItems = SECTIONS.flatMap(({ key }) => recommendations[key]);
  const total = allItems.length;
  const displayItems = compact
    ? selectCompactRecommendations(recommendations)
    : null;

  if (total === 0) {
    return (
      <section aria-labelledby="home-recommendations-heading">
        <div className="mb-3">
          <p className="text-label">{t("Opportunity graph")}</p>
          <h2 id="home-recommendations-heading" className="text-heading mt-1 text-fg-primary">
            {heading}
          </h2>
        </div>
        <GlassCard className="px-6 py-8 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-brand" aria-hidden />
          <p className="mt-3 text-body text-fg-secondary">
            {t("Add skills and interests in Settings to unlock compatibility-based recommendations.")}
          </p>
          <Link
            href="/settings?tab=profile"
            className="mt-4 inline-flex text-sm font-medium text-brand hover:underline"
          >
            {t("Complete compatibility profile")}
          </Link>
        </GlassCard>
      </section>
    );
  }

  return (
    <>
      <section aria-labelledby="home-recommendations-heading">
        <div className="mb-4">
          <p className="text-label">{t("Opportunity graph")}</p>
          <h2 id="home-recommendations-heading" className="text-heading mt-1 text-fg-primary">
            {heading}
          </h2>
          {!compact && (
            <p className="mt-1 text-caption text-fg-muted">
              {description}
            </p>
          )}
        </div>

        {compact && displayItems ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {displayItems.map((item, index) => (
              <div
                key={`${item.category}-${item.id}`}
                className={index === displayItems.length - 1 && displayItems.length % 2 === 1 ? "sm:col-span-2" : undefined}
              >
                <RecommendationCard
                  item={item}
                  onDetails={openRecommendation}
                  onAccept={acceptRecommendation}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {SECTIONS.map(({ key, title, icon: Icon }) => {
              const items = recommendations[key];
              if (items.length === 0) return null;

              return (
                <div key={key}>
                  <div className="mb-3 flex items-center gap-2">
                    <Icon className="h-4 w-4 text-brand" aria-hidden />
                    <h3 className="text-sm font-semibold text-fg-primary">{t(title)}</h3>
                    <Badge variant="outline" className="text-micro">
                      {items.length}
                    </Badge>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {items.map((item) => (
                      <RecommendationCard
                        key={`${item.category}-${item.id}`}
                        item={item}
                        onDetails={openRecommendation}
                onAccept={acceptRecommendation}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <RecommendationDetailsDrawer
        item={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
