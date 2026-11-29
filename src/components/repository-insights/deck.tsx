import { Check, Clipboard, Download, Sparkles } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Card3D } from "@/components/card-3d";
import { TradeCard, type TradeCardData } from "@/components/trade-card";
import { Button } from "@/components/ui/button";
import { type CardGenome, type CardKind, forgeCard } from "@/lib/card";
import type { ArchitectureLayer, CompositionAnalysis, RepositoryDna, TreeStats } from "@/lib/repo-insights";
import type { SecurityAnalysis } from "@/lib/security";
import type { RepoInfo } from "@/lib/types/github";

const creatures: ReadonlyArray<{
  id: CardKind;
  label: string;
  detail: string;
  meter: string;
  serial: string;
}> = [
  {
    id: "architect",
    label: "The Architect",
    detail: "Builds worlds from layers, roots and repository shape",
    meter: "bg-sky-500",
    serial: "ARC",
  },
  {
    id: "guardian",
    label: "The Guardian",
    detail: "Tracks trust boundaries, controls and exposed paths",
    meter: "bg-emerald-500",
    serial: "SEC",
  },
  {
    id: "alchemist",
    label: "Stack Alchemist",
    detail: "Fuses language diversity with structural balance",
    meter: "bg-amber-500",
    serial: "MIX",
  },
  {
    id: "sprinter",
    label: "The Sprinter",
    detail: "Turns commit rhythm into momentum",
    meter: "bg-rose-500",
    serial: "RUN",
  },
];

function buildCard({
  genome,
  repo,
  architecture,
  treeStats,
  composition,
  streak,
  dna,
  security,
}: {
  genome: CardGenome;
  repo: RepoInfo;
  architecture: ArchitectureLayer[];
  treeStats: TreeStats;
  composition: CompositionAnalysis;
  streak: { activeDays: number; current: number; longest: number };
  dna: RepositoryDna;
  security: SecurityAnalysis;
}): TradeCardData {
  const creature = creatures.find(({ id }) => id === genome.kind) ?? creatures[0];
  const identity = {
    title: repo.name,
    subtitle: `${repo.fullName} · autoforged #${genome.serial}`,
    number: `${creature.serial}-${genome.serial.slice(-4)}`,
    hp: genome.power,
    rarity: genome.rarity,
  };

  if (genome.kind === "guardian") {
    return {
      ...identity,
      type: "guardian",
      accent: "#34d399",
      glow: "#d1fae5",
      flavour: "Maps the controls and risks hidden between repository paths.",
      stats: [
        { label: "guard", value: `${security.cardPower}` },
        { label: "controls", value: `${security.controlCount}/6` },
        { label: "risks", value: String(security.riskyPaths.length) },
      ],
      moves: [
        { name: "Boundary scan", power: "+24", detail: "Reveals response, ownership and automation surfaces" },
        { name: "Secret sense", power: "×2", detail: "Flags credential-shaped paths for human review" },
      ],
    };
  }
  if (genome.kind === "alchemist") {
    return {
      ...identity,
      type: "craft",
      accent: "#f59e0b",
      glow: "#fef3c7",
      flavour: "Turns a language mix into one readable structural signature.",
      stats: [
        { label: "diversity", value: `${Math.round(composition.diversityScore)}%` },
        { label: "effective", value: composition.effectiveLanguages.toFixed(1) },
        { label: "dominant", value: composition.dominantLanguage ?? "none" },
      ],
      moves: [
        { name: "Stack fusion", power: "+18", detail: "Combines effective languages without vanity totals" },
        {
          name: "Balance beam",
          power: dna.axes.find(({ key }) => key === "balance")?.score.toString() ?? "0",
          detail: "Measures structural spread across responsibilities",
        },
      ],
    };
  }
  if (genome.kind === "sprinter") {
    return {
      ...identity,
      type: "momentum",
      accent: "#fb7185",
      glow: "#ffe4e6",
      flavour: "Reads work rhythm from sampled days instead of rewarding raw volume.",
      stats: [
        { label: "current", value: String(streak.current) },
        { label: "best", value: String(streak.longest) },
        { label: "active", value: String(streak.activeDays) },
      ],
      moves: [
        { name: "Commit dash", power: `+${streak.current}`, detail: "Channels consecutive UTC activity days" },
        { name: "Steady pulse", power: `×${streak.longest}`, detail: "Rewards cadence without counting total commits" },
      ],
    };
  }
  return {
    ...identity,
    type: "architect",
    accent: "#38bdf8",
    glow: "#dbeafe",
    flavour: "Builds a navigable world from real paths and responsibility boundaries.",
    stats: [
      { label: "layers", value: String(architecture.length) },
      { label: "files", value: String(treeStats.files) },
      { label: "folders", value: String(treeStats.folders) },
    ],
    moves: [
      {
        name: "System map",
        power: `+${architecture.length}`,
        detail: "Turns repository roots into explorable neighbourhoods",
      },
      {
        name: "Pathfinder",
        power: dna.fingerprint.slice(0, 5),
        detail: "Uses evidence paths instead of invented dependencies",
      },
    ],
  };
}

