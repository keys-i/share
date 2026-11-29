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
      code: "SHAPE",
      label: "Codebase shape",
      value: numberFormatter.format(treeStats.files),
      note: `${filesPerFolder.toFixed(1)} files per folder on average`,
      icon: FolderTree,
      colour: "border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100",
      iconColour: "bg-amber-300 text-amber-950",
    },
    {
      code: "GUARD",
      label: "Quality footprint",
      value: `${qualityShare.toFixed(1)}%`,
      note: `${qualityFiles} files under conventional quality roots`,
      icon: ShieldCheck,
      colour: "border-sky-500 bg-sky-100 text-sky-950 dark:bg-sky-950/50 dark:text-sky-100",
      iconColour: "bg-sky-300 text-sky-950",
    },
    {
      code: "SHIP",
      label: "Delivery surface",
      value: String(delivery?.items.length ?? 0),
      note: `${delivery?.stats.files ?? 0} automation and delivery files`,
      icon: Workflow,
      colour: "border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100",
      iconColour: "bg-emerald-300 text-emerald-950",
    },
    {
      code: "PULSE",
      label: "Activity cadence",
      value: String(streak.current),
      note: `${streak.activeDays} active days sampled · best run ${streak.longest}`,
      icon: Activity,
      colour: "border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100",
      iconColour: "bg-rose-300 text-rose-950",
    },
  ];

  return (
    <section aria-labelledby={titleId}>
      <div className="mb-4 flex items-center gap-3">
        <span className="rotate-3 rounded-xl border-2 bg-violet-200 p-2 text-violet-950 shadow-[2px_2px_0_0_currentColor]">
          <Boxes className="size-5" />
        </span>
        <div>
          <h2 id={titleId} className="text-xl font-black tracking-tight">
            Repository signal cards
          </h2>
          <p className="text-xs text-muted-foreground">Four derived signals you cannot read from stars and forks</p>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ code, label, value, note, icon: Icon, colour, iconColour }, index) => (
          <article
            key={label}
            className={`group relative min-h-52 overflow-hidden rounded-[1.75rem] border-2 p-5 shadow-[6px_6px_0_0_currentColor] transition hover:-translate-y-1 hover:-rotate-1 ${colour}`}
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <span className="rounded-full border border-current/40 bg-white/50 px-2.5 py-1 text-[10px] font-black tracking-wider dark:bg-black/20">
                #{String(index + 1).padStart(2, "0")} · {code}
              </span>
              <span className="text-xs font-black">signal card</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-black">{label}</p>
                <p className="mt-1 text-5xl font-black tabular-nums tracking-tighter">{value}</p>
              </div>
              <span
                className={`grid size-14 place-items-center rounded-full border-2 border-current shadow-[3px_3px_0_0_currentColor] transition group-hover:rotate-12 ${iconColour}`}
              >
                <Icon className="size-6" />
              </span>
            </div>
            <div className="absolute inset-x-5 bottom-5">
              <div className="mb-2 flex gap-1" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((pip) => (
                  <span key={pip} className="h-1.5 flex-1 rounded-full bg-current opacity-25" />
                ))}
              </div>
              <p className="text-xs font-semibold opacity-70">{note}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
