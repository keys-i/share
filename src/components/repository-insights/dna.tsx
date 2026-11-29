import { Dna } from "lucide-react";
import { useId, useState } from "react";
import type { RepositoryDna } from "@/lib/repo-insights";

export function DnaPanel({ dna }: { dna: RepositoryDna }) {
  const titleId = useId();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = dna.axes[selectedIndex];

  return (
    <section className="rounded-2xl border bg-background p-4 shadow-sm md:p-6" aria-labelledby={titleId}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Dna className="size-5" />
            <h2 id={titleId} className="text-xl font-bold">
              Repository DNA
            </h2>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            A share.git structural fingerprint derived from responsibility distribution, not profile statistics
          </p>
        </div>
        <output className="rounded-lg border bg-muted/40 px-3 py-2 font-mono text-sm font-bold tracking-wide">
          {dna.fingerprint}
        </output>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {dna.axes.map((axis, index) => (
          <button
            key={axis.key}
            type="button"
            aria-pressed={selectedIndex === index}
            onClick={() => setSelectedIndex(index)}
            className="rounded-xl border bg-background p-3 text-left transition hover:-translate-y-0.5 hover:shadow-sm aria-pressed:border-primary aria-pressed:bg-primary/5"
          >
            <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {axis.label}
            </span>
            <strong className="mt-2 block text-2xl tabular-nums">{axis.score}%</strong>
          </button>
        ))}
      </div>

      {selected && (
        <div className="mt-4 rounded-xl border-l-4 border-l-primary bg-muted/30 p-4" aria-live="polite">
          <strong>{selected.label} signal</strong>
          <p className="mt-1 text-sm text-muted-foreground">{selected.detail}</p>
        </div>
      )}
    </section>
  );
}
