import { Activity, Boxes, FolderTree, ShieldCheck, Workflow } from "lucide-react";
import { useId } from "react";
import type { ArchitectureLayer, TreeStats } from "@/lib/repo-insights";

const numberFormatter = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

export function StatDeck({
  architecture,
  treeStats,
  streak,
}: {
  architecture: ArchitectureLayer[];
  treeStats: TreeStats;
  streak: { activeDays: number; current: number; longest: number };
}) {
  const titleId = useId();
  const qualityFiles = architecture.find(({ name }) => name === "Quality")?.stats.files ?? 0;
  const delivery = architecture.find(({ name }) => name === "Delivery");
  const qualityShare = treeStats.files ? (qualityFiles / treeStats.files) * 100 : 0;
  const filesPerFolder = treeStats.folders ? treeStats.files / treeStats.folders : treeStats.files;
  const cards = [
    {
      label: "Codebase shape",
      value: numberFormatter.format(treeStats.files),
      note: `${filesPerFolder.toFixed(1)} files per folder on average`,
      icon: FolderTree,
      colour: "border-amber-400 bg-amber-50 dark:bg-amber-950/30",
    },
    {
      label: "Quality footprint",
      value: `${qualityShare.toFixed(1)}%`,
      note: `${qualityFiles} files under conventional quality roots`,
      icon: ShieldCheck,
      colour: "border-sky-400 bg-sky-50 dark:bg-sky-950/30",
    },
    {
      label: "Delivery surface",
      value: String(delivery?.items.length ?? 0),
      note: `${delivery?.stats.files ?? 0} automation and delivery files`,
      icon: Workflow,
      colour: "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30",
    },
    {
      label: "Activity cadence",
      value: String(streak.current),
      note: `${streak.activeDays} active days sampled · best run ${streak.longest}`,
      icon: Activity,
      colour: "border-rose-400 bg-rose-50 dark:bg-rose-950/30",
    },
  ];

  return (
    <section aria-labelledby={titleId}>
      <div className="mb-3 flex items-center gap-2">
        <Boxes className="size-5" />
        <h2 id={titleId} className="text-xl font-bold">
          Derived insight deck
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
                <p className="mt-2 text-4xl font-black tabular-nums">{value}</p>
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
