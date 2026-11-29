import { Check, Clipboard, Download, FileText } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  type ArchitectureLayer,
  type CompositionAnalysis,
  createReadmeSummary,
  type ReadmeFormat,
  type ReadmeOptions,
  type RepositoryDna,
  type TreeStats,
} from "@/lib/repo-insights";
import type { RepoInfo } from "@/lib/types/github";

const sectionLabels = {
  structure: "Architecture",
  composition: "Code composition",
  activity: "Activity cadence",
} satisfies Record<keyof Omit<ReadmeOptions, "format">, string>;

const formatChoices: ReadonlyArray<{ value: ReadmeFormat; label: string; detail: string; sample: string[] }> = [
  {
    value: "compact",
    label: "Pocket card",
    detail: "A small signature for profile READMEs",
    sample: ["██████", "██  ██"],
  },
  {
    value: "detailed",
    label: "Field guide",
    detail: "A readable tour of structure and signals",
    sample: ["████████", "██████", "████"],
  },
  {
    value: "showcase",
    label: "Showcase card",
    detail: "A bold visual block for project pages",
    sample: ["████████", "█  ◆  █", "████████"],
  },
];

export function ReadmeStudio({
  repo,
  architecture,
  treeStats,
  composition,
  streak,
  dna,
  truncated,
}: {
  repo: RepoInfo;
  architecture: ArchitectureLayer[];
  treeStats: TreeStats;
  composition: CompositionAnalysis;
  streak: { activeDays: number; current: number; longest: number };
  dna: RepositoryDna;
  truncated: boolean;
}) {
  const [format, setFormat] = useState<ReadmeFormat>("detailed");
  const [sections, setSections] = useState({ structure: true, composition: true, activity: true });
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const markdown = useMemo(
    () =>
      createReadmeSummary(repo, architecture, treeStats, composition, streak, dna, truncated, {
        format,
        ...sections,
      }),
    [repo, architecture, treeStats, composition, streak, dna, truncated, format, sections],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("error");
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${repo.name}-analysis.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="overflow-hidden rounded-[2rem] border-2 bg-violet-50 shadow-[6px_6px_0_0_currentColor] dark:bg-violet-950/20">
      <div className="border-b-2 bg-violet-200/70 p-4 dark:bg-violet-900/40 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="-rotate-3 rounded-xl border-2 border-violet-600 bg-white p-2 text-violet-700 shadow-[2px_2px_0_0_currentColor] dark:bg-violet-950 dark:text-violet-200">
                <FileText className="size-5" />
              </span>
              <h2 className="text-xl font-black tracking-tight">README studio</h2>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Mix repository signals into a portable README card with no external services or tracking pixels
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              className="rounded-xl border-2 shadow-[2px_2px_0_0_currentColor]"
              variant="outline"
              onClick={() => void copy()}
            >
              {copyState === "copied" ? <Check /> : <Clipboard />}
              {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy Markdown"}
            </Button>
            <Button
              className="rounded-xl border-2 shadow-[2px_2px_0_0_currentColor]"
              variant="outline"
              onClick={download}
            >
              <Download /> Download
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-4 md:p-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-5">
          <fieldset>
            <legend className="mb-3 text-sm font-black">Pick a card shape</legend>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {formatChoices.map((choice, index) => (
                <label
                  key={choice.value}
                  className={`grid cursor-pointer grid-cols-[76px_1fr] items-center gap-3 rounded-2xl border-2 bg-background p-3 text-left transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_currentColor] ${
                    format === choice.value
                      ? "-rotate-1 border-violet-600 bg-violet-100 shadow-[4px_4px_0_0_currentColor] dark:bg-violet-950/60"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="readme-format"
                    value={choice.value}
                    checked={format === choice.value}
                    onChange={() => setFormat(choice.value)}
                    className="sr-only"
                  />
                  <span
                    className={`grid min-h-16 place-content-center rounded-xl border-2 font-mono text-[9px] leading-3 ${
                      index === 0
                        ? "border-sky-400 bg-sky-100 text-sky-700"
                        : index === 1
                          ? "border-amber-400 bg-amber-100 text-amber-700"
                          : "border-rose-400 bg-rose-100 text-rose-700"
                    }`}
                    aria-hidden="true"
                  >
                    {choice.sample.map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </span>
                  <span>
                    <strong className="block text-sm">{choice.label}</strong>
                    <span className="mt-1 block text-xs text-muted-foreground">{choice.detail}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-sm font-black">Choose what goes inside</legend>
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {(Object.keys(sectionLabels) as Array<keyof typeof sectionLabels>).map((section, index) => (
                <label
                  key={section}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border-2 bg-background p-3 text-sm font-bold transition hover:-translate-y-0.5"
                >
                  <input
                    type="checkbox"
                    checked={sections[section]}
                    onChange={(event) => setSections((current) => ({ ...current, [section]: event.target.checked }))}
                    className="peer sr-only"
                  />
                  <span
                    className={`grid size-7 place-items-center rounded-lg border-2 peer-checked:shadow-[2px_2px_0_0_currentColor] ${
                      index === 0
                        ? "border-sky-500 bg-sky-100"
                        : index === 1
                          ? "border-emerald-500 bg-emerald-100"
                          : "border-rose-500 bg-rose-100"
                    }`}
                    aria-hidden="true"
                  >
                    {sections[section] && <Check className="size-4 text-slate-900" />}
                  </span>
                  {sectionLabels[section]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="min-w-0 overflow-hidden rounded-[1.5rem] border-2 border-slate-700 bg-slate-950 text-slate-100 shadow-[5px_5px_0_0_#a78bfa]">
          <div className="flex items-center gap-2 border-b border-slate-700 bg-slate-900 px-4 py-3">
            <span className="size-2.5 rounded-full bg-rose-400" />
            <span className="size-2.5 rounded-full bg-amber-300" />
            <span className="size-2.5 rounded-full bg-emerald-400" />
            <span className="ms-2 text-xs font-bold text-slate-400">README.md · live preview</span>
          </div>
          <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap p-5 text-xs leading-6">{markdown}</pre>
        </div>
      </div>
    </section>
  );
}
