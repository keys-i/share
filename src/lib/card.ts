import type { CompositionAnalysis, RepositoryDna, TreeStats } from "@/lib/repo-insights";
import type { SecurityAnalysis } from "@/lib/security";

export type CardKind = "architect" | "guardian" | "alchemist" | "sprinter";
export type CardRarity = "uncommon" | "rare" | "holo rare" | "mythic";
export type CardScores = Record<CardKind, number>;

export type CardGenome = {
  kind: CardKind;
  power: number;
  rarity: CardRarity;
  serial: string;
  scores: CardScores;
};

export type CardSignals = {
  repository: string;
  architectureLayers: number;
  treeStats: TreeStats;
  composition: CompositionAnalysis;
  streak: { activeDays: number; current: number; longest: number };
  dna: RepositoryDna;
  security: SecurityAnalysis;
};

const kinds: readonly CardKind[] = ["architect", "guardian", "alchemist", "sprinter"];

function clamp(value: number) {
  return Math.max(0, Math.min(99, Math.round(value)));
}

function ratio(value: number, ceiling: number) {
  return Math.min(value / ceiling, 1);
}

function axis(dna: RepositoryDna, key: RepositoryDna["axes"][number]["key"]) {
  return dna.axes.find((candidate) => candidate.key === key)?.score ?? 0;
}

function hash(value: string) {
  let result = 2_166_136_261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16_777_619);
  }
  return result >>> 0;
}

/** Forge one deterministic creature from independent repository signals */
export function forgeCard({
  repository,
  architectureLayers,
  treeStats,
  composition,
  streak,
  dna,
  security,
}: CardSignals): CardGenome {
  const product = axis(dna, "product");
  const quality = axis(dna, "quality");
  const delivery = axis(dna, "delivery");
  const depth = axis(dna, "depth");
  const balance = axis(dna, "balance");
  const risks = security.findings.filter(({ status }) => status === "risk").length;
  const seed = [
    repository,
    dna.fingerprint,
    composition.dominantLanguage ?? "none",
    security.controlCount,
    security.scanCount,
    streak.activeDays,
  ].join(":");
  const spark = (kind: CardKind) => hash(`${seed}:${kind}`) % 6;

  // Normalised weights keep repository size from overpowering structure, safety, craft or rhythm
  const scores: CardScores = {
    architect: clamp(
      ratio(architectureLayers, 6) * 34 +
        ratio(Math.log2(treeStats.files + 1), 12) * 20 +
        balance * 0.22 +
        depth * 0.16 +
        product * 0.08 +
        spark("architect"),
    ),
    guardian: clamp(
      ratio(security.controlCount, 6) * 38 +
        ratio(security.scanCount, 16) * 14 +
        ratio(risks, 6) * 24 +
        ratio(security.riskyPaths.length, 8) * 8 +
        quality * 0.11 +
        spark("guardian"),
    ),
    alchemist: clamp(
      composition.diversityScore * 0.5 +
        ratio(composition.effectiveLanguages, 6) * 21 +
        ratio(composition.detectedLanguages, 8) * 16 +
        balance * 0.08 +
        spark("alchemist"),
    ),
    sprinter: clamp(
      ratio(streak.activeDays, 14) * 34 +
        ratio(streak.current, 7) * 24 +
        ratio(streak.longest, 14) * 25 +
        delivery * 0.12 +
        spark("sprinter"),
    ),
  };

  let kind = kinds[0];
  for (const candidate of kinds) {
    if (scores[candidate] > scores[kind]) kind = candidate;
  }
  const average = (scores.architect + scores.guardian + scores.alchemist + scores.sprinter) / kinds.length;
  const synergy = kinds.filter((candidate) => scores[candidate] >= 50).length;
  const power = Math.max(1, clamp(scores[kind] * 0.78 + average * 0.22 + synergy * 2));
  const rarity: CardRarity = power >= 90 ? "mythic" : power >= 78 ? "holo rare" : power >= 64 ? "rare" : "uncommon";

  return {
    kind,
    power,
    rarity,
    scores,
    serial: hash(seed).toString(36).toUpperCase().padStart(6, "0").slice(-6),
  };
}
