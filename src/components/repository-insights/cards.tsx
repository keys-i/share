import { Check, Clipboard, Download, Image, Sparkles } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ArchitectureLayer, CompositionAnalysis, RepositoryDna, TreeStats } from "@/lib/repo-insights";
import type { RepoInfo } from "@/lib/types/github";

type CardKind = "summary" | "architecture" | "dna" | "activity";
type CardTheme = "pastel" | "midnight" | "paper";

const cardKinds: ReadonlyArray<{ value: CardKind; label: string; detail: string }> = [
  { value: "summary", label: "Field card", detail: "Shape, stack and quality at a glance" },
  { value: "architecture", label: "System map", detail: "The repository's responsibility layers" },
  { value: "dna", label: "DNA card", detail: "A structural fingerprint GitHub does not show" },
  { value: "activity", label: "Pulse card", detail: "Sampled work rhythm without vanity totals" },
];

const themes = {
  pastel: { label: "Candy", background: "#fff7ed", ink: "#172554", accent: "#8b5cf6", soft: "#dbeafe" },
  midnight: { label: "Midnight", background: "#111827", ink: "#f8fafc", accent: "#22d3ee", soft: "#312e81" },
  paper: { label: "Paper", background: "#fffdf5", ink: "#1f2937", accent: "#ef4444", soft: "#e5e7eb" },
} satisfies Record<CardTheme, { label: string; background: string; ink: string; accent: string; soft: string }>;

function RepoSprite({ accent, ink }: { accent: string; ink: string }) {
  return (
    <g transform="translate(614 38)">
      <path d="M12 24 24 7l12 17 12-17 12 17v34H12Z" fill={accent} stroke={ink} strokeWidth="3" />
      <circle cx="29" cy="37" r="3" fill={ink} />
      <circle cx="44" cy="37" r="3" fill={ink} />
      <path d="M29 48c5 4 10 4 15 0" fill="none" stroke={ink} strokeLinecap="round" strokeWidth="3" />
      <path d="m16 11-7-7m47 7 7-7" stroke={ink} strokeLinecap="round" strokeWidth="3" />
    </g>
  );
}

