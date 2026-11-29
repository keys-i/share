import type { ArchitectureFile } from "@/lib/arch";
import type { SecurityFile } from "@/lib/security";
import type { CommitHistoryEntry, RepoInfo, TreeNode } from "@/lib/types/github";

export interface RepositoryInsightsProps {
  repo: RepoInfo;
  tree: TreeNode[];
  treeTruncated: boolean;
  languages: Record<string, number>;
  recentCommits: CommitHistoryEntry[];
  securityFiles: SecurityFile[];
  architectureFiles: ArchitectureFile[];
  isSecurityLoading: boolean;
  securityError?: string | null;
  isLoading: boolean;
  onOpenPath: (path: string, type: TreeNode["type"]) => void;
}
