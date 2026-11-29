import type { CommitHistoryEntry, RepoInfo, TreeNode } from "@/lib/types/github";

export type TreeStats = { files: number; folders: number; bytes: number };
export type ArchitectureItem = TreeStats & { name: string; path: string; type: TreeNode["type"] };
export type ArchitectureLayer = {
  name: string;
  description: string;
  items: ArchitectureItem[];
  stats: TreeStats;
};
export type CompositionAnalysis = {
  detectedLanguages: number;
  dominantLanguage: string | null;
  dominantShare: number;
  effectiveLanguages: number;
  diversityScore: number;
};
export type DnaAxis = {
  key: "product" | "quality" | "delivery" | "knowledge" | "depth" | "balance";
  code: "P" | "Q" | "D" | "K" | "F" | "B";
  label: string;
  score: number;
  detail: string;
};
export type RepositoryDna = { fingerprint: string; axes: DnaAxis[] };
export type Achievement = {
  kind: "quality" | "delivery" | "documentation" | "architecture" | "diversity" | "cadence";
  title: string;
  detail: string;
};
export type ReadmeFormat = "compact" | "detailed" | "showcase";
export type ReadmeOptions = {
  format: ReadmeFormat;
  structure: boolean;
  composition: boolean;
  activity: boolean;
};

const defaultReadmeOptions: ReadmeOptions = {
  format: "detailed",
  structure: true,
  composition: true,
  activity: true,
};

const layerDefinitions: ReadonlyArray<{
  name: string;
  description: string;
  names: Readonly<Record<string, true>>;
}> = [
  {
    name: "Product",
    description: "Application code, packages, libraries and executable entry points",
    names: {
      app: true,
      apps: true,
      src: true,
      lib: true,
      libs: true,
      packages: true,
      cmd: true,
      internal: true,
      server: true,
      client: true,
    },
  },
  {
    name: "Quality",
    description: "Automated tests, fixtures, specifications and end-to-end checks",
    names: { test: true, tests: true, spec: true, specs: true, e2e: true, fixtures: true, __tests__: true },
  },
  {
    name: "Delivery",
    description: "Build, deployment, automation and infrastructure configuration",
    names: {
      ".github": true,
      ".circleci": true,
      infra: true,
      deploy: true,
      deployment: true,
      docker: true,
      k8s: true,
      terraform: true,
      tools: true,
      scripts: true,
    },
  },
  {
    name: "Documentation",
    description: "Guides, examples, decisions and project documentation",
    names: { docs: true, doc: true, documentation: true, examples: true, example: true },
  },
  {
    name: "Assets",
    description: "Static files, media, public resources and generated artefacts",
    names: { public: true, static: true, assets: true, images: true, dist: true, build: true },
  },
];

function addStats(target: TreeStats, source: TreeStats) {
  target.files += source.files;
  target.folders += source.folders;
  target.bytes += source.bytes;
}

/**
 * Summarise arbitrary tree depth iteratively to avoid call-stack growth
 */
export function summariseTree(nodes: TreeNode[]): TreeStats {
  const stats = { files: 0, folders: 0, bytes: 0 };
  const pending = [...nodes];
  while (pending.length) {
    const node = pending.pop();
    if (!node) continue;
    if (node.type === "tree") {
      stats.folders++;
      if (node.children) pending.push(...node.children);
    } else {
      stats.files++;
      stats.bytes += node.size ?? 0;
    }
  }
  return stats;
}

/**
 * Group repository roots by conventional responsibilities without reading file content
 */
export function buildArchitecture(tree: TreeNode[]): ArchitectureLayer[] {
  const layers: ArchitectureLayer[] = [
    ...layerDefinitions.map(({ name, description }) => ({
      name,
      description,
      items: [],
      stats: { files: 0, folders: 0, bytes: 0 },
    })),
    {
      name: "Foundation",
      description: "Repository-level configuration, manifests and uncategorised modules",
      items: [],
      stats: { files: 0, folders: 0, bytes: 0 },
    },
  ];

  for (const node of tree) {
    const definition = layerDefinitions.find(({ names }) => names[node.name.toLowerCase()]);
    const layer = layers.find(({ name }) => name === (definition?.name ?? "Foundation"));
    if (!layer) continue;
    const stats = summariseTree([node]);
    layer.items.push({ ...stats, name: node.name, path: node.path, type: node.type });
    addStats(layer.stats, stats);
  }

  return layers.filter(({ items }) => items.length > 0);
}

function utcDay(value: string): number | null {
  const timestamp = Date.parse(`${value.slice(0, 10)}T00:00:00Z`);
  return Number.isFinite(timestamp) ? timestamp / 86_400_000 : null;
}

