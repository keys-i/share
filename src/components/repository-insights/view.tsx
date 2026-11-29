import * as React from "react";
import {
  buildAchievements,
  buildArchitecture,
  calculateActivityStreak,
  createReadmeSummary,
  summariseTree,
} from "@/lib/repo-insights";
import { AchievementList } from "./achievements";
import { ArchitecturePanel } from "./architecture";
import { InsightsHeader } from "./header";
import { LanguagePanel } from "./languages";
import { StatDeck } from "./stats";
import type { RepositoryInsightsProps } from "./types";

export function RepositoryInsights({
  repo,
  tree,
  treeTruncated,
  languages,
  contributors,
  totalContributors,
  branchCount,
  totalCommits,
  recentCommits,
  isLoading,
  onOpenPath,
}: RepositoryInsightsProps) {
  const titleId = React.useId();
  const architecture = React.useMemo(() => buildArchitecture(tree), [tree]);
  const treeStats = React.useMemo(() => summariseTree(tree), [tree]);
  const streak = React.useMemo(() => calculateActivityStreak(recentCommits), [recentCommits]);
  const languageRows = React.useMemo(() => {
    const total = Object.values(languages).reduce((sum, bytes) => sum + bytes, 0);
    return Object.entries(languages)
      .sort(([, left], [, right]) => right - left)
      .slice(0, 8)
      .map(([name, bytes]) => ({ name, bytes, percentage: total ? (bytes / total) * 100 : 0 }));
  }, [languages]);
  const achievements = React.useMemo(
    () =>
      buildAchievements({
        repo,
        contributorCount: totalContributors,
        languageCount: Object.keys(languages).length,
        branchCount,
        currentStreak: streak.current,
      }),
    [repo, totalContributors, languages, branchCount, streak.current],
  );
  const [selectedLayer, setSelectedLayer] = React.useState(0);
  const [copyState, setCopyState] = React.useState<"idle" | "copied" | "error">("idle");

  const copyMarkdown = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(
        createReadmeSummary(repo, languages, totalCommits, totalContributors, branchCount),
      );
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("error");
    }
  }, [repo, languages, totalCommits, totalContributors, branchCount]);

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-6 p-3 md:p-6" aria-labelledby={titleId}>
      <InsightsHeader titleId={titleId} repo={repo} copyState={copyState} onCopy={() => void copyMarkdown()} />
      <StatDeck
        repo={repo}
        totalCommits={totalCommits}
        contributors={contributors}
        totalContributors={totalContributors}
        streak={streak}
      />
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
        <LanguagePanel languages={languageRows} lastCommit={recentCommits[0]?.date} />
      </div>
      <AchievementList achievements={achievements} />
    </main>
  );
}
