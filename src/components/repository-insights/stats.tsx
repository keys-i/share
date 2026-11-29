import { Activity, Boxes, GitCommit, Star, Users } from "lucide-react";
import { useId } from "react";
import type { Contributor, RepoInfo } from "@/lib/types/github";

const numberFormatter = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

export function StatDeck({
  repo,
  totalCommits,
  contributors,
  totalContributors,
  streak,
}: {
  repo: RepoInfo;
  totalCommits: number;
  contributors: Contributor[];
  totalContributors: number;
  streak: { activeDays: number; current: number; longest: number };
}) {
  const titleId = useId();
  const cards = [
    {
      label: "Stars",
      value: repo.stars ?? 0,
      note: `${repo.forks ?? 0} forks`,
      icon: Star,
      colour: "border-amber-400 bg-amber-50 dark:bg-amber-950/30",
    },
    {
      label: "Commits",
      value: totalCommits,
      note: `${streak.activeDays} active days sampled`,
      icon: GitCommit,
      colour: "border-sky-400 bg-sky-50 dark:bg-sky-950/30",
    },
    {
      label: "Contributors",
      value: totalContributors,
      note: contributors[0] ? `Top: ${contributors[0].login}` : "No contributor data",
      icon: Users,
      colour: "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30",
    },
    {
      label: "Recent streak",
      value: streak.current,
      note: `Best sampled streak: ${streak.longest} days`,
      icon: Activity,
      colour: "border-rose-400 bg-rose-50 dark:bg-rose-950/30",
    },
  ];

  return (
    <section aria-labelledby={titleId}>
      <div className="mb-3 flex items-center gap-2">
        <Boxes className="size-5" />
        <h2 id={titleId} className="text-xl font-bold">
          Repository stat deck
        </h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, note, icon: Icon, colour }) => (
          <article
            key={label}
            className={`relative min-h-44 overflow-hidden rounded-2xl border-2 p-5 shadow-[4px_4px_0_0_currentColor] ${colour}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
                <p className="mt-2 text-4xl font-black tabular-nums">{numberFormatter.format(value)}</p>
              </div>
              <span className="grid size-11 place-items-center rounded-full border bg-background/80">
                <Icon className="size-5" />
              </span>
            </div>
            <p className="absolute inset-x-5 bottom-5 text-xs text-muted-foreground">{note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
