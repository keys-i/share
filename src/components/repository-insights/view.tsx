import { Compass, Images, Map as MapIcon, ShieldCheck } from "lucide-react";
import * as React from "react";
import { buildSystemMap } from "@/lib/arch";
import { buildRepositoryBrief } from "@/lib/brief";
import {
  analyseComposition,
  buildArchitecture,
  buildRepositoryDna,
  calculateActivityStreak,
  summariseTree,
} from "@/lib/repo-insights";
import { analyseSecurity } from "@/lib/security";
import { ArchitecturePanel } from "./architecture";
import { Briefing } from "./brief";
import { RepoDeck } from "./deck";
import { SecurityLab } from "./security";
import type { RepositoryInsightsProps } from "./types";

type Workspace = "brief" | "architecture" | "security" | "deck";

const workspaces = [
  {
    id: "architecture",
    label: "System map",
    detail: "Architecture diagram",
    icon: MapIcon,
    colour: "text-blue-600 dark:text-blue-400",
  },
  {
    id: "security",
    label: "Security",
    detail: "Source scan",
    icon: ShieldCheck,
    colour: "text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "brief",
    label: "Quest log",
    detail: "Next moves",
    icon: Compass,
    colour: "text-amber-600 dark:text-amber-400",
  },
  {
    id: "deck",
    label: "Creature forge",
    detail: "Autoforged collectible",
    icon: Images,
    colour: "text-rose-600 dark:text-rose-400",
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
  securityFiles,
  isSecurityLoading,
  securityError,
  isLoading,
  onOpenPath,
}: RepositoryInsightsProps) {
  const titleId = React.useId();
  const tabsId = React.useId();
  const architecture = React.useMemo(() => buildArchitecture(tree), [tree]);
  const systemMap = React.useMemo(() => buildSystemMap(tree), [tree]);
  const treeStats = React.useMemo(() => summariseTree(tree), [tree]);
  const streak = React.useMemo(() => calculateActivityStreak(recentCommits), [recentCommits]);
  const composition = React.useMemo(() => analyseComposition(languages), [languages]);
  const dna = React.useMemo(() => buildRepositoryDna(architecture, treeStats), [architecture, treeStats]);
  const security = React.useMemo(() => analyseSecurity(tree, securityFiles), [tree, securityFiles]);
  const brief = React.useMemo(() => buildRepositoryBrief(tree), [tree]);
  const [workspace, setWorkspace] = React.useState<Workspace>("architecture");

  return (
    <main className="mx-auto w-full max-w-[1280px] space-y-4 p-3 md:p-6" aria-labelledby={titleId}>
      <h1 id={titleId} className="sr-only">
        {repo.name} repository tools
      </h1>
      <nav className="border-b" aria-label="Repository tools">
        <div role="tablist" aria-label="Repository insight tools" className="flex gap-1 overflow-x-auto">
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
                className={`flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-sm transition hover:bg-muted/50 ${
                  selected
                    ? "border-orange-500 font-semibold text-foreground"
                    : "border-transparent text-muted-foreground"
                }`}
              >
                <Icon className={`size-4 ${colour}`} />
                <span>{label}</span>
                <span className="hidden text-xs font-normal text-muted-foreground lg:inline">{detail}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div id={`${tabsId}-${workspace}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-${workspace}-tab`}>
        {workspace === "brief" && <Briefing brief={brief} treeTruncated={treeTruncated} onOpenPath={onOpenPath} />}
        {workspace === "architecture" && (
          <ArchitecturePanel
            map={systemMap}
            treeTruncated={treeTruncated}
            isLoading={isLoading}
            onOpenPath={onOpenPath}
          />
        )}
        {workspace === "security" && (
          <SecurityLab
            analysis={security}
            isLoading={isSecurityLoading}
            error={securityError}
            onOpenPath={onOpenPath}
          />
        )}
        {workspace === "deck" && (
          <RepoDeck
            repo={repo}
            architecture={architecture}
            treeStats={treeStats}
            composition={composition}
            streak={streak}
            dna={dna}
            security={security}
          />
        )}
      </div>
    </main>
  );
}
