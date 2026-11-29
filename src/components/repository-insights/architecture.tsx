import { ArrowRight, BookOpen, FileCode2, Folder, Layers3, Route, ShieldCheck, Sparkles } from "lucide-react";
import { useId, useState } from "react";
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

type Tour = "system" | "quality" | "delivery";

const tours = [
  {
    id: "system",
    label: "Whole system",
    detail: "Every responsibility neighbourhood found in the root tree",
    icon: BookOpen,
    layers: null,
  },
  {
    id: "quality",
    label: "Guard rails",
    detail: "How product code is surrounded by checks and delivery boundaries",
    icon: ShieldCheck,
    layers: ["Product", "Quality", "Delivery"],
  },
  {
    id: "delivery",
    label: "Ship path",
    detail: "The structural path from foundations to product and automation",
    icon: Route,
    layers: ["Foundation", "Product", "Delivery"],
  },
] satisfies ReadonlyArray<{
  id: Tour;
  label: string;
  detail: string;
  icon: typeof BookOpen;
  layers: string[] | null;
}>;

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
  const [tour, setTour] = useState<Tour>("system");
  const selected = architecture[Math.min(selectedIndex, Math.max(0, architecture.length - 1))];
  const activeTour = tours.find(({ id }) => id === tour) ?? tours[0];
  const filteredLayers = activeTour.layers
    ? architecture.filter(({ name }) => activeTour.layers?.includes(name))
    : architecture;
  const visibleLayers = filteredLayers.length ? filteredLayers : architecture;
  const titleId = useId();

  return (
    <section
      className="overflow-hidden rounded-[2rem] border-2 bg-background shadow-[7px_7px_0_0_currentColor]"
      aria-labelledby={titleId}
    >
      <div className="relative overflow-hidden border-b-2 bg-[linear-gradient(120deg,var(--color-sky-200),var(--color-violet-200),var(--color-emerald-100))] p-5 text-slate-950 dark:bg-[linear-gradient(120deg,#193652,#39265d,#173d32)] dark:text-white md:p-7">
        <Sparkles
          className="absolute right-8 top-6 size-8 rotate-12 text-violet-600 dark:text-violet-300"
          aria-hidden="true"
        />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-black uppercase tracking-[0.18em]">Interactive chapter 01</p>
            <div className="flex items-center gap-3">
              <span className="-rotate-3 rounded-xl border-2 border-slate-900 bg-white/80 p-2 shadow-[3px_3px_0_0_currentColor] dark:border-white dark:bg-slate-950/70">
                <Layers3 className="size-6" />
              </span>
              <h2 id={titleId} className="text-2xl font-black tracking-tight md:text-3xl">
                Software architecture
              </h2>
            </div>
            <p className="mt-3 max-w-3xl text-sm font-medium opacity-75">
              Follow the repository as a visual story. Every node is inferred from real root paths; select one to
              inspect its evidence.
            </p>
          </div>
          <p className="rounded-full border-2 border-slate-900 bg-white/75 px-3 py-1.5 text-xs font-black shadow-[2px_2px_0_0_currentColor] dark:border-white dark:bg-slate-950/60">
            {treeStats.files} files · {treeStats.folders} folders · {formatBytes(treeStats.bytes)}
          </p>
        </div>
      </div>

      <div className="p-4 md:p-6">
        {isLoading ? (
          <div className="grid min-h-72 place-items-center rounded-[1.5rem] border-2 border-dashed bg-sky-50 text-sm font-semibold text-sky-900 dark:bg-sky-950/30 dark:text-sky-100">
            <span className="flex items-center gap-2">
              <Sparkles className="size-5" />
              Drawing the repository map…
            </span>
          </div>
        ) : architecture.length ? (
          <div className="space-y-6">
            <div className="grid gap-3 md:grid-cols-3">
              {tours.map(({ id, label, detail, icon: Icon }, index) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTour(id)}
                  aria-pressed={tour === id}
                  className={`flex items-start gap-3 rounded-2xl border-2 p-3 text-left transition hover:-translate-y-1 hover:rotate-1 ${
                    index === 0
                      ? "border-sky-400 bg-sky-100 dark:bg-sky-950/50"
                      : index === 1
                        ? "border-rose-400 bg-rose-100 dark:bg-rose-950/50"
                        : "border-emerald-400 bg-emerald-100 dark:bg-emerald-950/50"
                  } ${tour === id ? "-rotate-1 shadow-[4px_4px_0_0_currentColor] ring-2 ring-foreground" : ""}`}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 bg-white/75 shadow-[2px_2px_0_0_currentColor] dark:bg-black/25">
                    <Icon className="size-5" />
                  </span>
                  <span>
                    <strong className="block text-sm font-black">{label}</strong>
                    <span className="mt-1 block text-xs text-muted-foreground">{detail}</span>
                  </span>
                </button>
              ))}
            </div>

            <figure className="rounded-[1.75rem] border-2 border-dashed bg-muted/20 p-4 md:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em]">Figure 01 · {activeTour.label}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{activeTour.detail}</p>
                </div>
                <span className="rounded-full border bg-background px-3 py-1 text-[11px] font-bold text-muted-foreground">
                  Structure inference, not a runtime trace
                </span>
              </div>
              <ol className="flex min-w-max items-center gap-2 overflow-x-auto pb-3">
                {visibleLayers.map((layer, flowIndex) => {
                  const architectureIndex = architecture.indexOf(layer);
                  const style = getLayerStyle(architectureIndex);
                  return (
                    <li key={layer.name} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectLayer(architectureIndex)}
                        aria-pressed={selectedIndex === architectureIndex}
                        className={`group min-w-44 rounded-[1.5rem] border-2 p-4 text-left transition hover:-translate-y-1 hover:shadow-[4px_4px_0_0_currentColor] aria-pressed:-rotate-2 aria-pressed:shadow-[5px_5px_0_0_currentColor] ${style.node}`}
                      >
                        <span className="flex items-center justify-between gap-3">
                          <span className={`grid size-10 place-items-center rounded-full border-2 ${style.orb}`}>
                            {flowIndex + 1}
                          </span>
                          <span className="text-[10px] font-black uppercase tracking-wider">
                            {layer.items.length} roots
                          </span>
                        </span>
                        <strong className="mt-4 block text-lg font-black">{layer.name}</strong>
                        <span className="mt-1 block text-xs opacity-70">{layer.stats.files} files mapped</span>
                      </button>
                      {flowIndex < visibleLayers.length - 1 && (
                        <ArrowRight className="size-6 shrink-0 text-muted-foreground" aria-hidden="true" />
                      )}
                    </li>
                  );
                })}
              </ol>
              <figcaption className="mt-2 text-xs text-muted-foreground">
                Select a stop to reveal the paths behind the inference. Arrows are a guided reading order, not a claimed
                dependency.
              </figcaption>
            </figure>

            {selected && (
              <div
                className={`grid gap-5 rounded-[1.75rem] border-2 p-4 md:grid-cols-[0.7fr_1.3fr] md:p-5 ${getLayerStyle(selectedIndex).panel}`}
              >
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em]">Selected neighbourhood</p>
                  <h3 className="mt-2 text-3xl font-black tracking-tight">{selected.name}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{selected.description}</p>
                  <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl border-2 bg-background/80 p-2">
                      <dt className="text-[10px] font-black uppercase">Roots</dt>
                      <dd className="text-xl font-black">{selected.items.length}</dd>
                    </div>
                    <div className="rounded-xl border-2 bg-background/80 p-2">
                      <dt className="text-[10px] font-black uppercase">Files</dt>
                      <dd className="text-xl font-black">{selected.stats.files}</dd>
                    </div>
                    <div className="rounded-xl border-2 bg-background/80 p-2">
                      <dt className="text-[10px] font-black uppercase">Size</dt>
                      <dd className="text-sm font-black">{formatBytes(selected.stats.bytes)}</dd>
                    </div>
                  </dl>
                </div>
                <div>
                  <p className="mb-3 text-xs font-black uppercase tracking-[0.16em]">Evidence paths · click to open</p>
                  <div className="grid gap-2 sm:grid-cols-2">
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
              </div>
            )}

            {treeTruncated && (
              <p className="rounded-xl border-2 border-amber-400 bg-amber-100 p-3 text-xs font-bold text-amber-950 dark:bg-amber-950/50 dark:text-amber-100">
                GitHub returned a partial tree for this large repository, so this chapter maps only the available paths.
              </p>
            )}
          </div>
        ) : (
          <p className="rounded-[1.5rem] border-2 border-dashed bg-muted/20 p-8 text-center text-sm text-muted-foreground">
            No tree data is available for this branch
          </p>
        )}
      </div>
    </section>
  );
}
