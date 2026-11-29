import { Check, Clipboard, Download } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Card3D } from "@/components/card-3d";
import { TradeCard, type TradeCardData } from "@/components/trade-card";
import { Button } from "@/components/ui/button";
import type { CardGenome, CardKind } from "@/lib/card";
import type { ArchitectureLayer, CompositionAnalysis, RepositoryDna, TreeStats } from "@/lib/repo-insights";
import type { SecurityAnalysis } from "@/lib/security";
import type { RepoInfo } from "@/lib/types/github";

const creatures: ReadonlyArray<{
  id: CardKind;
  label: string;
  meter: string;
  serial: string;
}> = [
  { id: "architect", label: "The Architect", meter: "bg-sky-500", serial: "ARC" },
  { id: "guardian", label: "The Guardian", meter: "bg-emerald-500", serial: "SEC" },
  { id: "alchemist", label: "Stack Alchemist", meter: "bg-amber-500", serial: "MIX" },
  { id: "sprinter", label: "The Sprinter", meter: "bg-rose-500", serial: "RUN" },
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
    subtitle: `${repo.fullName} / autoforged #${genome.serial}`,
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
      { label: "areas", value: String(architecture.length) },
      { label: "files", value: String(treeStats.files) },
      { label: "folders", value: String(treeStats.folders) },
    ],
    moves: [
      {
        name: "Component map",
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
  genome,
}: {
  repo: RepoInfo;
  architecture: ArchitectureLayer[];
  treeStats: TreeStats;
  composition: CompositionAnalysis;
  streak: { activeDays: number; current: number; longest: number };
  dna: RepositoryDna;
  security: SecurityAnalysis;
  genome: CardGenome;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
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
    <section className="overflow-hidden rounded-2xl border-2 bg-slate-950 text-white shadow-[7px_7px_0_0_currentColor]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-700 p-5 md:px-7">
        <h2 className="text-2xl font-black tracking-tight md:text-3xl">Your repo hatched a creature</h2>
        <div className="flex gap-2 text-xs font-bold">
          <span className="rounded-full border border-slate-600 px-3 py-1">{genome.rarity}</span>
          <span className="rounded-full border border-slate-600 px-3 py-1">#{genome.serial}</span>
        </div>
      </header>

      <div className="grid items-center gap-8 p-4 md:p-7 lg:grid-cols-[minmax(20rem,34rem)_minmax(18rem,1fr)]">
        <div className="mx-auto w-full max-w-[34rem]">
          <Card3D>
            <TradeCard data={data} svgRef={svgRef} />
          </Card3D>
        </div>

        <div className="space-y-5">
          <div>
            <h3 className="text-3xl font-black">{creature.label}</h3>
            <div className="mt-5 grid gap-3">
              {creatures.map((candidate) => (
                <div key={candidate.id}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-xs font-bold">
                    <span>{candidate.label}</span>
                    <span>{genome.scores[candidate.id]}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${candidate.meter}`}
                      style={{ width: `${genome.scores[candidate.id]}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <Button className="h-11 rounded-xl border-2 text-sm shadow-[3px_3px_0_0_#475569]" onClick={download}>
              <Download /> Download SVG
            </Button>
            <Button
              variant="outline"
              className="h-11 rounded-xl border-2 bg-slate-900 text-sm text-white shadow-[3px_3px_0_0_#475569] hover:bg-slate-800 hover:text-white"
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
