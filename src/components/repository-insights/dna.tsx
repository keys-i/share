import { Dna } from "lucide-react";
import { useId, useState } from "react";
import type { RepositoryDna } from "@/lib/repo-insights";

const axisStyles = [
  "border-sky-500 bg-sky-100 text-sky-950 dark:bg-sky-950/50 dark:text-sky-100",
  "border-violet-500 bg-violet-100 text-violet-950 dark:bg-violet-950/50 dark:text-violet-100",
  "border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100",
  "border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100",
  "border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100",
  "border-orange-500 bg-orange-100 text-orange-950 dark:bg-orange-950/50 dark:text-orange-100",
] as const;

export function DnaPanel({ dna }: { dna: RepositoryDna }) {
  const titleId = useId();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = dna.axes[selectedIndex];

  return (
    <section
      className="rounded-[2rem] border-2 bg-background p-4 shadow-[6px_6px_0_0_currentColor] md:p-6"
      aria-labelledby={titleId}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="-rotate-3 rounded-xl border-2 border-violet-600 bg-violet-200 p-2 text-violet-950 shadow-[2px_2px_0_0_currentColor]">
              <Dna className="size-5" />
            </span>
            <h2 id={titleId} className="text-xl font-black tracking-tight">
              Repository DNA
            </h2>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Six structural traits derived from how the repository is organised, not profile statistics
          </p>
        </div>
        <output className="rotate-1 rounded-xl border-2 bg-violet-100 px-4 py-2 font-mono text-sm font-black tracking-wide text-violet-950 shadow-[3px_3px_0_0_currentColor] dark:bg-violet-950 dark:text-violet-100">
          {dna.fingerprint}
        </output>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {dna.axes.map((axis, index) => (
          <button
            key={axis.key}
            type="button"
            aria-pressed={selectedIndex === index}
            onClick={() => setSelectedIndex(index)}
            className={`group rounded-2xl border-2 p-3 text-left transition hover:-translate-y-1 hover:rotate-1 aria-pressed:-rotate-1 aria-pressed:shadow-[4px_4px_0_0_currentColor] ${axisStyles[index]}`}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-xs font-black">{axis.label}</span>
              <span className="grid size-7 place-items-center rounded-full border-2 border-current bg-white/60 font-mono text-xs font-black dark:bg-black/20">
                {axis.code}
              </span>
            </span>
            <strong className="mt-3 block text-3xl font-black tabular-nums">{axis.score}%</strong>
            <span className="mt-2 block h-2 overflow-hidden rounded-full border border-current/40 bg-white/60 dark:bg-black/20">
              <span className="block h-full bg-current" style={{ width: `${axis.score}%` }} />
            </span>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className={`mt-4 rounded-2xl border-2 p-4 shadow-[3px_3px_0_0_currentColor] ${axisStyles[selectedIndex]}`}
          aria-live="polite"
        >
          <strong>{selected.label} signal</strong>
          <p className="mt-1 text-sm opacity-75">{selected.detail}</p>
        </div>
      )}
    </section>
  );
}
