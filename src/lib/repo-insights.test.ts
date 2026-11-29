import { describe, expect, it } from "vitest";
import {
  analyseComposition,
  buildArchitecture,
  buildRepositoryDna,
  calculateActivityStreak,
  createReadmeSummary,
  summariseTree,
} from "./repo-insights";
import type { CommitHistoryEntry, RepoInfo, TreeNode } from "./types/github";

const tree: TreeNode[] = [
  {
    name: "src",
    path: "src",
    type: "tree",
    sha: "src",
    children: [
      { name: "index.ts", path: "src/index.ts", type: "blob", sha: "index", size: 100 },
      {
        name: "components",
        path: "src/components",
        type: "tree",
        sha: "components",
        children: [{ name: "card.tsx", path: "src/components/card.tsx", type: "blob", sha: "card", size: 50 }],
      },
    ],
  },
  {
    name: "tests",
    path: "tests",
    type: "tree",
    sha: "tests",
    children: [{ name: "app.test.ts", path: "tests/app.test.ts", type: "blob", sha: "test", size: 25 }],
  },
  { name: "package.json", path: "package.json", type: "blob", sha: "package", size: 10 },
];

describe("repository insights analysis", () => {
  it("summarises a nested tree without recursion", () => {
    expect(summariseTree(tree)).toEqual({ files: 4, folders: 3, bytes: 185 });
  });

  it("groups repository roots into maintainable architecture layers", () => {
    const layers = buildArchitecture(tree);
    expect(layers.map(({ name }) => name)).toEqual(["Product", "Quality", "Foundation"]);
    expect(layers[0].stats).toEqual({ files: 2, folders: 2, bytes: 150 });
    expect(layers[2].items[0]).toMatchObject({ name: "package.json", type: "blob" });
    expect(buildRepositoryDna(layers, summariseTree(tree)).fingerprint).toBe("P50-Q25-D00-K00-F43-B95");
  });

  it("derives concentration and diversity instead of repeating language percentages", () => {
    const composition = analyseComposition({ TypeScript: 80, CSS: 20 });
    expect(composition).toMatchObject({
      detectedLanguages: 2,
      dominantLanguage: "TypeScript",
      dominantShare: 80,
    });
    expect(composition.effectiveLanguages).toBeCloseTo(1.65, 2);
    expect(composition.diversityScore).toBeCloseTo(32, 8);
  });

  it("calculates current and longest streaks from unique UTC days", () => {
    const commits = ["2026-11-29", "2026-11-29", "2026-11-28", "2026-11-27", "2026-11-25"].map(
      (date, index): CommitHistoryEntry => ({
        sha: String(index),
        message: "change",
        author: "Author",
        date: `${date}T12:00:00Z`,
      }),
    );
    expect(calculateActivityStreak(commits, new Date("2026-11-29T23:00:00Z"))).toEqual({
      activeDays: 4,
      current: 3,
      longest: 3,
    });
  });

  it("generates a same-origin README summary containing only derived analysis", () => {
    const repo = {
      owner: "keys-i",
      name: "share",
      fullName: "keys-i/share",
      isPrivate: false,
      defaultBranch: "main",
      stars: 5,
      forks: 2,
    } satisfies RepoInfo;
    const architecture = buildArchitecture(tree);
    const markdown = createReadmeSummary(
      repo,
      architecture,
      summariseTree(tree),
      analyseComposition({ TypeScript: 80, CSS: 20 }),
      { activeDays: 4, current: 3, longest: 3 },
      buildRepositoryDna(architecture, summariseTree(tree)),
      false,
    );
    expect(markdown).toContain("**Quality footprint:** 1 conventional quality file");
    expect(markdown).not.toContain("Stars");
    expect(markdown).not.toContain("Forks");
    expect(markdown).toContain("https://share.keysi.dev/keys-i/share/insights/main");
    const showcase = createReadmeSummary(
      repo,
      architecture,
      summariseTree(tree),
      analyseComposition({ TypeScript: 80, CSS: 20 }),
      { activeDays: 4, current: 3, longest: 3 },
      buildRepositoryDna(architecture, summariseTree(tree)),
      false,
      { format: "showcase", structure: true, composition: false, activity: false },
    );
    expect(showcase).toContain("| Product | Quality | Delivery | Knowledge | Folder depth | Layer balance |");
    expect(showcase).not.toContain("Code diversity");
    expect(showcase).not.toContain("Activity cadence");
  });
});
