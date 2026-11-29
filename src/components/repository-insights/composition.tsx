import { Code2, Gauge, Scale } from "lucide-react";
import type { CompositionAnalysis } from "@/lib/repo-insights";

export function CompositionPanel({ composition }: { composition: CompositionAnalysis }) {
  const metrics = [
    {
      label: "Diversity score",
      value: `${composition.diversityScore.toFixed(0)}%`,
      detail: "Simpson diversity across detected code",
      icon: Scale,
    },
    {
      label: "Effective stack",
      value: composition.effectiveLanguages.toFixed(1),
      detail: "Shannon-equivalent language count",
      icon: Code2,
    },
    {
      label: "Concentration",
      value: `${composition.dominantShare.toFixed(0)}%`,
      detail: composition.dominantLanguage
        ? `${composition.dominantLanguage} share of detected code`
        : "No language data available",
      icon: Gauge,
    },
  ];

  return (
    <section className="rounded-2xl border bg-background p-4 shadow-sm md:p-6">
      <div className="mb-2 flex items-center gap-2">
        <Code2 className="size-5" />
        <h2 className="text-xl font-bold">Composition signals</h2>
      </div>
      <p className="mb-5 text-sm text-muted-foreground">
        Derived concentration and diversity measures, not a copy of GitHub&apos;s language chart
      </p>
      <div className="space-y-3">
        {metrics.map(({ label, value, detail, icon: Icon }) => (
          <article key={label} className="rounded-xl border bg-muted/25 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Icon className="size-4" />
                {label}
              </span>
              <strong className="text-2xl tabular-nums">{value}</strong>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
