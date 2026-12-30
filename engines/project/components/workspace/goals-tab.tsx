"use client";

import { useT } from "@/components/i18n/language";
import type { ProjectGoal } from "@/lib/core/project-workspace";
import { createProjectGoal, updateProjectGoalProgress } from "@/lib/actions/project-workspace";
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  Label,
  ProgressBar,
  useToast,
} from "@/systems/design-system";
import { Target } from "lucide-react";
import { useRef, useState, useTransition } from "react";

function GoalList({
  items,
  label,
  isMember,
  isPending,
  onBumpProgress,
}: {
  items: ProjectGoal[];
  label: string;
  isMember: boolean;
  isPending: boolean;
  onBumpProgress: (goalId: string, current: number) => void;
}) {
  const t = useT();
  return (
    <div>
      <h3 className="mb-3 text-sm font-medium text-fg-muted">{label}</h3>
      {items.length === 0 ? (
        <p className="text-caption">{t("No")}{" "}{label.toLowerCase()} yet.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((goal) => (
            <li key={goal.id} className="rounded-xl border border-border-subtle p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-fg-primary">{goal.title}</p>
                <Badge variant={goal.status === "completed" ? "success" : "outline"}>
                  {goal.progressPercent}%
                </Badge>
              </div>
              <ProgressBar value={goal.progressPercent} className="mt-3" />
              {isMember && goal.status !== "completed" && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="mt-3"
                  disabled={isPending}
                  onClick={() => onBumpProgress(goal.id, goal.progressPercent)}
                >
                  {t("+25% progress")}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ProjectGoalsTab({
  projectId,
  goals: initialGoals,
  isMember,
}: {
  projectId: string;
  goals: ProjectGoal[];
  isMember: boolean;
}) {
  const t = useT();
  const { toast } = useToast();
  const [goals, setGoals] = useState(initialGoals);
  const [title, setTitle] = useState("");
  const [goalType, setGoalType] = useState<"weekly" | "quarterly">("weekly");
  const [isPending, startTransition] = useTransition();
  const pendingProgress = useRef(new Set<string>());
  const creatingGoal = useRef(false);

  const weekly = goals.filter((g) => g.goalType === "weekly");
  const quarterly = goals.filter((g) => g.goalType === "quarterly");

  const handleCreate = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle || creatingGoal.current) return;
    creatingGoal.current = true;
    startTransition(async () => {
      try {
        const result = await createProjectGoal(projectId, { title: trimmedTitle, goalType });
        if (result.error) {
          toast(result.error, "error");
          return;
        }
        toast(t("Goal created"), "success");
        setTitle("");
        window.location.reload();
      } catch {
        toast(t("Goal creation could not be confirmed. Refresh before trying again."), "error");
      } finally {
        creatingGoal.current = false;
      }
    });
  };

  const bumpProgress = (goalId: string, current: number) => {
    if (pendingProgress.current.has(goalId)) return;
    pendingProgress.current.add(goalId);
    const next = Math.min(100, current + 25);
    startTransition(async () => {
      try {
        const result = await updateProjectGoalProgress(goalId, next);
        if (result.error) {
          toast(result.error, "error");
          return;
        }
        setGoals((prev) =>
          prev.map((g) =>
            g.id === goalId
              ? { ...g, progressPercent: next, status: next === 100 ? "completed" : "active" }
              : g
          )
        );
      } catch {
        toast(t("Goal progress could not be confirmed. Refresh before trying again."), "error");
      } finally {
        pendingProgress.current.delete(goalId);
      }
    });
  };

  if (!isMember) {
    return (
      <EmptyState
        icon={Target}
        title={t("Join to set goals")}
        description={t("Track weekly and quarterly goals for this project.")}
        className="mt-6 py-10"
      />
    );
  }

  return (
    <div className="mt-6 space-y-6">
      <Card>
        <CardContent className="flex flex-wrap items-end gap-3 pt-6">
          <div className="min-w-[180px] flex-1">
            <Label htmlFor="goal-title">{t("New goal")}</Label>
            <Input
              id="goal-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("Goal title")}
              disabled={isPending}
            />
          </div>
          <select
            className="rounded-lg border border-border-subtle bg-bg-base px-3 py-2 text-sm"
            value={goalType}
            onChange={(e) => setGoalType(e.target.value as "weekly" | "quarterly")}
          >
            <option value="weekly">{t("Weekly")}</option>
            <option value="quarterly">{t("Quarterly")}</option>
          </select>
          <Button disabled={isPending || !title.trim()} onClick={handleCreate}>
            {t("Add goal")}
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <GoalList
          items={weekly}
          label={t("Weekly goals")}
          isMember={isMember}
          isPending={isPending}
          onBumpProgress={bumpProgress}
        />
        <GoalList
          items={quarterly}
          label={t("Quarter goals")}
          isMember={isMember}
          isPending={isPending}
          onBumpProgress={bumpProgress}
        />
      </div>
    </div>
  );
}
