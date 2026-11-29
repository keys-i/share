import { FileCode2, Folder, Layers3 } from "lucide-react";
import { useId } from "react";
import { type ArchitectureLayer, formatBytes, type TreeStats } from "@/lib/repo-insights";
import type { TreeNode } from "@/lib/types/github";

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
    <section className="rounded-2xl border bg-background p-4 shadow-sm md:p-6" aria-labelledby={titleId}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Layers3 className="size-5" />
            <h2 id={titleId} className="text-xl font-bold">
              Interactive architecture
            </h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {treeTruncated
              ? "Structure inferred from the partial tree returned for this large repository"
              : "Structure inferred from the complete repository tree; select a layer to inspect it"}
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          {treeStats.files} files · {treeStats.folders} folders · {formatBytes(treeStats.bytes)}
        </p>
      </div>
      {isLoading ? (
        <div className="grid min-h-72 place-items-center rounded-xl border border-dashed text-sm text-muted-foreground">
          Analysing repository structure…
        </div>
      ) : architecture.length ? (
        <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="relative space-y-3 before:absolute before:bottom-6 before:left-5 before:top-6 before:w-px before:bg-border">
            {architecture.map((layer, index) => (
              <button
                key={layer.name}
                type="button"
                onClick={() => onSelectLayer(index)}
                aria-pressed={selectedIndex === index}
                className="relative flex w-full items-center gap-3 rounded-xl border bg-background p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md aria-pressed:border-primary aria-pressed:bg-primary/5"
              >
                <span className="z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background">
                  <Layers3 className="size-4" />
                </span>
                <span>
                  <strong className="block text-sm">{layer.name}</strong>
                  <span className="text-xs text-muted-foreground">
                    {layer.stats.files} files · {layer.items.length} roots
                  </span>
                </span>
              </button>
            ))}
          </div>
          {selected && (
            <div className="rounded-xl border bg-muted/30 p-4">
              <h3 className="text-lg font-bold">{selected.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{selected.description}</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {selected.items.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => onOpenPath(item.path, item.type)}
                    className="flex items-center gap-3 rounded-lg border bg-background p-3 text-left transition hover:border-primary hover:shadow-sm"
                  >
                    {item.type === "tree" ? (
                      <Folder className="size-5 text-amber-500" />
                    ) : (
                      <FileCode2 className="size-5 text-sky-500" />
                    )}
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
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No tree data is available for this branch
        </p>
      )}
    </section>
  );
}
