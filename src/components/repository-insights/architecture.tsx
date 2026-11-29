import { FileCode2, Folder, Layers3, Sparkles } from "lucide-react";
import { useId } from "react";
import { type ArchitectureLayer, formatBytes, type TreeStats } from "@/lib/repo-insights";
import type { TreeNode } from "@/lib/types/github";

const layerStyles = [
  {
    node: "border-sky-400 bg-sky-100 text-sky-950 dark:bg-sky-950/60 dark:text-sky-100",
    orb: "border-sky-500 bg-white/80 dark:bg-sky-950",
    panel: "border-sky-400 bg-sky-50 dark:bg-sky-950/30",
  },
  {
    node: "border-violet-400 bg-violet-100 text-violet-950 dark:bg-violet-950/60 dark:text-violet-100",
    orb: "border-violet-500 bg-white/80 dark:bg-violet-950",
    panel: "border-violet-400 bg-violet-50 dark:bg-violet-950/30",
  },
  {
    node: "border-emerald-400 bg-emerald-100 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100",
    orb: "border-emerald-500 bg-white/80 dark:bg-emerald-950",
    panel: "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30",
  },
  {
    node: "border-amber-400 bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100",
    orb: "border-amber-500 bg-white/80 dark:bg-amber-950",
    panel: "border-amber-400 bg-amber-50 dark:bg-amber-950/30",
  },
  {
    node: "border-rose-400 bg-rose-100 text-rose-950 dark:bg-rose-950/60 dark:text-rose-100",
    orb: "border-rose-500 bg-white/80 dark:bg-rose-950",
    panel: "border-rose-400 bg-rose-50 dark:bg-rose-950/30",
  },
] as const;

function getLayerStyle(index: number) {
  return layerStyles[index % layerStyles.length] as (typeof layerStyles)[number];
}

export function ArchitecturePanel({
  architecture,
  treeStats,
  treeTruncated,
  isLoading,
  selectedIndex,
  onSelectLayer,
  onOpenPath,
}: {
  architecture: ArchitectureLayer[];
  treeStats: TreeStats;
  treeTruncated: boolean;
  isLoading: boolean;
  selectedIndex: number;
  onSelectLayer: (index: number) => void;
  onOpenPath: (path: string, type: TreeNode["type"]) => void;
}) {
  const selected = architecture[Math.min(selectedIndex, Math.max(0, architecture.length - 1))];
  const titleId = useId();

  return (
    <section
      className="rounded-[2rem] border-2 bg-background p-4 shadow-[6px_6px_0_0_currentColor] md:p-6"
      aria-labelledby={titleId}
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <span className="-rotate-3 rounded-xl border-2 border-amber-500 bg-amber-200 p-2 text-amber-950 shadow-[2px_2px_0_0_currentColor]">
              <Layers3 className="size-5" />
            </span>
            <h2 id={titleId} className="text-xl font-black tracking-tight">
              Repository map
            </h2>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {treeTruncated
              ? "A visual neighbourhood map inferred from the partial tree returned for this large repository"
              : "Pick a neighbourhood to see its purpose, size and the paths that live there"}
          </p>
        </div>
        <p className="rounded-full border bg-muted/40 px-3 py-1.5 text-xs font-bold text-muted-foreground">
          {treeStats.files} files · {treeStats.folders} folders · {formatBytes(treeStats.bytes)}
        </p>
      </div>
      {isLoading ? (
        <div className="grid min-h-72 place-items-center rounded-[1.5rem] border-2 border-dashed bg-sky-50 text-sm font-semibold text-sky-900 dark:bg-sky-950/30 dark:text-sky-100">
          <span className="flex items-center gap-2">
            <Sparkles className="size-5" />
            Drawing the repository map…
          </span>
        </div>
      ) : architecture.length ? (
        <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="relative space-y-3 rounded-[1.5rem] border-2 border-dashed bg-muted/20 p-3 before:absolute before:bottom-9 before:left-9 before:top-9 before:w-1 before:rounded-full before:bg-border">
            {architecture.map((layer, index) => {
              const style = getLayerStyle(index);
              return (
                <button
                  key={layer.name}
                  type="button"
                  onClick={() => onSelectLayer(index)}
                  aria-pressed={selectedIndex === index}
                  className={`relative flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_currentColor] aria-pressed:-rotate-1 aria-pressed:shadow-[4px_4px_0_0_currentColor] ${style.node}`}
                >
                  <span className={`z-10 grid size-11 shrink-0 place-items-center rounded-full border-2 ${style.orb}`}>
                    <Layers3 className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <strong className="block text-sm font-black">{layer.name}</strong>
                    <span className="text-xs opacity-70">
                      {layer.stats.files} files · {layer.items.length} roots
                    </span>
                  </span>
                  <span className="ms-auto rounded-full border border-current/30 bg-white/50 px-2 py-1 text-[10px] font-black dark:bg-black/20">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
          {selected && (
            <div className={`rounded-[1.5rem] border-2 p-4 ${getLayerStyle(selectedIndex).panel}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black text-muted-foreground">You are here</p>
                  <h3 className="mt-1 text-2xl font-black tracking-tight">{selected.name}</h3>
                </div>
                <span className="rounded-full border-2 bg-background px-3 py-1 text-xs font-black">
                  {selected.items.length} roots
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{selected.description}</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {selected.items.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => onOpenPath(item.path, item.type)}
                    className="group flex items-center gap-3 rounded-xl border-2 bg-background/90 p-3 text-left transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[3px_3px_0_0_currentColor]"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border bg-muted/40 transition group-hover:rotate-6">
                      {item.type === "tree" ? (
                        <Folder className="size-5 fill-amber-300 text-amber-600" />
                      ) : (
                        <FileCode2 className="size-5 text-sky-500" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <strong className="block truncate text-sm">{item.name}</strong>
                      <span className="text-xs text-muted-foreground">
                        {item.files} files · {formatBytes(item.bytes)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="rounded-[1.5rem] border-2 border-dashed bg-muted/20 p-8 text-center text-sm text-muted-foreground">
          No tree data is available for this branch
        </p>
      )}
    </section>
  );
}
