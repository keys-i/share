import { useQuery } from "@tanstack/react-query";
import { Compass, Images, Map as MapIcon, ShieldCheck } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import type { SystemMap } from "@/lib/arch";
import { getReport } from "@/lib/report-api";
import { ArchitecturePanel } from "./architecture";
import { Briefing } from "./brief";
import { RepoDeck } from "./deck";
import { SecurityLab } from "./security";
import type { RepositoryInsightsProps } from "./types";

type Workspace = "brief" | "architecture" | "security" | "deck";

const workspaces = [
  {
    id: "architecture",
    label: "Architecture",
    icon: MapIcon,
    colour: "text-blue-600 dark:text-blue-400",
  },
  {
    id: "security",
    label: "Security scan",
    icon: ShieldCheck,
    colour: "text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "brief",
    label: "Next moves",
    icon: Compass,
    colour: "text-amber-600 dark:text-amber-400",
  },
  {
    id: "deck",
    label: "Card forge",
    icon: Images,
    colour: "text-rose-600 dark:text-rose-400",
  },
] satisfies ReadonlyArray<{
  id: Workspace;
  label: string;
  icon: typeof MapIcon;
  colour: string;
}>;

const emptyGraph = {
  containers: [],
  components: [],
  modules: [],
  containerEdges: [],
  componentEdges: [],
  moduleEdges: [],
};
const emptyMap: SystemMap = { zones: [], entryPoints: [], boundaries: [], graph: emptyGraph };

export function RepositoryInsights({
  repo,
  tree,
  treeTruncated,
  languages,
  recentCommits,
  securityFiles,
  architectureFiles,
  isSecurityLoading,
  securityError,
  isLoading,
  onOpenPath,
}: RepositoryInsightsProps) {
  const titleId = React.useId();
  const tabsId = React.useId();
  const [workspace, setWorkspace] = React.useState<Workspace>("architecture");
  const reportKey = React.useMemo(
    () => [
      repo.fullName,
      tree.map(({ sha, children }) => `${sha}:${children?.length ?? 0}`).join("|"),
      Object.entries(languages)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([name, bytes]) => `${name}:${bytes}`)
        .join("|"),
      recentCommits.map(({ sha }) => sha).join("|"),
      securityFiles.map(({ path, content }) => `${path}:${content.length}`).join("|"),
      architectureFiles.map(({ path, content }) => `${path}:${content.length}`).join("|"),
    ],
    [repo.fullName, tree, languages, recentCommits, securityFiles, architectureFiles],
  );
  const reportQuery = useQuery({
    queryKey: ["repository-report", ...reportKey],
    queryFn: () =>
      getReport({
        repository: repo.fullName,
        tree,
        languages,
        commits: recentCommits,
        securityFiles,
        architectureFiles,
      }),
    enabled: !isLoading,
    staleTime: Number.POSITIVE_INFINITY,
  });
  const report = reportQuery.data;
  const reportLoading = isLoading || reportQuery.isPending;

  return (
    <main className="mx-auto w-full max-w-[1280px] space-y-4 p-3 md:p-6" aria-labelledby={titleId}>
      <h1 id={titleId} className="sr-only">
        {repo.name} repository tools
      </h1>
      <nav className="border-b" aria-label="Repository tools">
        <div role="tablist" aria-label="Repository insight tools" className="flex gap-1 overflow-x-auto">
          {workspaces.map(({ id, label, icon: Icon, colour }) => {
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
              </button>
            );
          })}
        </div>
      </nav>

      <div id={`${tabsId}-${workspace}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-${workspace}-tab`}>
        {reportQuery.isError ? (
          <div className="grid min-h-72 place-items-center rounded-2xl border bg-background p-6 text-center">
            <div>
              <h2 className="text-lg font-semibold">Analysis could not be generated</h2>
              <p className="mt-2 text-sm text-muted-foreground">{reportQuery.error.message}</p>
              <Button className="mt-4" onClick={() => void reportQuery.refetch()}>
                Try again
              </Button>
            </div>
          </div>
        ) : (
          <>
            {workspace === "architecture" && (
              <ArchitecturePanel
                map={report?.systemMap ?? emptyMap}
                treeTruncated={treeTruncated}
                isLoading={reportLoading}
                onOpenPath={onOpenPath}
              />
            )}
            {workspace !== "architecture" && reportLoading && (
              <div className="grid min-h-72 place-items-center rounded-2xl border bg-background text-sm font-semibold">
                Analysing repository…
              </div>
            )}
            {workspace === "brief" && report && (
              <Briefing brief={report.brief} treeTruncated={treeTruncated} onOpenPath={onOpenPath} />
            )}
            {workspace === "security" && report && (
              <SecurityLab
                analysis={report.security}
                isLoading={isSecurityLoading}
                error={securityError}
                onOpenPath={onOpenPath}
              />
            )}
            {workspace === "deck" && report && (
              <RepoDeck
                repo={repo}
                architecture={report.architecture}
                treeStats={report.treeStats}
                composition={report.composition}
                streak={report.streak}
                dna={report.dna}
                security={report.security}
                genome={report.genome}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
