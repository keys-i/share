import { Check, ExternalLink, GitBranch } from "lucide-react";
import { useId, useState } from "react";
import type { SystemMap, SystemZoneId } from "@/lib/arch";
import { formatBytes } from "@/lib/repo-insights";
import type { TreeNode } from "@/lib/types/github";
import { ArchitectureDiagram, diagramModes } from "./diagram";

const zoneStyle: Record<SystemZoneId, string> = {
  entry: "border-sky-500 bg-sky-100 text-sky-950 dark:bg-sky-950/60 dark:text-sky-100",
  core: "border-fuchsia-500 bg-fuchsia-100 text-fuchsia-950 dark:bg-fuchsia-950/60 dark:text-fuchsia-100",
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
  const [mode, setMode] = useState<(typeof diagramModes)[number]["id"]>("system");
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
          <div className="grid min-h-80 place-items-center rounded-[1.5rem] border-2 border-dashed bg-sky-50 font-black text-sky-900 dark:bg-sky-950/30 dark:text-sky-100">
            Mapping modules…
          </div>
        ) : map.zones.length ? (
          <div className="space-y-5">
            <ArchitectureDiagram map={map} mode={mode} selectedPath={activePath} onSelect={setSelectedPath} />

            {selectedZone && selectedItem && (
              <div
                className={`grid gap-4 rounded-[1.75rem] border-2 p-4 md:grid-cols-[1fr_1.2fr] md:p-5 ${zoneStyle[selectedZone.id]}`}
              >
                <div>
                  <p className="text-xs font-black">{selectedZone.label}</p>
                  <h3 className="mt-1 break-all font-mono text-xl font-black">{selectedItem.path}</h3>
                  <div className="mt-3 flex gap-2 text-xs font-bold">
                    <span className="rounded-full border px-3 py-1">{selectedItem.files} files</span>
                    <span className="rounded-full border px-3 py-1">{formatBytes(selectedItem.bytes)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenPath(selectedItem.path, selectedItem.type)}
                    className="mt-4 flex min-h-11 items-center gap-2 rounded-xl border-2 bg-slate-950 px-4 py-2 text-sm font-black text-white shadow-[3px_3px_0_0_currentColor] transition hover:-translate-y-0.5"
                  >
                    Open path <ExternalLink className="size-4" />
                  </button>
                </div>
                <ul className="grid gap-2">
                  {selectedZone.checks.map((check) => (
                    <li
                      key={check}
                      className="flex items-center gap-3 rounded-xl border-2 bg-white/70 p-3 text-sm font-bold text-slate-950 dark:bg-slate-950/35 dark:text-white"
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 bg-emerald-200 text-emerald-950">
                        <Check className="size-4" />
                      </span>
                      {check}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl border-2 border-sky-400 bg-sky-50 p-4 dark:bg-sky-950/30">
                <strong className="text-sm font-black">Entry points</strong>
                <div className="mt-2 flex flex-wrap gap-2">
                  {map.entryPoints.map((node) => (
                    <button
                      key={node.path}
                      type="button"
                      onClick={() => onOpenPath(node.path, node.type)}
                      className="rounded-lg border-2 bg-background px-2 py-1 font-mono text-[11px] font-bold"
                    >
                      {node.path}
                    </button>
                  ))}
                  {!map.entryPoints.length && <span className="text-xs text-muted-foreground">None detected</span>}
                </div>
              </div>
              <div className="rounded-2xl border-2 border-rose-400 bg-rose-50 p-4 dark:bg-rose-950/30">
                <strong className="text-sm font-black">Trust boundaries</strong>
                <div className="mt-2 flex flex-wrap gap-2">
                  {map.boundaries.slice(0, 6).map((node) => (
                    <button
                      key={node.path}
                      type="button"
                      onClick={() => onOpenPath(node.path, node.type)}
                      className="rounded-lg border-2 bg-background px-2 py-1 font-mono text-[11px] font-bold"
                    >
                      {node.path}
                    </button>
                  ))}
                  {!map.boundaries.length && <span className="text-xs text-muted-foreground">None detected</span>}
                </div>
              </div>
            </div>

            {treeTruncated && (
              <p className="rounded-xl border-2 border-amber-400 bg-amber-100 p-3 text-xs font-bold text-amber-950 dark:bg-amber-950/50 dark:text-amber-100">
                Partial GitHub tree. The diagram uses the available paths.
              </p>
            )}
          </div>
        ) : (
          <p className="rounded-[1.5rem] border-2 border-dashed p-8 text-center text-sm text-muted-foreground">
            No repository tree is available.
          </p>
        )}
      </div>
    </section>
  );
}
