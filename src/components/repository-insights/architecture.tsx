import { ExternalLink, GitBranch } from "lucide-react";
import { useId, useState } from "react";
import type { SystemMap, SystemZoneId } from "@/lib/arch";
import { formatBytes } from "@/lib/repo-insights";
import type { TreeNode } from "@/lib/types/github";
import { ArchitectureDiagram, diagramModes } from "./diagram";

const zoneStyle: Record<SystemZoneId, string> = {
  entry: "border-sky-500 bg-sky-100 text-sky-950 dark:bg-sky-950/60 dark:text-sky-100",
  transport: "border-indigo-500 bg-indigo-100 text-indigo-950 dark:bg-indigo-950/60 dark:text-indigo-100",
  core: "border-fuchsia-500 bg-fuchsia-100 text-fuchsia-950 dark:bg-fuchsia-950/60 dark:text-fuchsia-100",
  domain: "border-purple-500 bg-purple-100 text-purple-950 dark:bg-purple-950/60 dark:text-purple-100",
  integration: "border-teal-500 bg-teal-100 text-teal-950 dark:bg-teal-950/60 dark:text-teal-100",
  data: "border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100",
  quality: "border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100",
  delivery: "border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-950/60 dark:text-rose-100",
};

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
  const [mode, setMode] = useState<(typeof diagramModes)[number]["id"]>("layers");
  const [selectedPath, setSelectedPath] = useState<string>();
  const firstItem = map.zones[0]?.items[0];
  const activePath =
    selectedPath && map.zones.some(({ items }) => items.some(({ path }) => path === selectedPath))
      ? selectedPath
      : firstItem?.path;
  const selectedZone = map.zones.find(({ items }) => items.some(({ path }) => path === activePath)) ?? map.zones[0];
  const selectedItem = selectedZone?.items.find(({ path }) => path === activePath) ?? selectedZone?.items[0];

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
          <legend className="sr-only">Architecture view</legend>
          {diagramModes.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => setMode(id)}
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
            Building layers…
          </div>
        ) : map.zones.length ? (
          <div className="space-y-5">
            <ArchitectureDiagram map={map} mode={mode} selectedPath={activePath} onSelect={setSelectedPath} />

            {selectedZone && selectedItem && (
              <div
                className={`grid gap-4 rounded-2xl border-2 p-4 lg:grid-cols-[1.2fr_0.9fr_0.9fr] ${zoneStyle[selectedZone.id]}`}
              >
                <div className="min-w-0">
                  <span className="inline-flex rounded-full border px-2.5 py-1 text-xs font-bold">
                    {selectedZone.label}
                  </span>
                  <h3 className="mt-3 break-all font-mono text-lg font-black">{selectedItem.path}</h3>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                    <span className="rounded-full border px-3 py-1">{selectedItem.files} files</span>
                    <span className="rounded-full border px-3 py-1">{formatBytes(selectedItem.bytes)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenPath(selectedItem.path, selectedItem.type)}
                    className="mt-4 flex min-h-11 items-center gap-2 rounded-xl border-2 bg-slate-950 px-4 py-2 text-sm font-black text-white shadow-[3px_3px_0_0_currentColor] transition hover:-translate-y-0.5 dark:bg-white dark:text-slate-950"
                  >
                    Open path <ExternalLink className="size-4" />
                  </button>
                </div>

                <div className="min-w-0 rounded-xl border-2 bg-white/70 p-3 text-slate-950 dark:bg-slate-950/35 dark:text-white">
                  <h3 className="font-bold">Entry points</h3>
                  <div className="mt-3 grid gap-2">
                    {map.entryPoints.slice(0, 4).map((node) => (
                      <button
                        key={node.path}
                        type="button"
                        onClick={() => onOpenPath(node.path, node.type)}
                        className="truncate rounded-lg border bg-background px-2.5 py-2 text-left font-mono text-[11px] font-bold"
                      >
                        {node.path}
                      </button>
                    ))}
                    {!map.entryPoints.length && <span className="text-xs opacity-65">None detected</span>}
                  </div>
                </div>

                <div className="min-w-0 rounded-xl border-2 bg-white/70 p-3 text-slate-950 dark:bg-slate-950/35 dark:text-white">
                  <h3 className="font-bold">Trust boundaries</h3>
                  <div className="mt-3 grid gap-2">
                    {map.boundaries.slice(0, 4).map((node) => (
                      <button
                        key={node.path}
                        type="button"
                        onClick={() => onOpenPath(node.path, node.type)}
                        className="truncate rounded-lg border bg-background px-2.5 py-2 text-left font-mono text-[11px] font-bold"
                      >
                        {node.path}
                      </button>
                    ))}
                    {!map.boundaries.length && <span className="text-xs opacity-65">None detected</span>}
                  </div>
                </div>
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
