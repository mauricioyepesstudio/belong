"use client";

import { useT } from "@/components/i18n/language";
import { joinCommunity } from "@/lib/actions/communities";
import { createCustomDailyMission } from "@/lib/actions/mission-engine";
import { createProject } from "@/lib/actions/projects";
import type { DiscoverCommunity } from "@/engines/core/types";
import type { UserCommunity } from "@/lib/core";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Label,
  Modal,
  SearchField,
  Textarea,
  useToast,
} from "@/systems/design-system";
import { Compass, FolderKanban, Plus, Users, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

type DashboardActionsProps = {
  joinedCommunities: UserCommunity[];
  discoverCommunities: DiscoverCommunity[];
  missionOpen: boolean;
  onMissionOpenChange: (open: boolean) => void;
  projectOpen: boolean;
  onProjectOpenChange: (open: boolean) => void;
  communityOpen: boolean;
  onCommunityOpenChange: (open: boolean) => void;
  showButtons?: boolean;
};

export function DashboardActions({
  joinedCommunities,
  discoverCommunities,
  missionOpen,
  onMissionOpenChange,
  projectOpen,
  onProjectOpenChange,
  communityOpen,
  onCommunityOpenChange,
  showButtons = true,
}: DashboardActionsProps) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [communityQuery, setCommunityQuery] = useState("");

  const filteredCommunities = useMemo(() => {
    if (!communityQuery.trim()) return discoverCommunities;
    const q = communityQuery.toLowerCase();
    return discoverCommunities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.tag?.toLowerCase().includes(q) ?? false) ||
        (c.description?.toLowerCase().includes(q) ?? false)
    );
  }, [communityQuery, discoverCommunities]);

  const handleCreateMission = (formData: FormData) => {
    startTransition(async () => {
      const result = await createCustomDailyMission({
        title: formData.get("title") as string,
        description: (formData.get("description") as string) || undefined,
      });
      if (result.error) toast(result.error, "error");
      else {
        toast(t("Mission created"), "success");
        onMissionOpenChange(false);
        router.refresh();
      }
    });
  };

  const handleCreateProject = (formData: FormData) => {
    startTransition(async () => {
      const result = await createProject({
        name: formData.get("name") as string,
        communityId: formData.get("communityId") as string,
        description: (formData.get("description") as string) || undefined,
        deadline: (formData.get("deadline") as string) || undefined,
      });
      if (result.error) toast(result.error, "error");
      else {
        toast(t("Project created"), "success");
        onProjectOpenChange(false);
        if (result.id) router.push(`/projects/${result.id}`);
        else router.refresh();
      }
    });
  };

  const handleJoinCommunity = (communityId: string) => {
    startTransition(async () => {
      const result = await joinCommunity(communityId);
      if (result.error) toast(result.error, "error");
      else if (result.url) window.location.href = result.url;
      else {
        toast(t("Joined community"), "success");
        onCommunityOpenChange(false);
        router.refresh();
      }
    });
  };

  return (
    <>
      {showButtons && (
      <div className="flex flex-wrap gap-3">
        <Button
          variant="brand"
          className="rounded-2xl"
          onClick={() => onMissionOpenChange(true)}
        >
          <Plus className="h-4 w-4" aria-hidden />
          {t("New Mission")}
        </Button>
        <Button
          variant="outline"
          className="rounded-2xl"
          disabled={joinedCommunities.length === 0}
          onClick={() => onProjectOpenChange(true)}
        >
          <FolderKanban className="h-4 w-4" aria-hidden />
          {t("New Project")}
        </Button>
        <Button
          variant="outline"
          className="rounded-2xl"
          onClick={() => onCommunityOpenChange(true)}
        >
          <Compass className="h-4 w-4" aria-hidden />
          {t("Join Community")}
        </Button>
      </div>
      )}

      <Modal open={missionOpen} onClose={() => onMissionOpenChange(false)} title={t("New mission")}>
        <form action={handleCreateMission} className="space-y-4">
          <div>
            <Label htmlFor="mission-title">{t("Title")}</Label>
            <Input id="mission-title" name="title" required placeholder={t("What will you accomplish today?")} />
          </div>
          <div>
            <Label htmlFor="mission-description">{t("Description (optional)")}</Label>
            <Textarea
              id="mission-description"
              name="description"
              placeholder={t("Add details about this mission")}
              rows={3}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onMissionOpenChange(false)}>
              {t("Cancel")}
            </Button>
            <Button type="submit" variant="brand" disabled={isPending}>
              <Zap className="h-4 w-4" aria-hidden />
              {t("Create mission")}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={projectOpen} onClose={() => onProjectOpenChange(false)} title={t("New project")}>
        {joinedCommunities.length === 0 ? (
          <div className="space-y-4">
            <EmptyState
              icon={FolderKanban}
              title={t("Join a community first")}
              description={t("Projects belong to communities. Join a community before creating a project.")}
              action={{
                label: t("Browse communities"),
                onClick: () => {
                  onProjectOpenChange(false);
                  onCommunityOpenChange(true);
                },
              }}
              className="border-0 bg-transparent py-4"
            />
          </div>
        ) : (
          <form action={handleCreateProject} className="space-y-4">
            <div>
              <Label htmlFor="project-community">{t("Community")}</Label>
              <select
                id="project-community"
                name="communityId"
                required
                className="mt-1 flex h-10 w-full rounded-xl border border-border-subtle bg-bg-surface px-3 text-sm text-fg-primary"
              >
                {joinedCommunities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="project-name">{t("Name")}</Label>
              <Input id="project-name" name="name" required placeholder={t("My project")} />
            </div>
            <div>
              <Label htmlFor="project-description">{t("Description (optional)")}</Label>
              <Textarea
                id="project-description"
                name="description"
                placeholder={t("What are you building?")}
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="project-deadline">{t("Deadline (optional)")}</Label>
              <Input
                id="project-deadline"
                name="deadline"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => onProjectOpenChange(false)}>
                {t("Cancel")}
              </Button>
              <Button type="submit" variant="brand" disabled={isPending}>
                {t("Create project")}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={communityOpen}
        onClose={() => onCommunityOpenChange(false)}
        title={t("Join community")}
      >
        <div className="space-y-4">
          <SearchField
            value={communityQuery}
            onChange={setCommunityQuery}
            placeholder={t("Search communities...")}
            aria-label={t("Search communities")}
          />

          {filteredCommunities.length === 0 ? (
            <EmptyState
              icon={Users}
              title={discoverCommunities.length === 0 ? t("No communities to join") : t("No matches found")}
              description={
                discoverCommunities.length === 0
                  ? t("You have joined all available communities, or none exist yet. Create one from the Community page.")
                  : t("Try a different search term.")
              }
              action={
                discoverCommunities.length === 0
                  ? {
                      label: t("Create a community"),
                      onClick: () => {
                        onCommunityOpenChange(false);
                        router.push("/community");
                      },
                    }
                  : undefined
              }
              className="border-0 bg-transparent py-8"
            />
          ) : (
            <ul className="max-h-80 space-y-2 overflow-y-auto">
              {filteredCommunities.map((community) => (
                <li
                  key={community.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-fg-primary">{community.name}</p>
                      {community.tag && <Badge variant="outline">{community.tag}</Badge>}
                      {community.is_paid && <Badge variant="brand">{t("Paid")}</Badge>}
                    </div>
                    {community.description && (
                      <p className="mt-1 text-caption line-clamp-2">{community.description}</p>
                    )}
                    <p className="mt-2 text-micro text-fg-faint">
                      {community.memberCount} member{community.memberCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="brand"
                    className="shrink-0 rounded-xl"
                    disabled={isPending}
                    onClick={() => handleJoinCommunity(community.id)}
                  >
                    {t("Join")}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Modal>
    </>
  );
}