/**
 * Calculate streaks from the sampled commit window using unique UTC calendar days
 */
export function calculateActivityStreak(commits: CommitHistoryEntry[], now = new Date()) {
  const days = [...new Set(commits.map(({ date }) => utcDay(date)).filter((day): day is number => day !== null))].sort(
    (left, right) => right - left,
  );
  let longest = 0;
  let run = 0;
  let previous: number | undefined;
  for (const day of days) {
    run = previous !== undefined && previous - day === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }

  const today = utcDay(now.toISOString()) ?? 0;
  let current = 0;
  if (days[0] !== undefined && today - days[0] <= 1) {
    current = 1;
    while (current < days.length && days[current - 1] - days[current] === 1) current++;
  }
  return { activeDays: days.length, current, longest };
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}

/**
 * Build a deterministic fingerprint from structural proportions unique to this repository tree
 */
export function buildRepositoryDna(architecture: ArchitectureLayer[], treeStats: TreeStats): RepositoryDna {
  const filesFor = (name: string) => architecture.find((layer) => layer.name === name)?.stats.files ?? 0;
  const totalFiles = treeStats.files;
  const productFiles = filesFor("Product");
  const qualityFiles = filesFor("Quality");
  const deliveryFiles = filesFor("Delivery");
  const documentationFiles = filesFor("Documentation");
  const readmeFiles =
    architecture
      .find(({ name }) => name === "Foundation")
      ?.items.filter(({ name }) => /^readme(?:\\.|$)/i.test(name))
      .reduce((sum, item) => sum + item.files, 0) ?? 0;
  const percentage = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);
  const populatedLayers = architecture.map(({ stats }) => stats.files).filter((files) => files > 0);
  const layerTotal = populatedLayers.reduce((sum, files) => sum + files, 0);
  const entropy = populatedLayers.reduce((sum, files) => {
    const share = files / layerTotal;
    return sum - share * Math.log(share);
  }, 0);
  const balance = populatedLayers.length > 1 ? Math.round((entropy / Math.log(populatedLayers.length)) * 100) : 0;

  const axes: DnaAxis[] = [
    {
      key: "product",
      code: "P",
      label: "Product",
      score: percentage(productFiles, totalFiles),
      detail: `${productFiles} of ${totalFiles} mapped files sit under conventional product roots`,
    },
    {
      key: "quality",
      code: "Q",
      label: "Quality",
      score: percentage(qualityFiles, totalFiles),
      detail: `${qualityFiles} of ${totalFiles} mapped files sit under conventional quality roots`,
    },
    {
      key: "delivery",
      code: "D",
      label: "Delivery",
      score: percentage(deliveryFiles, totalFiles),
      detail: `${deliveryFiles} of ${totalFiles} mapped files sit under automation or delivery roots`,
    },
    {
      key: "knowledge",
      code: "K",
      label: "Knowledge",
      score: percentage(documentationFiles + readmeFiles, totalFiles),
      detail: `${documentationFiles + readmeFiles} mapped documentation and README files form the knowledge signal`,
    },
    {
      key: "depth",
      code: "F",
      label: "Folder depth",
      score: percentage(treeStats.folders, treeStats.files + treeStats.folders),
      detail: `${treeStats.folders} folders across ${treeStats.files + treeStats.folders} mapped tree nodes`,
    },
    {
      key: "balance",
      code: "B",
      label: "Layer balance",
      score: balance,
      detail: `Normalised entropy across ${populatedLayers.length} populated responsibility layers`,
    },
  ];
  return {
    axes,
    fingerprint: axes.map(({ code, score }) => `${code}${String(score).padStart(2, "0")}`).join("-"),
  };
}

/**
 * Derive concentration and diversity signals instead of repeating GitHub's language chart
 */
export function analyseComposition(languages: Record<string, number>): CompositionAnalysis {
  const entries = Object.entries(languages).filter(([, bytes]) => bytes > 0);
  const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (!total) {
    return {
      detectedLanguages: 0,
      dominantLanguage: null,
      dominantShare: 0,
      effectiveLanguages: 0,
      diversityScore: 0,
    };
  }

  let entropy = 0;
  let squaredShares = 0;
  let dominantLanguage: string | null = null;
  let dominantShare = 0;
  for (const [language, bytes] of entries) {
    const share = bytes / total;
    entropy -= share * Math.log(share);
    squaredShares += share * share;
    if (share > dominantShare) {
      dominantLanguage = language;
      dominantShare = share;
    }
  }
  return {
    detectedLanguages: entries.length,
    dominantLanguage,
    dominantShare: dominantShare * 100,
    effectiveLanguages: Math.exp(entropy),
    diversityScore: (1 - squaredShares) * 100,
  };
}

