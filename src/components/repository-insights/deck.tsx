import { Check, Clipboard, Download, Sparkles } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { TradeCard, type TradeCardData } from "@/components/trade-card";
import { Button } from "@/components/ui/button";
import type { ArchitectureLayer, CompositionAnalysis, RepositoryDna, TreeStats } from "@/lib/repo-insights";
import type { SecurityAnalysis } from "@/lib/security";
import type { RepoInfo } from "@/lib/types/github";

type CardKind = "architect" | "guardian" | "alchemist" | "sprinter";

const choices: ReadonlyArray<{ id: CardKind; label: string; detail: string; colour: string }> = [
  {
    id: "architect",
    label: "The Architect",
    detail: "Layers, roots and repository shape",
    colour: "bg-sky-100 border-sky-500",
  },
  {
    id: "guardian",
    label: "The Guardian",
    detail: "Security posture and control surface",
    colour: "bg-emerald-100 border-emerald-500",
  },
  {
    id: "alchemist",
    label: "Stack Alchemist",
    detail: "Language diversity and code balance",
    colour: "bg-violet-100 border-violet-500",
  },
  {
    id: "sprinter",
    label: "The Sprinter",
    detail: "Sampled activity rhythm and streaks",
    colour: "bg-rose-100 border-rose-500",
  },
];

function buildCard({
  kind,
  repo,
  architecture,
  treeStats,
  composition,
  streak,
  dna,
  security,
}: {
  kind: CardKind;
  repo: RepoInfo;
  architecture: ArchitectureLayer[];
  treeStats: TreeStats;
  composition: CompositionAnalysis;
  streak: { activeDays: number; current: number; longest: number };
  dna: RepositoryDna;
  security: SecurityAnalysis;
}): TradeCardData {
  if (kind === "guardian") {
    return {
      title: repo.name,
      subtitle: `${repo.fullName} · structural security edition`,
      number: "SEC-002",
      type: "guardian",
      hp: security.cardPower,
      rarity: security.riskyPaths.length ? "alert rare" : "shield rare",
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
  if (kind === "alchemist") {
    return {
      title: repo.name,
      subtitle: `${repo.fullName} · code composition edition`,
      number: "MIX-003",
      type: "craft",
      hp: composition.diversityScore,
      rarity: "prismatic",
      accent: "#a78bfa",
      glow: "#ede9fe",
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
  if (kind === "sprinter") {
    return {
      title: repo.name,
      subtitle: `${repo.fullName} · activity pulse edition`,
      number: "RUN-004",
      type: "momentum",
      hp: Math.min(100, streak.activeDays * 8 + streak.longest * 5),
      rarity: "kinetic",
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
    title: repo.name,
    subtitle: `${repo.fullName} · architecture edition`,
    number: "ARC-001",
    type: "architect",
    hp: Math.min(100, architecture.length * 12 + Math.round(Math.log10(treeStats.files + 1) * 18)),
    rarity: architecture.length >= 5 ? "holo rare" : "field rare",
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
  const [kind, setKind] = useState<CardKind>("architect");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const data = useMemo(
    () => buildCard({ kind, repo, architecture, treeStats, composition, streak, dna, security }),
    [kind, repo, architecture, treeStats, composition, streak, dna, security],
  );
  const filename = `${repo.name}-${kind}-card.svg`;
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
      await navigator.clipboard.writeText(`[![${repo.fullName} trading card](./${filename})](${insightUrl})`);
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
        <p className="text-xs font-black uppercase tracking-[0.18em]">Collectible lab</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight">Repository trading cards</h2>
        <p className="mt-2 max-w-3xl text-sm font-medium opacity-75">
          Turn this repository into a shareable, downloadable creature card powered by architecture, security, craft or
          momentum
        </p>
      </div>
      <div className="grid gap-7 p-4 md:p-7 xl:grid-cols-[20rem_minmax(22rem,32rem)_1fr]">
        <fieldset>
          <legend className="mb-3 text-sm font-black">Choose an evolution</legend>
          <div className="space-y-3">
            {choices.map((choice, index) => (
              <label
                key={choice.id}
                className={`block cursor-pointer rounded-2xl border-2 p-4 text-slate-950 transition hover:-translate-y-1 hover:rotate-1 ${choice.colour} ${
                  kind === choice.id ? "-rotate-1 shadow-[5px_5px_0_0_currentColor] ring-2 ring-foreground" : ""
                }`}
              >
                <input
                  className="sr-only"
                  type="radio"
                  name="repo-card"
                  checked={kind === choice.id}
                  onChange={() => setKind(choice.id)}
                />
                <span className="text-[10px] font-black uppercase tracking-widest">
                  Card {String(index + 1).padStart(2, "0")}
                </span>
                <strong className="mt-1 block text-lg font-black">{choice.label}</strong>
                <span className="mt-1 block text-xs opacity-70">{choice.detail}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mx-auto w-full max-w-[32rem]">
          <TradeCard data={data} svgRef={svgRef} />
        </div>
        <div className="self-center rounded-[1.75rem] border-2 bg-background p-5 shadow-[5px_5px_0_0_currentColor]">
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Ready to trade</p>
          <h3 className="mt-2 text-2xl font-black">Own the card</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            The SVG is portable and contains no token, tracker or expiring image endpoint. Commit it beside your README
            or share it directly.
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