function CardBody({
  kind,
  architecture,
  treeStats,
  composition,
  streak,
  dna,
  ink,
  accent,
  soft,
}: {
  kind: CardKind;
  architecture: ArchitectureLayer[];
  treeStats: TreeStats;
  composition: CompositionAnalysis;
  streak: { activeDays: number; current: number; longest: number };
  dna: RepositoryDna;
  ink: string;
  accent: string;
  soft: string;
}) {
  if (kind === "architecture") {
    const visibleLayers = architecture.slice(0, 5);
    return (
      <g>
        <text x="40" y="126" fill={ink} fontSize="13" fontWeight="700">
          INFERRED RESPONSIBILITY MAP
        </text>
        {visibleLayers.map((layer, index) => {
          const x = 40 + index * 130;
          return (
            <g key={layer.name} transform={`translate(${x} 148)`}>
              <rect width="106" height="92" rx="18" fill={index % 2 ? soft : accent} opacity={index % 2 ? 1 : 0.9} />
              <text x="14" y="32" fill={ink} fontSize="15" fontWeight="800">
                {layer.name.slice(0, 12)}
              </text>
              <text x="14" y="56" fill={ink} fontSize="12">
                {layer.stats.files} files
              </text>
              <text x="14" y="75" fill={ink} fontSize="12">
                {layer.items.length} roots
              </text>
              {index < visibleLayers.length - 1 && (
                <path d="M110 46h15m-5-5 5 5-5 5" fill="none" stroke={ink} strokeLinecap="round" strokeWidth="2" />
              )}
            </g>
          );
        })}
        <text x="40" y="278" fill={ink} fontSize="13" opacity="0.72">
          Structure-derived map · open the interactive guide for evidence paths
        </text>
      </g>
    );
  }

  if (kind === "dna") {
    return (
      <g>
        <text x="40" y="126" fill={ink} fontSize="13" fontWeight="700">
          REPOSITORY DNA · {dna.fingerprint}
        </text>
        {dna.axes.map((axis, index) => {
          const x = 40 + (index % 3) * 220;
          const y = 150 + Math.floor(index / 3) * 68;
          return (
            <g key={axis.key} transform={`translate(${x} ${y})`}>
              <text y="14" fill={ink} fontSize="12" fontWeight="700">
                {axis.code} · {axis.label}
              </text>
              <rect y="25" width="180" height="13" rx="7" fill={soft} />
              <rect y="25" width={1.8 * axis.score} height="13" rx="7" fill={accent} />
              <text x="188" y="36" fill={ink} fontSize="12" fontWeight="700">
                {axis.score}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (kind === "activity") {
    const values = [
      { label: "CURRENT RUN", value: streak.current },
      { label: "BEST RUN", value: streak.longest },
      { label: "ACTIVE DAYS", value: streak.activeDays },
    ];
    return (
      <g>
        <text x="40" y="126" fill={ink} fontSize="13" fontWeight="700">
          ACTIVITY PULSE · SAMPLED COMMIT WINDOW
        </text>
        {values.map((item, index) => (
          <g key={item.label} transform={`translate(${40 + index * 220} 150)`}>
            <rect width="190" height="104" rx="22" fill={index === 1 ? accent : soft} opacity={index === 1 ? 0.9 : 1} />
            <text x="18" y="32" fill={ink} fontSize="11" fontWeight="700">
              {item.label}
            </text>
            <text x="18" y="78" fill={ink} fontSize="42" fontWeight="900">
              {item.value}
            </text>
          </g>
        ))}
        <text x="40" y="284" fill={ink} fontSize="13" opacity="0.72">
          Consecutive UTC activity days, not total commits
        </text>
      </g>
    );
  }

  const qualityFiles = architecture.find(({ name }) => name === "Quality")?.stats.files ?? 0;
  const qualityShare = treeStats.files ? Math.round((qualityFiles / treeStats.files) * 100) : 0;
  const metrics = [
    { label: "FILES", value: treeStats.files },
    { label: "QUALITY", value: `${qualityShare}%` },
    { label: "STACK MIX", value: `${Math.round(composition.diversityScore)}%` },
    { label: "LAYERS", value: architecture.length },
  ];
  return (
    <g>
      <text x="40" y="126" fill={ink} fontSize="13" fontWeight="700">
        REPOSITORY FIELD CARD
      </text>
      {metrics.map((item, index) => (
        <g key={item.label} transform={`translate(${40 + index * 165} 150)`}>
          <rect width="145" height="104" rx="22" fill={index % 2 ? soft : accent} opacity={index % 2 ? 1 : 0.9} />
          <text x="16" y="32" fill={ink} fontSize="11" fontWeight="700">
            {item.label}
          </text>
          <text x="16" y="76" fill={ink} fontSize="35" fontWeight="900">
            {item.value}
          </text>
        </g>
      ))}
      <text x="40" y="284" fill={ink} fontSize="13" opacity="0.72">
        {composition.dominantLanguage ?? "Unknown stack"} · {treeStats.folders} folders · structure-derived signals
      </text>
    </g>
  );
}

export function CardStudio({
  repo,
  architecture,
  treeStats,
  composition,
  streak,
  dna,
}: {
  repo: RepoInfo;
  architecture: ArchitectureLayer[];
  treeStats: TreeStats;
  composition: CompositionAnalysis;
  streak: { activeDays: number; current: number; longest: number };
  dna: RepositoryDna;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [kind, setKind] = useState<CardKind>("summary");
  const [theme, setTheme] = useState<CardTheme>("pastel");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const colours = themes[theme];
  const filename = `${repo.name}-share-card.svg`;
  const insightUrl = useMemo(
    () =>
      `https://share.keysi.dev/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.name)}/insights/${encodeURIComponent(repo.defaultBranch)}`,
    [repo.owner, repo.name, repo.defaultBranch],
  );

  const serialise = () => {
    if (!svgRef.current) return null;
    return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(svgRef.current)}`;
  };

  const download = () => {
    const source = serialise();
    if (!source) return;
    const url = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(`[![${repo.fullName} repository card](./${filename})](${insightUrl})`);
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="overflow-hidden rounded-[2rem] border-2 bg-rose-50 shadow-[7px_7px_0_0_currentColor] dark:bg-rose-950/20">
      <div className="relative overflow-hidden border-b-2 bg-[linear-gradient(120deg,var(--color-rose-200),var(--color-amber-100),var(--color-violet-200))] p-5 text-slate-950 dark:bg-[linear-gradient(120deg,#4c1d2d,#4a3718,#39265d)] dark:text-white md:p-7">
        <Sparkles
          className="absolute right-8 top-6 size-8 rotate-12 text-violet-600 dark:text-violet-300"
          aria-hidden="true"
        />
        <div className="flex items-center gap-3">
          <span className="-rotate-6 rounded-xl border-2 border-slate-900 bg-white/80 p-2 shadow-[3px_3px_0_0_currentColor] dark:border-white dark:bg-slate-950/70">
            <Image className="size-6" />
          </span>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em]">Make it yours</p>
            <h2 className="text-2xl font-black tracking-tight">Card generator</h2>
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-sm font-medium opacity-75">
          Build a real SVG from repository structure, download it, then drop the copied embed into any README
        </p>
      </div>

      <div className="grid gap-6 p-4 md:p-6 xl:grid-cols-[18rem_1fr]">
        <div className="space-y-5">
          <fieldset>
            <legend className="mb-2 text-sm font-black">Choose your card</legend>
            <div className="space-y-2">
              {cardKinds.map((choice, index) => (
                <label
                  key={choice.value}
                  className={`block cursor-pointer rounded-2xl border-2 p-3 transition hover:-translate-y-0.5 ${
                    kind === choice.value
                      ? "-rotate-1 border-rose-500 bg-rose-100 shadow-[4px_4px_0_0_currentColor] dark:bg-rose-950/60"
                      : "bg-background"
                  }`}
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="card-kind"
                    checked={kind === choice.value}
                    onChange={() => setKind(choice.value)}
                  />
                  <span className="flex items-center gap-2 text-sm font-black">
                    <span className="grid size-7 place-items-center rounded-full border-2 bg-white text-xs text-slate-950">
                      {index + 1}
                    </span>
                    {choice.label}
                  </span>
                  <span className="mt-1 block ps-9 text-xs text-muted-foreground">{choice.detail}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-black">Pick a flavour</legend>
            <div className="flex gap-2">
              {(Object.keys(themes) as CardTheme[]).map((value) => (
                <label key={value} className="cursor-pointer">
                  <input
                    className="peer sr-only"
                    type="radio"
                    name="card-theme"
                    checked={theme === value}
                    onChange={() => setTheme(value)}
                  />
                  <span
                    className="block rounded-full border-2 px-3 py-2 text-xs font-black transition peer-checked:-rotate-2 peer-checked:shadow-[3px_3px_0_0_currentColor]"
                    style={{ background: themes[value].soft, color: themes[value].ink }}
                  >
                    {themes[value].label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="min-w-0">
          <div className="rounded-[1.75rem] border-2 border-dashed bg-white/70 p-3 dark:bg-black/20 md:p-5">
            <svg
              ref={svgRef}
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 720 320"
              role="img"
              aria-label={`${repo.fullName} ${cardKinds.find(({ value }) => value === kind)?.label ?? "repository card"}`}
              className="h-auto w-full rounded-2xl shadow-[5px_5px_0_0_currentColor]"
            >
              <rect width="720" height="320" rx="28" fill={colours.background} />
              <circle cx="680" cy="285" r="95" fill={colours.soft} opacity="0.7" />
              <path d="M0 20C160 70 250-30 420 28s220 24 300-8V0H0Z" fill={colours.soft} opacity="0.9" />
              <text
                x="40"
                y="57"
                fill={colours.ink}
                fontFamily="ui-sans-serif, system-ui"
                fontSize="25"
                fontWeight="900"
              >
                {repo.name.slice(0, 36)}
              </text>
              <text x="40" y="83" fill={colours.ink} fontFamily="ui-sans-serif, system-ui" fontSize="13" opacity="0.7">
                {repo.fullName.slice(0, 64)}
              </text>
              <RepoSprite accent={colours.accent} ink={colours.ink} />
              <g fontFamily="ui-sans-serif, system-ui">
                <CardBody
                  kind={kind}
                  architecture={architecture}
                  treeStats={treeStats}
                  composition={composition}
                  streak={streak}
                  dna={dna}
                  ink={colours.ink}
                  accent={colours.accent}
                  soft={colours.soft}
                />
              </g>
              <text
                x="627"
                y="300"
                fill={colours.ink}
                fontFamily="ui-sans-serif, system-ui"
                fontSize="11"
                fontWeight="700"
                opacity="0.68"
              >
                share.keysi.dev
              </text>
            </svg>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              className="h-10 rounded-xl border-2 px-4 text-sm shadow-[3px_3px_0_0_currentColor]"
              onClick={download}
            >
              <Download /> Download SVG
            </Button>
            <Button
              variant="outline"
              className="h-10 rounded-xl border-2 bg-background px-4 text-sm shadow-[3px_3px_0_0_currentColor]"
              onClick={() => void copyEmbed()}
            >
              {copyState === "copied" ? <Check /> : <Clipboard />}
              {copyState === "copied" ? "Embed copied" : copyState === "error" ? "Copy failed" : "Copy README embed"}
            </Button>
            <p className="text-xs text-muted-foreground">SVG stays yours: no tracking image or expiring token</p>
          </div>
        </div>
      </div>
    </section>
  );
}
