import { Activity, FileText, Images, Map as MapIcon } from "lucide-react";
import * as React from "react";
import {
  analyseComposition,
  buildAchievements,
  buildArchitecture,
  buildRepositoryDna,
  calculateActivityStreak,
  createReadmeSummary,
  summariseTree,
} from "@/lib/repo-insights";
import { AchievementList } from "./achievements";
import { ArchitecturePanel } from "./architecture";
import { CardStudio } from "./cards";
import { CompositionPanel } from "./composition";
import { DnaPanel } from "./dna";
import { InsightsHeader } from "./header";
import { StatDeck } from "./stats";
import { ReadmeStudio } from "./studio";
import type { RepositoryInsightsProps } from "./types";

type Workspace = "architecture" | "cards" | "readme" | "signals";

const workspaces = [
  {
    id: "architecture",
    label: "Architecture",
    detail: "Explore the system map",
    icon: MapIcon,
    colour: "border-sky-500 bg-sky-100 dark:bg-sky-950/50",
  },
  {
    id: "cards",
    label: "Card generator",
    detail: "Make downloadable SVGs",
    icon: Images,
    colour: "border-rose-500 bg-rose-100 dark:bg-rose-950/50",
  },
  {
    id: "readme",
    label: "README studio",
    detail: "Build and preview Markdown",
    icon: FileText,
    colour: "border-violet-500 bg-violet-100 dark:bg-violet-950/50",
  },
  {
    id: "signals",
    label: "Signals",
    detail: "Inspect DNA and code mix",
    icon: Activity,
    colour: "border-emerald-500 bg-emerald-100 dark:bg-emerald-950/50",
  },
] satisfies ReadonlyArray<{
  id: Workspace;
  label: string;
  detail: string;
  icon: typeof MapIcon;
  colour: string;
}>;

export function RepositoryInsights({
  repo,
  tree,
  treeTruncated,
  languages,
  recentCommits,
  isLoading,
  onOpenPath,
}: RepositoryInsightsProps) {
  const titleId = React.useId();
  const tabsId = React.useId();
  const architecture = React.useMemo(() => buildArchitecture(tree), [tree]);
  const treeStats = React.useMemo(() => summariseTree(tree), [tree]);
  const streak = React.useMemo(() => calculateActivityStreak(recentCommits), [recentCommits]);
  const composition = React.useMemo(() => analyseComposition(languages), [languages]);
  const dna = React.useMemo(() => buildRepositoryDna(architecture, treeStats), [architecture, treeStats]);
  const achievements = React.useMemo(
    () =>
      buildAchievements({
        architecture,
        treeStats,
        composition,
        currentStreak: streak.current,
      }),
    [architecture, treeStats, composition, streak.current],
  );
  const [workspace, setWorkspace] = React.useState<Workspace>("architecture");
  const [selectedLayer, setSelectedLayer] = React.useState(0);
  const [copyState, setCopyState] = React.useState<"idle" | "copied" | "error">("idle");

  const copyMarkdown = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(
        createReadmeSummary(repo, architecture, treeStats, composition, streak, dna, treeTruncated),
      );
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("error");
    }
  }, [repo, architecture, treeStats, composition, streak, dna, treeTruncated]);

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-6 p-3 md:p-6" aria-labelledby={titleId}>
      <InsightsHeader titleId={titleId} repo={repo} copyState={copyState} onCopy={() => void copyMarkdown()} />

      <section className="rounded-[2rem] border-2 bg-amber-50 p-3 shadow-[6px_6px_0_0_currentColor] dark:bg-amber-950/20 md:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <p className="text-sm font-black">Choose a play mode</p>
            <p className="text-xs text-muted-foreground">Every tool is one click away — no treasure hunt</p>
          </div>
          <span className="rotate-2 rounded-full border-2 bg-white px-3 py-1 text-xs font-black text-slate-900">
            ✦ live repo lab
          </span>
        </div>
        <div role="tablist" aria-label="Repository insight tools" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {workspaces.map(({ id, label, detail, icon: Icon, colour }) => {
            const selected = workspace === id;
            return (
              <button
                key={id}
                id={`${tabsId}-${id}-tab`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${tabsId}-${id}-panel`}
                onClick={() => setWorkspace(id)}
                className={`group flex min-h-20 items-center gap-3 rounded-2xl border-2 p-3 text-left text-slate-950 transition hover:-translate-y-1 hover:rotate-1 hover:shadow-[3px_3px_0_0_currentColor] dark:text-white ${colour} ${
                  selected ? "-rotate-1 shadow-[5px_5px_0_0_currentColor] ring-2 ring-foreground ring-offset-2" : ""
                }`}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border-2 bg-white/80 shadow-[2px_2px_0_0_currentColor] transition group-hover:-rotate-6 dark:bg-black/30">
                  <Icon className="size-5" />
                </span>
                <span>
                  <strong className="block text-sm font-black">{label}</strong>
                  <span className="mt-0.5 block text-xs opacity-70">{detail}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div id={`${tabsId}-${workspace}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-${workspace}-tab`}>
        {workspace === "architecture" && (
          <ArchitecturePanel
            architecture={architecture}
            treeStats={treeStats}
            treeTruncated={treeTruncated}
            isLoading={isLoading}
            selectedIndex={selectedLayer}
            onSelectLayer={setSelectedLayer}
            onOpenPath={onOpenPath}
          />
        )}
        {workspace === "cards" && (
          <CardStudio
            repo={repo}
            architecture={architecture}
            treeStats={treeStats}
            composition={composition}
            streak={streak}
            dna={dna}
          />
        )}
        {workspace === "readme" && (
          <ReadmeStudio
            repo={repo}
            architecture={architecture}
            treeStats={treeStats}
            composition={composition}
            streak={streak}
            dna={dna}
            truncated={treeTruncated}
          />
        )}
        {workspace === "signals" && (
          <div className="space-y-6">
            <StatDeck architecture={architecture} treeStats={treeStats} streak={streak} />
            <DnaPanel dna={dna} />
            <div className="grid gap-5 xl:grid-cols-[0.7fr_1.3fr]">
              <CompositionPanel composition={composition} />
              <AchievementList achievements={achievements} />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
