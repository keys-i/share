import { Check, Clipboard, Download } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { TradeCard, type TradeCardData } from "@/components/trade-card";
import { Button } from "@/components/ui/button";
import type { GitHubUser, ProfileRepo } from "@/lib/types/github";

type DeckKind = "creator" | "portfolio" | "stack";

function cardData(kind: DeckKind, user: GitHubUser, repos: ProfileRepo[]): TradeCardData {
  const originals = repos.filter(({ isFork, archived }) => !isFork && !archived);
  const stars = originals.reduce((total, repo) => total + repo.stars, 0);
  const languages = new Map<string, number>();
  for (const repo of originals)
    if (repo.language) languages.set(repo.language, (languages.get(repo.language) ?? 0) + 1);
  const mainLanguage = [...languages].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Mixed";
  const active = originals.filter(
    ({ updatedAt }) => Date.now() - Date.parse(updatedAt) < 1000 * 60 * 60 * 24 * 90,
  ).length;

  if (kind === "portfolio") {
    return {
      title: user.name ?? user.login,
      subtitle: `@${user.login} · public portfolio edition`,
      number: "PRT-002",
      type: "builder",
      hp: Math.min(999, originals.length * 8 + stars),
      rarity: originals.length >= 10 ? "portfolio holo" : "portfolio rare",
      accent: "#fbbf24",
      glow: "#fef3c7",
      flavour: "Collects original work into a single portable portfolio signal.",
      stats: [
        { label: "originals", value: String(originals.length) },
        { label: "stars", value: String(stars) },
        { label: "active 90d", value: String(active) },
      ],
      moves: [
        {
          name: "Project forge",
          power: `+${originals.length}`,
          detail: "Turns original repositories into a focused body of work",
        },
        { name: "Community spark", power: `×${stars}`, detail: "Channels earned attention without follower inflation" },
      ],
    };
  }
  if (kind === "stack") {
    return {
      title: user.name ?? user.login,
      subtitle: `@${user.login} · stack identity edition`,
      number: "STK-003",
      type: "alchemist",
      hp: Math.min(999, languages.size * 22 + originals.length * 4),
      rarity: "prismatic",
      accent: "#a78bfa",
      glow: "#ede9fe",
      flavour: "Finds a craft signature across projects instead of one repository.",
      stats: [
        { label: "languages", value: String(languages.size) },
        { label: "primary", value: mainLanguage },
        { label: "projects", value: String(originals.length) },
      ],
      moves: [
        {
          name: "Stack shift",
          power: `×${languages.size}`,
          detail: "Combines public project languages into one identity",
        },
        { name: "Main craft", power: mainLanguage.slice(0, 8), detail: "Reveals the most repeated project language" },
      ],
    };
  }
  return {
    title: user.name ?? user.login,
    subtitle: `@${user.login} · ${user.type.toLowerCase()} profile edition`,
    number: "ID-001",
    type: user.type === "Organization" ? "guild" : "creator",
    hp: Math.min(999, user.followers + originals.length * 6),
    rarity: user.type === "Organization" ? "guild holo" : "creator holo",
    accent: "#38bdf8",
    glow: "#dbeafe",
    flavour: user.bio ?? "Builds in public and leaves useful paths for others to follow.",
    stats: [
      { label: "followers", value: String(user.followers) },
      { label: "projects", value: String(originals.length) },
      { label: "following", value: String(user.following) },
    ],
    moves: [
      {
        name: "Open source aura",
        power: `+${originals.length}`,
        detail: "Projects a visible field of original public work",
      },
      { name: "Network link", power: `×${user.followers}`, detail: "Connects community reach to portfolio evidence" },
    ],
  };
}

export function ProfileDeck({ user, repos }: { user: GitHubUser; repos: ProfileRepo[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [kind, setKind] = useState<DeckKind>("creator");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const data = useMemo(() => cardData(kind, user, repos), [kind, user, repos]);
  const filename = `${user.login}-${kind}-card.svg`;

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
      await navigator.clipboard.writeText(
        `[![${user.login} profile card](./${filename})](https://share.keysi.dev/${encodeURIComponent(user.login)})`,
      );
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("error");
    }
  };

  const choices = [
    {
      id: "creator",
      label: user.type === "Organization" ? "Guild card" : "Creator card",
      colour: "border-sky-500 bg-sky-100",
    },
    { id: "portfolio", label: "Portfolio card", colour: "border-amber-500 bg-amber-100" },
    { id: "stack", label: "Stack card", colour: "border-violet-500 bg-violet-100" },
  ] satisfies Array<{ id: DeckKind; label: string; colour: string }>;

  return (
    <section className="grid gap-7 xl:grid-cols-[18rem_minmax(22rem,32rem)_1fr]">
      <div className="xl:col-span-3">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-violet-600">Collectible profile set</p>
        <h2 className="mt-1 text-3xl font-black tracking-tight">Profile trading cards</h2>
      </div>
      <fieldset>
        <legend className="mb-3 text-sm font-black">Choose a profile evolution</legend>
        <div className="space-y-3">
          {choices.map((choice, index) => (
            <label
              key={choice.id}
              className={`block cursor-pointer rounded-2xl border-2 p-4 text-slate-950 transition hover:-translate-y-1 ${choice.colour} ${kind === choice.id ? "-rotate-1 shadow-[5px_5px_0_0_currentColor] ring-2 ring-foreground" : ""}`}
            >
              <input
                className="sr-only"
                type="radio"
                name="profile-card"
                checked={kind === choice.id}
                onChange={() => setKind(choice.id)}
              />
              <span className="text-[10px] font-black uppercase tracking-widest">Evolution {index + 1}</span>
              <strong className="mt-1 block text-lg font-black">{choice.label}</strong>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mx-auto w-full max-w-[32rem]">
        <TradeCard data={data} svgRef={svgRef} />
      </div>
      <div className="self-center rounded-[1.75rem] border-2 bg-background p-5 shadow-[5px_5px_0_0_currentColor]">
        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Shareable collection</p>
        <h3 className="mt-2 text-2xl font-black">Take this card</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Download the portable SVG, then commit it beside your profile README. No tracking image or service dependency.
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
    </section>
  );
}
