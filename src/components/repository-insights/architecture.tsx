import { ExternalLink, GitBranch } from "lucide-react";
import { useId, useState } from "react";
import type { ComponentNode, SystemMap } from "@/lib/arch";
import { formatBytes } from "@/lib/repo-insights";
import type { TreeNode } from "@/lib/types/github";
import { ArchitectureDiagram, type DiagramMode, diagramModes } from "./diagram";

function graphNodes(map: SystemMap) {
  return [...map.graph.containers, ...map.graph.components, ...map.graph.modules];
}

function selectedNode(map: SystemMap, id?: string): ComponentNode | undefined {
  const nodes = graphNodes(map);
  return nodes.find((node) => node.id === id) ?? map.graph.components[0] ?? map.graph.containers[0];
}

export function ArchitecturePanel({
  map,
  treeTruncated,
  isLoading,
  onOpenPath,
}: {
  map: SystemMap;
  treeTruncated: boolean;
  isLoading: boolean;
  onOpenPath: (path: string, type: TreeNode["type"]) => void;
}) {
  const titleId = useId();
  const [mode, setMode] = useState<DiagramMode>("components");
  const [selectedId, setSelectedId] = useState<string>();
  const [focusId, setFocusId] = useState<string>();
  const active = selectedNode(map, selectedId);
  const activeEdges =
    mode === "overview"
      ? map.graph.containerEdges
      : mode === "components"
        ? map.graph.componentEdges
        : map.graph.moduleEdges;
  const incoming = active
    ? activeEdges.filter(({ to }) => to === active.id).reduce((sum, edge) => sum + edge.count, 0)
    : 0;
  const outgoing = active
    ? activeEdges.filter(({ from }) => from === active.id).reduce((sum, edge) => sum + edge.count, 0)
    : 0;
  const hasGraph = map.graph.containers.length > 0;

  const changeMode = (next: DiagramMode) => {
    setMode(next);
    if (next === "modules" && active?.kind !== "module") setFocusId(active?.id);
  };

  return (
    <section className="overflow-hidden rounded-lg border bg-background" aria-labelledby={titleId}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-md border bg-muted/40">
            <GitBranch className="size-5" />
          </span>
          <h2 id={titleId} className="text-xl font-semibold">
            Software architecture
          </h2>
          {treeTruncated && (
            <span className="rounded-full border border-amber-400 bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-950">
              Partial map
            </span>
          )}
        </div>
        <fieldset className="flex gap-1 overflow-x-auto">
          <legend className="sr-only">Architecture depth</legend>
          {diagramModes.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => changeMode(id)}
              className="min-h-9 shrink-0 rounded-lg border px-3 text-xs font-semibold aria-pressed:border-slate-950 aria-pressed:bg-slate-950 aria-pressed:text-white dark:aria-pressed:border-white dark:aria-pressed:bg-white dark:aria-pressed:text-slate-950"
            >
              {label}
            </button>
          ))}
        </fieldset>
      </header>

      <div className="p-4 md:p-6">
        {isLoading ? (
          <div className="grid min-h-80 place-items-center rounded-2xl border-2 border-dashed bg-sky-50 font-bold text-sky-900 dark:bg-sky-950/30 dark:text-sky-100">
            Mapping components
          </div>
        ) : hasGraph ? (
          <div className="space-y-5">
            <ArchitectureDiagram
              map={map}
              mode={mode}
              selectedId={active?.id}
              focusId={focusId}
              onSelect={setSelectedId}
              onDrill={(nextMode, nextFocus) => {
                setMode(nextMode);
                setFocusId(nextFocus);
              }}
            />

            {active && (
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 bg-muted/30 p-4">
                <span className="rounded-full border bg-background px-3 py-1 text-xs font-bold capitalize">
                  {active.kind}
                </span>
                <strong className="min-w-0 flex-1 break-all font-mono text-sm">{active.path}</strong>
                <span className="text-xs font-semibold text-muted-foreground">{active.files} files</span>
                <span className="text-xs font-semibold text-muted-foreground">{formatBytes(active.bytes)}</span>
                {(incoming > 0 || outgoing > 0) && (
                  <span className="rounded-full border bg-background px-3 py-1 text-xs font-bold">
                    {incoming} in {outgoing} out
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onOpenPath(active.path, active.type)}
                  className="flex min-h-10 items-center gap-2 rounded-xl border-2 bg-slate-950 px-4 py-2 text-sm font-black text-white shadow-[3px_3px_0_0_currentColor] transition hover:-translate-y-0.5 dark:bg-white dark:text-slate-950"
                >
                  Open path <ExternalLink className="size-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <p className="rounded-2xl border-2 border-dashed p-8 text-center text-sm text-muted-foreground">
            No repository tree is available.
          </p>
        )}
      </div>
    </section>
  );
}