export function RepoDeck({
  repo,
  architecture,
  treeStats,
  composition,
  streak,
  dna,
  security,
}: {
  repo: RepoInfo;
  architecture: ArchitectureLayer[];
  treeStats: TreeStats;
  composition: CompositionAnalysis;
  streak: { activeDays: number; current: number; longest: number };
  dna: RepositoryDna;
  security: SecurityAnalysis;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const genome = useMemo(
    () =>
      forgeCard({
        repository: repo.fullName,
        architectureLayers: architecture.length,
        treeStats,
        composition,
        streak,
        dna,
        security,
      }),
    [repo.fullName, architecture.length, treeStats, composition, streak, dna, security],
  );
  const creature = creatures.find(({ id }) => id === genome.kind) ?? creatures[0];
  const data = useMemo(
    () => buildCard({ genome, repo, architecture, treeStats, composition, streak, dna, security }),
    [genome, repo, architecture, treeStats, composition, streak, dna, security],
  );
  const filename = `${repo.name}-${genome.serial.toLowerCase()}.svg`;
  const insightUrl = `https://share.keysi.dev/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.name)}/insights/${encodeURIComponent(repo.defaultBranch)}`;

  const download = () => {
    if (!svgRef.current) return;
    const source = `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(svgRef.current)}`;
    const url = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`[![${repo.fullName} code creature](./${filename})](${insightUrl})`);
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="overflow-hidden rounded-[2rem] border-2 bg-rose-50 shadow-[7px_7px_0_0_currentColor] dark:bg-rose-950/20">
      <div className="relative border-b-2 bg-[linear-gradient(120deg,var(--color-rose-200),var(--color-amber-100),var(--color-violet-200))] p-5 text-slate-950 dark:bg-[linear-gradient(120deg,#4c1d2d,#4a3718,#39265d)] dark:text-white md:p-7">
        <Sparkles className="absolute right-8 top-7 size-9 rotate-12 text-violet-600 dark:text-violet-300" />
        <p className="text-xs font-black uppercase tracking-[0.18em]">Autoforged collectible</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight">Meet your code creature</h2>
        <p className="mt-2 text-sm font-black opacity-75">Your repository signals chose this evolution.</p>
      </div>
      <div className="grid gap-7 p-4 md:p-7 xl:grid-cols-[20rem_minmax(22rem,32rem)_1fr]">
        <aside
          aria-label="Creature genome"
          className="self-center rounded-[1.75rem] border-2 bg-amber-50 p-5 text-slate-950 shadow-[5px_5px_0_0_currentColor]"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] font-black uppercase tracking-[0.18em]">Creature genome</p>
            <span className="rounded-full border-2 bg-white px-2.5 py-1 text-[10px] font-black uppercase">
              generated
            </span>
          </div>
          <h3 className="mt-3 text-2xl font-black">{creature.label}</h3>
          <p className="mt-1 text-xs font-bold leading-5 opacity-70">{creature.detail}</p>
          <div className="mt-5 space-y-3">
            {creatures.map((candidate) => (
              <div
                key={candidate.id}
                className={genome.kind === candidate.id ? "rounded-xl bg-white p-2 ring-2 ring-slate-950" : "px-2"}
              >
                <div className="mb-1 flex items-center justify-between gap-3 text-[11px] font-black">
                  <span>{candidate.label}</span>
                  <span>{genome.scores[candidate.id]}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full border border-slate-950 bg-white">
                  <div className={`h-full ${candidate.meter}`} style={{ width: `${genome.scores[candidate.id]}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 border-t-2 border-dashed border-slate-900 pt-4 text-[10px] font-black uppercase tracking-wider">
            <div className="flex justify-between gap-3">
              <span>Genome</span>
              <span>#{genome.serial}</span>
            </div>
            <code className="mt-2 block break-all rounded-lg bg-white px-2 py-1.5 text-[9px]">{dna.fingerprint}</code>
          </div>
        </aside>
        <div className="mx-auto w-full max-w-[32rem]">
          <Card3D>
            <TradeCard data={data} svgRef={svgRef} />
          </Card3D>
        </div>
        <div className="self-center rounded-[1.75rem] border-2 bg-background p-5 shadow-[5px_5px_0_0_currentColor]">
          <p className="text-xs font-black text-muted-foreground">Yours to keep</p>
          <h3 className="mt-2 text-2xl font-black">Take it with you</h3>
          <p className="mt-2 text-xs font-semibold leading-5 text-muted-foreground">
            Forged from architecture, security, stack balance and commit rhythm.
          </p>
          <div className="mt-5 grid gap-3">
            <Button className="h-11 rounded-xl border-2 text-sm shadow-[3px_3px_0_0_currentColor]" onClick={download}>
              <Download /> Download SVG
            </Button>
            <Button
              variant="outline"
              className="h-11 rounded-xl border-2 text-sm shadow-[3px_3px_0_0_currentColor]"
              onClick={() => void copy()}
            >
              {copyState === "copied" ? <Check /> : <Clipboard />}
              {copyState === "copied" ? "Embed copied" : copyState === "error" ? "Copy failed" : "Copy README embed"}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
