import type { CommitHistoryEntry, RepoInfo, TreeNode } from "@/lib/types/github";

export interface RepositoryInsightsProps {
  repo: RepoInfo;
  tree: TreeNode[];
  treeTruncated: boolean;
  languages: Record<string, number>;
  recentCommits: CommitHistoryEntry[];
  isLoading: boolean;
  onOpenPath: (path: string, type: TreeNode["type"]) => void;
}
