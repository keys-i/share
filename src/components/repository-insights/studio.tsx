import { Check, Clipboard, Download, FileText } from "lucide-react";
import { useId, useMemo, useState } from "react";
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
  const formatId = useId();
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
    <section className="rounded-2xl border bg-background p-4 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="size-5" />
            <h2 className="text-xl font-bold">README studio</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Build portable repository analysis without external card services or tracking pixels
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void copy()}>
            {copyState === "copied" ? <Check /> : <Clipboard />}
            {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy Markdown"}
          </Button>
          <Button variant="outline" onClick={download}>
            <Download /> Download
          </Button>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[0.6fr_1.4fr]">
        <div className="space-y-5 rounded-xl border bg-muted/20 p-4">
          <label className="block text-sm font-semibold" htmlFor={formatId}>
            Layout
          </label>
          <select
            id={formatId}
            value={format}
            onChange={(event) => setFormat(event.target.value as ReadmeFormat)}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          >
            <option value="compact">Compact signature</option>
            <option value="detailed">Detailed analysis</option>
            <option value="showcase">Showcase card</option>
          </select>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Sections</legend>
            <div className="space-y-2">
              {(Object.keys(sectionLabels) as Array<keyof typeof sectionLabels>).map((section) => (
                <label key={section} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={sections[section]}
                    onChange={(event) => setSections((current) => ({ ...current, [section]: event.target.checked }))}
                    className="size-4 accent-primary"
                  />
                  {sectionLabels[section]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="min-w-0 overflow-hidden rounded-xl border bg-slate-950 text-slate-100">
          <div className="border-b border-slate-800 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Generated Markdown
          </div>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap p-4 text-xs leading-6">{markdown}</pre>
        </div>
      </div>
    </section>
  );
}
