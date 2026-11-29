import {
  ArrowDown,
  ArrowRight,
  Boxes,
  Check,
  CloudCog,
  Database,
  ExternalLink,
  FileCode2,
  Folder,
  GitBranch,
  MousePointerClick,
  Route,
  ShieldCheck,
} from "lucide-react";
import { useId, useState } from "react";
import type { SystemMap, SystemZoneId } from "@/lib/arch";
import { formatBytes } from "@/lib/repo-insights";
import type { TreeNode } from "@/lib/types/github";

const zoneStyle: Record<SystemZoneId, { colour: string; icon: typeof Route }> = {
  entry: {
    colour: "border-sky-500 bg-sky-100 text-sky-950 dark:bg-sky-950/60 dark:text-sky-100",
    icon: MousePointerClick,
  },
  core: {
    colour: "border-fuchsia-500 bg-fuchsia-100 text-fuchsia-950 dark:bg-fuchsia-950/60 dark:text-fuchsia-100",
    icon: Boxes,
  },
  data: {
    colour: "border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100",
    icon: Database,
  },
  quality: {
    colour: "border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100",
    icon: ShieldCheck,
  },
  delivery: {
    colour: "border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-950/60 dark:text-rose-100",
    icon: CloudCog,
  },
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
  const firstItem = map.zones[0]?.items[0];
  const [selectedPath, setSelectedPath] = useState(firstItem?.path);
  const selectedZone = map.zones.find(({ items }) => items.some(({ path }) => path === selectedPath)) ?? map.zones[0];
  const selectedItem = selectedZone?.items.find(({ path }) => path === selectedPath) ?? selectedZone?.items[0];

  return (
    <section className="overflow-hidden rounded-lg border bg-background" aria-labelledby={titleId}>
      <header className="flex items-center gap-3 border-b p-4">
        <span className="grid size-9 place-items-center rounded-md border bg-muted/40">
          <GitBranch className="size-5" />
        </span>
        <div>
          <h2 id={titleId} className="text-xl font-semibold">
            Architecture diagram
          </h2>
          <p className="text-sm text-muted-foreground">Select a real path to inspect its role and change checks.</p>
        </div>
      </header>

      <div className="p-4 md:p-6">
        {isLoading ? (
          <div className="grid min-h-80 place-items-center rounded-[1.5rem] border-2 border-dashed bg-sky-50 font-black text-sky-900 dark:bg-sky-950/30 dark:text-sky-100">
            Drawing the system…
          </div>
        ) : map.zones.length ? (
          <div className="space-y-5">
            <figure className="overflow-x-auto rounded-[1.75rem] border-2 bg-slate-950 p-4 text-white md:p-5">
              <ol className="flex min-w-max items-stretch gap-2">
                {map.zones.map((zone, zoneIndex) => {
                  const style = zoneStyle[zone.id];
                  const Icon = style.icon;
                  return (
                    <li key={zone.id} className="flex items-center gap-2">
                      <div className={`w-52 rounded-2xl border-2 p-3 shadow-[4px_4px_0_0_#020617] ${style.colour}`}>
                        <div className="flex items-center gap-2 border-b-2 border-current/20 pb-2">
                          <span className="grid size-9 place-items-center rounded-xl border-2 bg-white/70 text-slate-950">
                            <Icon className="size-5" />
                          </span>
                          <strong className="text-sm font-black">{zone.label}</strong>
                        </div>
                        <div className="mt-3 space-y-2">
                          {zone.items.map((item) => (
                            <button
                              key={item.path}
                              type="button"
                              onClick={() => setSelectedPath(item.path)}
                              aria-pressed={selectedItem?.path === item.path}
                              className="group flex min-h-12 w-full items-center gap-2 rounded-xl border-2 border-current/30 bg-white/70 p-2 text-left text-slate-950 transition hover:-translate-y-0.5 hover:shadow-[2px_3px_0_0_currentColor] aria-pressed:border-slate-950 aria-pressed:bg-white aria-pressed:shadow-[3px_3px_0_0_currentColor] dark:bg-slate-950/35 dark:text-white dark:aria-pressed:border-white dark:aria-pressed:bg-slate-950"
                            >
                              {item.type === "tree" ? (
                                <Folder className="size-4 shrink-0" />
                              ) : (
                                <FileCode2 className="size-4 shrink-0" />
                              )}
                              <span className="min-w-0">
                                <span className="block truncate font-mono text-[11px] font-black">{item.path}</span>
                                <span className="block text-[10px] opacity-60">{item.files} files</span>
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                      {zoneIndex < map.zones.length - 1 && (
                        <span className="grid w-8 shrink-0 place-items-center text-slate-400" aria-hidden="true">
                          <ArrowRight className="hidden size-7 md:block" />
                          <ArrowDown className="size-7 md:hidden" />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
              <figcaption className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Route className="size-4" /> Change-review flow · every node opens a repository path
              </figcaption>
            </figure>

            {selectedZone && selectedItem && (
              <div
                className={`grid gap-4 rounded-[1.75rem] border-2 p-4 md:grid-cols-[1fr_1.2fr] md:p-5 ${zoneStyle[selectedZone.id].colour}`}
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
                Partial GitHub tree — the diagram covers available paths only.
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
