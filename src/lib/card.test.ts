import { describe, expect, it } from "vitest";
import { type CardSignals, forgeCard } from "./card";

const base: CardSignals = {
  repository: "keys-i/share",
  architectureLayers: 1,
  treeStats: { files: 4, folders: 1, bytes: 100 },
  composition: {
    detectedLanguages: 1,
    dominantLanguage: "TypeScript",
    dominantShare: 100,
    effectiveLanguages: 1,
    diversityScore: 0,
  },
  streak: { activeDays: 0, current: 0, longest: 0 },
  dna: {
    fingerprint: "P00-Q00-D00-K00-F00-B00",
    axes: [
      { key: "product", code: "P", label: "Product", score: 0, detail: "" },
      { key: "quality", code: "Q", label: "Quality", score: 0, detail: "" },
      { key: "delivery", code: "D", label: "Delivery", score: 0, detail: "" },
      { key: "knowledge", code: "K", label: "Knowledge", score: 0, detail: "" },
      { key: "depth", code: "F", label: "Folder depth", score: 0, detail: "" },
      { key: "balance", code: "B", label: "Layer balance", score: 0, detail: "" },
    ],
  },
  security: { cardPower: 0, findings: [], riskyPaths: [], controlCount: 0, scanCount: 0 },
};

describe("forgeCard", () => {
  it("returns the same creature for the same repository signals", () => {
    expect(forgeCard(base)).toEqual(forgeCard(base));
  });

  it("chooses the alchemist for a strongly mixed stack", () => {
    const genome = forgeCard({
      ...base,
      composition: {
        detectedLanguages: 8,
        dominantLanguage: "TypeScript",
        dominantShare: 20,
        effectiveLanguages: 6,
        diversityScore: 88,
      },
    });

    expect(genome.kind).toBe("alchemist");
    expect(genome.scores.alchemist).toBeGreaterThan(genome.scores.architect);
  });

  it("chooses the sprinter for a sustained activity rhythm", () => {
    const genome = forgeCard({
      ...base,
      streak: { activeDays: 14, current: 7, longest: 14 },
    });

    expect(genome.kind).toBe("sprinter");
    expect(genome.power).toBeGreaterThan(70);
  });

  it("changes its serial when the repository identity changes", () => {
    const first = forgeCard(base);
    const second = forgeCard({ ...base, repository: "keys-i/another" });

    expect(second.serial).not.toBe(first.serial);
  });
});
