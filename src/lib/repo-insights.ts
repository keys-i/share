import type { CommitHistoryEntry, RepoInfo, TreeNode } from "@/lib/types/github";

export type TreeStats = { files: number; folders: number; bytes: number };
export type ArchitectureItem = TreeStats & { name: string; path: string; type: TreeNode["type"] };
export type ArchitectureLayer = {
  name: string;
  description: string;
  items: ArchitectureItem[];
  stats: TreeStats;
};
export type Achievement = {
  kind: "stars" | "team" | "languages" | "branches" | "longevity" | "streak";
  title: string;
  detail: string;
};

const numberFormatter = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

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

export function buildAchievements({
  repo,
  contributorCount,
  languageCount,
  branchCount,
  currentStreak,
  now = Date.now(),
}: {
  repo: RepoInfo;
  contributorCount: number;
  languageCount: number;
  branchCount: number;
  currentStreak: number;
  now?: number;
}): Achievement[] {
  const age = repo.createdAt ? Math.max(0, Math.floor((now - Date.parse(repo.createdAt)) / 31_556_952_000)) : 0;
  return [
    (repo.stars ?? 0) >= 100
      ? { kind: "stars", title: "Star collector", detail: `${numberFormatter.format(repo.stars ?? 0)} stars` }
      : null,
    contributorCount >= 10 ? { kind: "team", title: "Team project", detail: `${contributorCount} contributors` } : null,
    languageCount >= 4 ? { kind: "languages", title: "Polyglot", detail: `${languageCount} visible languages` } : null,
    branchCount >= 5 ? { kind: "branches", title: "Branching out", detail: `${branchCount} branches` } : null,
    age >= 3 ? { kind: "longevity", title: "Long runner", detail: `${age} years maintained` } : null,
    currentStreak >= 3 ? { kind: "streak", title: "On a streak", detail: `${currentStreak} active days` } : null,
  ].filter((achievement): achievement is Achievement => achievement !== null);
}

/**
 * Produce portable Markdown with no external image or card dependencies
 */
export function createReadmeSummary(
  repo: RepoInfo,
  languages: Record<string, number>,
  totalCommits: number,
  contributorCount: number,
  branchCount: number,
) {
  const languageList = Object.entries(languages)
    .sort(([, left], [, right]) => right - left)
    .slice(0, 5)
    .map(([language]) => language)
    .join(", ");
  return [
    `## ${repo.fullName}`,
    "",
    repo.description ?? "Repository overview",
    "",
    "| Stars | Forks | Commits | Contributors | Branches |",
    "| ---: | ---: | ---: | ---: | ---: |",
    `| ${repo.stars ?? 0} | ${repo.forks ?? 0} | ${totalCommits} | ${contributorCount} | ${branchCount} |`,
    "",
    languageList ? `**Main languages:** ${languageList}` : "",
    `**Explore:** https://share.keysi.dev/${repo.fullName}/insights/${repo.defaultBranch}`,
  ]
    .filter(Boolean)
    .join("\n");
}
