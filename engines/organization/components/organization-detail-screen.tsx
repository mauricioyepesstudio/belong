"use client";

import { useT } from "@/components/i18n/language";
import {
  joinOrganization,
  leaveOrganization,
} from "@/lib/actions/organizations";
import type { OrganizationDetail } from "@/lib/core/organizations";
import type { OrganizationInviteCandidate } from "@/engines/organization/data";
import { canAdminOrganization, canManageOrganization } from "@/lib/core/organizations";
import type { CopilotPanelData } from "@/engines/ai/data";
import { CopilotPanel } from "@/engines/ai/components/copilot-panel";
import {
  OrganizationAnalyticsTab,
  OrganizationEntityListTab,
  OrganizationImpactTab,
  OrganizationMembersTab,
  OrganizationOverviewTab,
  OrganizationProfileTab,
  OrganizationReputationTab,
  OrganizationSettingsTab,
} from "./organization-tabs";
import {
  Badge,
  Button,
  Card,
  CardContent,
  FeatureScreen,
  Tabs,
  useToast,
} from "@/systems/design-system";
import { ArrowLeft, Building2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type CurrentUser = {
  id: string;
  fullName: string | null;
};

export function OrganizationDetailScreen({
  data,
  copilot,
  currentUser,
  inviteCandidates,
}: {
  data: OrganizationDetail;
  copilot: CopilotPanelData;
  currentUser: CurrentUser;
  inviteCandidates: OrganizationInviteCandidate[];
}) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [tab, setTab] = useState("dashboard");
  const [isPending, startTransition] = useTransition();

  const {
    organization,
    owner,
    membership,
    members,
    communities,
    projects,
    missions,
    impact,
    analytics,
    reputation,
  } = data;

  const isMember = Boolean(membership);
  const isOwner = organization.owner_id === currentUser.id;
  const canManage = canManageOrganization(membership?.role);
  const canAdmin = canAdminOrganization(membership?.role);

  const handleJoin = () => {
    startTransition(async () => {
      const result = await joinOrganization(organization.id);
      if (result.error) toast(result.error, "error");
      else {
        toast(t("Joined organization"), "success");
        router.refresh();
      }
    });
  };

  const handleLeave = () => {
    startTransition(async () => {
      const result = await leaveOrganization(organization.id);
      if (result.error) toast(result.error, "error");
      else {
        toast(t("Left organization"), "success");
        router.push("/organizations");
      }
    });
  };

  const handleSettingsSaved = () => {
    router.refresh();
  };

  return (
    <FeatureScreen
      label={t("Organization")}
      title={organization.name}
      description={organization.description ?? undefined}
      action={
        <Link href="/organizations">
          <Button variant="ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {t("All organizations")}
          </Button>
        </Link>
      }
    >
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand/20 to-brand-secondary/10">
                <Building2 className="h-7 w-7 text-brand" aria-hidden />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {membership && (
                    <Badge variant={isOwner ? "brand" : "outline"} className="capitalize">
                      {membership.role}
                    </Badge>
                  )}
                  <Badge variant="outline">{reputation.reputationLevel}</Badge>
                </div>
                <p className="mt-2 text-caption text-fg-muted">
                  {analytics.memberCount}{" "}{t("members ·")}{" "}{analytics.projectCount}{" "}{t("projects ·")}{" "}
                  {analytics.communityCount}{" "}{t("communities ·")}{" "}{reputation.impactScore} impact
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {!isMember && (
                <Button disabled={isPending} onClick={handleJoin}>
                  {t("Join organization")}
                </Button>
              )}
              {isMember && !isOwner && (
                <Button variant="secondary" disabled={isPending} onClick={handleLeave}>
                  {t("Leave")}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {isMember && (
        <CopilotPanel
          contextType="organization"
          contextId={organization.id}
          slug={organization.slug}
          contextName={organization.name}
          canUse={copilot.canUse}
          canApply={copilot.canApply}
          recentActions={copilot.recentActions}
        />
      )}

      <div className="mt-6 overflow-x-auto">
        <Tabs
          tabs={[
            { id: "dashboard", label: t("Dashboard") },
            { id: "profile", label: t("Profile") },
            { id: "members", label: t("Members"), count: members.length },
            { id: "projects", label: t("Projects"), count: projects.length },
            { id: "communities", label: t("Communities"), count: communities.length },
            { id: "missions", label: t("Missions"), count: missions.length },
            { id: "impact", label: t("Impact") },
            { id: "reputation", label: t("Reputation") },
            { id: "analytics", label: t("Analytics") },
            { id: "settings", label: t("Settings") },
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === "dashboard" && <OrganizationOverviewTab analytics={analytics} />}

      {tab === "profile" && (
        <OrganizationProfileTab
          name={organization.name}
          description={organization.description}
          website={organization.website}
          logoUrl={organization.logo_url}
          slug={organization.slug}
          ownerName={owner.full_name}
          createdAt={organization.created_at}
        />
      )}

      {tab === "members" && (
        <OrganizationMembersTab
          organizationId={organization.id}
          members={members}
          inviteCandidates={inviteCandidates}
          currentUserId={currentUser.id}
          canManage={canManage}
          canAdmin={canAdmin}
          onChanged={handleSettingsSaved}
        />
      )}

      {tab === "projects" && (
        <OrganizationEntityListTab
          items={projects}
          emptyTitle="No projects yet"
          emptyDescription="Projects in this organization appear here."
          hrefPrefix="/projects"
        />
      )}

      {tab === "communities" && (
        <OrganizationEntityListTab
          items={communities}
          emptyTitle="No communities yet"
          emptyDescription="Communities owned by this organization appear here."
          hrefPrefix="/community"
        />
      )}

      {tab === "missions" && (
        <OrganizationEntityListTab
          items={missions}
          labelKey="title"
          emptyTitle="No missions yet"
          emptyDescription="Life missions linked to this organization appear here."
          hrefPrefix="/missions"
        />
      )}

      {tab === "impact" && <OrganizationImpactTab impact={impact} />}
      {tab === "reputation" && <OrganizationReputationTab reputation={reputation} />}
      {tab === "analytics" && <OrganizationAnalyticsTab analytics={analytics} />}

      {tab === "settings" && (
        <OrganizationSettingsTab
          organizationId={organization.id}
          name={organization.name}
          description={organization.description}
          website={organization.website}
          canAdmin={canAdmin}
          onSaved={handleSettingsSaved}
        />
      )}
    </FeatureScreen>
  );
}
