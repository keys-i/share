import { Activity, BookOpenCheck, Boxes, Code2, ShieldCheck, Trophy, Workflow } from "lucide-react";
import { useId } from "react";
import type { Achievement } from "@/lib/repo-insights";

const achievementIcons = {
  quality: ShieldCheck,
  delivery: Workflow,
  documentation: BookOpenCheck,
  architecture: Boxes,
  diversity: Code2,
  cadence: Activity,
} satisfies Record<Achievement["kind"], typeof Trophy>;

export function AchievementList({ achievements }: { achievements: Achievement[] }) {
  const titleId = useId();
  return (
    <section className="rounded-2xl border bg-background p-4 shadow-sm md:p-6" aria-labelledby={titleId}>
      <div className="mb-4 flex items-center gap-2">
        <Trophy className="size-5" />
        <h2 id={titleId} className="text-xl font-bold">
          Repository achievements
        </h2>
      </div>
      {achievements.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map(({ kind, title, detail }) => {
            const Icon = achievementIcons[kind];
            return (
              <article
                key={kind}
                className="flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100"
              >
                <span className="grid size-11 place-items-center rounded-full bg-amber-200 dark:bg-amber-900">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="text-xs opacity-75">{detail}</p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Derived achievements unlock from quality, delivery, documentation, architecture and activity signals
        </p>
      )}
    </section>
  );
}
