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
import { CompositionPanel } from "./composition";
import { DnaPanel } from "./dna";
import { InsightsHeader } from "./header";
import { StatDeck } from "./stats";
import { ReadmeStudio } from "./studio";
import type { RepositoryInsightsProps } from "./types";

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
      <StatDeck architecture={architecture} treeStats={treeStats} streak={streak} />
      <DnaPanel dna={dna} />
      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <ArchitecturePanel
          architecture={architecture}
          treeStats={treeStats}
          treeTruncated={treeTruncated}
          isLoading={isLoading}
          selectedIndex={selectedLayer}
          onSelectLayer={setSelectedLayer}
          onOpenPath={onOpenPath}
        />
        <CompositionPanel composition={composition} />
      </div>
      <AchievementList achievements={achievements} />
      <ReadmeStudio
        repo={repo}
        architecture={architecture}
        treeStats={treeStats}
        composition={composition}
        streak={streak}
        dna={dna}
        truncated={treeTruncated}
      />
    </main>
  );
}
