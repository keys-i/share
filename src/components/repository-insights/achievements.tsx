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

const achievementStyles = {
  quality: "border-sky-500 bg-sky-100 text-sky-950 dark:bg-sky-950/50 dark:text-sky-100",
  delivery: "border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100",
  documentation: "border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100",
  architecture: "border-violet-500 bg-violet-100 text-violet-950 dark:bg-violet-950/50 dark:text-violet-100",
  diversity: "border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100",
  cadence: "border-orange-500 bg-orange-100 text-orange-950 dark:bg-orange-950/50 dark:text-orange-100",
} satisfies Record<Achievement["kind"], string>;

export function AchievementList({ achievements }: { achievements: Achievement[] }) {
  const titleId = useId();
  return (
    <section
      className="rounded-[2rem] border-2 bg-background p-4 shadow-[6px_6px_0_0_currentColor] md:p-6"
      aria-labelledby={titleId}
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="-rotate-6 rounded-full border-2 border-amber-600 bg-amber-300 p-2.5 text-amber-950 shadow-[2px_2px_0_0_currentColor]">
          <Trophy className="size-5" />
        </span>
        <div>
          <h2 id={titleId} className="text-xl font-black tracking-tight">
            Repository achievements
          </h2>
          <p className="text-xs text-muted-foreground">Badges earned from the codebase itself</p>
        </div>
      </div>
      {achievements.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map(({ kind, title, detail }, index) => {
            const Icon = achievementIcons[kind];
            return (
              <article
                key={kind}
                className={`group relative flex min-h-32 items-center gap-4 overflow-hidden rounded-[1.5rem] border-2 p-4 shadow-[4px_4px_0_0_currentColor] transition hover:-translate-y-1 hover:rotate-1 ${achievementStyles[kind]}`}
              >
                <span className="grid size-14 shrink-0 place-items-center rounded-full border-2 border-current bg-white/60 shadow-[2px_2px_0_0_currentColor] transition group-hover:-rotate-12 dark:bg-black/20">
                  <Icon className="size-6" />
                </span>
                <div>
                  <span className="text-[10px] font-black tracking-wider opacity-60">
                    BADGE {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1 font-black">{title}</h3>
                  <p className="mt-1 text-xs opacity-75">{detail}</p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="rounded-2xl border-2 border-dashed bg-amber-50 p-6 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
          Add quality, delivery, documentation, architecture or activity signals to unlock repository badges
        </p>
      )}
    </section>
  );
}