export function buildAchievements({
  architecture,
  treeStats,
  composition,
  currentStreak,
}: {
  architecture: ArchitectureLayer[];
  treeStats: TreeStats;
  composition: CompositionAnalysis;
  currentStreak: number;
}): Achievement[] {
  const quality = architecture.find(({ name }) => name === "Quality");
  const delivery = architecture.find(({ name }) => name === "Delivery");
  const documentation = architecture.find(({ name }) => name === "Documentation");
  return [
    quality
      ? {
          kind: "quality",
          title: "Quality-minded",
          detail: `${quality.stats.files} quality files across ${quality.items.length} roots`,
        }
      : null,
    delivery
      ? {
          kind: "delivery",
          title: "Delivery-aware",
          detail: `${delivery.items.length} automation and delivery roots`,
        }
      : null,
    documentation
      ? {
          kind: "documentation",
          title: "Knowledge mapped",
          detail: `${documentation.stats.files} documentation files`,
        }
      : null,
    architecture.length >= 4 && treeStats.files > 0
      ? {
          kind: "architecture",
          title: "Layered system",
          detail: `${architecture.length} inferred responsibility layers`,
        }
      : null,
    composition.diversityScore >= 35
      ? {
          kind: "diversity",
          title: "Balanced stack",
          detail: `${composition.diversityScore.toFixed(0)}% code diversity score`,
        }
      : null,
    currentStreak >= 3
      ? { kind: "cadence", title: "Steady cadence", detail: `${currentStreak} consecutive active days` }
      : null,
  ].filter((achievement): achievement is Achievement => achievement !== null);
}

/**
 * Produce portable Markdown containing derived analysis rather than GitHub profile statistics
 */
export function createReadmeSummary(
  repo: RepoInfo,
  architecture: ArchitectureLayer[],
  treeStats: TreeStats,
  composition: CompositionAnalysis,
  streak: { activeDays: number; current: number; longest: number },
  dna: RepositoryDna,
  truncated: boolean,
  options: ReadmeOptions = defaultReadmeOptions,
) {
  const qualityFiles = architecture.find(({ name }) => name === "Quality")?.stats.files ?? 0;
  const deliveryRoots = architecture.find(({ name }) => name === "Delivery")?.items.length ?? 0;
  const qualityShare = treeStats.files ? (qualityFiles / treeStats.files) * 100 : 0;
  const qualityLabel = qualityFiles === 1 ? "file" : "files";
  const heading =
    options.format === "compact"
      ? `### ${repo.fullName} · ${dna.fingerprint}`
      : `## ${repo.fullName} architecture analysis`;
  const lines = [
    heading,
    "",
    options.format === "showcase"
      ? `> ${repo.description ?? "Repository architecture overview"}`
      : (repo.description ?? "Repository architecture overview"),
    "",
  ];

  if (options.structure && options.format === "showcase") {
    lines.push(
      "### Repository DNA",
      "",
      "| Product | Quality | Delivery | Knowledge | Folder depth | Layer balance |",
      "| ---: | ---: | ---: | ---: | ---: | ---: |",
      `| ${dna.axes.map(({ score }) => `${score}%`).join(" | ")} |`,
      "",
    );
  } else if (options.structure) {
    lines.push(
      `- **Structure:** ${treeStats.files} files and ${treeStats.folders} folders across ${architecture.length} inferred responsibility layers`,
      `- **Quality footprint:** ${qualityFiles} conventional quality ${qualityLabel} (${qualityShare.toFixed(1)}% of mapped files)`,
      `- **Delivery surface:** ${deliveryRoots} automation or delivery roots`,
      `- **Repository DNA:** ${dna.fingerprint}`,
    );
  }

  if (options.composition) {
    lines.push(
      `- **Code diversity:** ${composition.diversityScore.toFixed(0)}% diversity with ${composition.effectiveLanguages.toFixed(1)} effective languages`,
    );
  }
  if (options.activity) {
    lines.push(
      `- **Activity cadence:** ${streak.current} current and ${streak.longest} longest consecutive active days in the ${streak.activeDays}-day sample`,
    );
  }
  if (truncated && options.structure) {
    lines.push("- **Scope:** GitHub truncated this very large repository tree, so structural values are partial");
  }
  lines.push(
    "",
    `**Explore the interactive analysis:** https://share.keysi.dev/${repo.fullName}/insights/${repo.defaultBranch}`,
  );
  return lines.filter(Boolean).join("\n");
}
