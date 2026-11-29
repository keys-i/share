import { type ArchitectureFile, buildSystemMap, type SystemMap } from "./arch.ts";
import { buildRepositoryBrief, type RepositoryBrief } from "./brief.ts";
import { type CardGenome, forgeCard } from "./card.ts";
import {
  type ArchitectureLayer,
  analyseComposition,
  buildArchitecture,
  buildRepositoryDna,
  type CompositionAnalysis,
  calculateActivityStreak,
  type RepositoryDna,
  summariseTree,
  type TreeStats,
} from "./repo-insights.ts";
import { analyseSecurity, type SecurityAnalysis, type SecurityFile } from "./security.ts";
import type { CommitHistoryEntry, TreeNode } from "./types/github.ts";

export type ReportInput = {
  repository: string;
  tree: TreeNode[];
  languages: Record<string, number>;
  commits: CommitHistoryEntry[];
  securityFiles: SecurityFile[];
  architectureFiles: ArchitectureFile[];
};

export type RepoReport = {
  architecture: ArchitectureLayer[];
  systemMap: SystemMap;
  treeStats: TreeStats;
  streak: { activeDays: number; current: number; longest: number };
  composition: CompositionAnalysis;
  dna: RepositoryDna;
  security: SecurityAnalysis;
  brief: RepositoryBrief;
  genome: CardGenome;
};

/** Build one deterministic report from bounded repository evidence */
export function createReport(input: ReportInput): RepoReport {
  const architecture = buildArchitecture(input.tree);
  const systemMap = buildSystemMap(input.tree, input.architectureFiles);
  const treeStats = summariseTree(input.tree);
  const streak = calculateActivityStreak(input.commits);
  const composition = analyseComposition(input.languages);
  const dna = buildRepositoryDna(architecture, treeStats);
  const security = analyseSecurity(input.tree, input.securityFiles);
  const brief = buildRepositoryBrief(input.tree);
  const genome = forgeCard({
    repository: input.repository,
    architectureLayers: architecture.length,
    treeStats,
    composition,
    streak,
    dna,
    security,
  });

  return { architecture, systemMap, treeStats, streak, composition, dna, security, brief, genome };
}
