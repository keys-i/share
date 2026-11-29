import { Code2, Gauge, Scale } from "lucide-react";
import type { CompositionAnalysis } from "@/lib/repo-insights";

export function CompositionPanel({ composition }: { composition: CompositionAnalysis }) {
  const metrics = [
    {
      label: "Diversity score",
      value: `${composition.diversityScore.toFixed(0)}%`,
      detail: "Simpson diversity across detected code",
      icon: Scale,
      progress: composition.diversityScore,
      colour: "border-violet-400 bg-violet-100 dark:bg-violet-950/40",
      bar: "bg-violet-500",
    },
    {
      label: "Effective stack",
      value: composition.effectiveLanguages.toFixed(1),
      detail: "Shannon-equivalent language count",
      icon: Code2,
      progress: composition.detectedLanguages
        ? (composition.effectiveLanguages / composition.detectedLanguages) * 100
        : 0,
      colour: "border-sky-400 bg-sky-100 dark:bg-sky-950/40",
      bar: "bg-sky-500",
    },
    {
      label: "Concentration",
      value: `${composition.dominantShare.toFixed(0)}%`,
      detail: composition.dominantLanguage
        ? `${composition.dominantLanguage} share of detected code`
        : "No language data available",
      icon: Gauge,
      progress: composition.dominantShare,
      colour: "border-rose-400 bg-rose-100 dark:bg-rose-950/40",
      bar: "bg-rose-500",
    },
  ];

  return (
    <section className="rounded-[2rem] border-2 bg-background p-4 shadow-[6px_6px_0_0_currentColor] md:p-6">
      <div className="mb-2 flex items-center gap-3">
        <span className="rotate-3 rounded-xl border-2 border-sky-600 bg-sky-200 p-2 text-sky-950 shadow-[2px_2px_0_0_currentColor]">
          <Code2 className="size-5" />
        </span>
        <h2 className="text-xl font-black tracking-tight">Code mix</h2>
      </div>
      <p className="mb-5 mt-2 text-sm text-muted-foreground">
        A visual recipe of concentration and diversity, not a copy of GitHub&apos;s language chart
      </p>
      <div className="space-y-3">
        {metrics.map(({ label, value, detail, icon: Icon, progress, colour, bar }) => (
          <article key={label} className={`rounded-2xl border-2 p-4 ${colour}`}>
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-black">
                <span className="grid size-8 place-items-center rounded-full border bg-white/70 dark:bg-black/20">
                  <Icon className="size-4" />
                </span>
                {label}
              </span>
              <strong className="text-2xl font-black tabular-nums">{value}</strong>
            </div>
            <div
              className="mt-3 h-3 overflow-hidden rounded-full border bg-white/70 dark:bg-black/20"
              aria-hidden="true"
            >
              <div className={`h-full rounded-full ${bar}`} style={{ width: `${Math.min(100, progress)}%` }} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
