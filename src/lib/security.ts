import type { TreeNode } from "@/lib/types/github";

export type SecurityFinding = {
  id: "secrets" | "dependencies" | "response" | "ownership" | "testing" | "automation";
  title: string;
  status: "strong" | "watch" | "risk";
  detail: string;
  impact: string;
  action: string;
  evidence: string[];
};

export type SecurityAnalysis = {
  cardPower: number;
  findings: SecurityFinding[];
  riskyPaths: string[];
  controlCount: number;
};

function collectPaths(tree: TreeNode[]) {
  const paths: string[] = [];
  const pending = [...tree];
  while (pending.length) {
    const node = pending.pop();
    if (!node) continue;
    paths.push(node.path);
    if (node.children) pending.push(...node.children);
  }
  return paths;
}

function matching(paths: string[], checks: Array<(path: string) => boolean>) {
  return paths.filter((path) => checks.some((check) => check(path.toLowerCase()))).slice(0, 6);
}

export function analyseSecurity(tree: TreeNode[]): SecurityAnalysis {
  const paths = collectPaths(tree);
  const riskyPaths = matching(paths, [
    (path) => path.endsWith(".pem") || path.endsWith(".p12") || path.endsWith(".pfx"),
    (path) => path.endsWith(".key") && !path.endsWith(".pub"),
    (path) => path.split("/").at(-1) === ".env",
    (path) => path.includes("credentials.") || path.includes("secrets."),
  ]);
  const lockfiles = matching(paths, [
    (path) => path.endsWith("package-lock.json"),
    (path) => path.endsWith("pnpm-lock.yaml"),
    (path) => path.endsWith("yarn.lock"),
    (path) => path.endsWith("cargo.lock"),
    (path) => path.endsWith("poetry.lock"),
    (path) => path.endsWith("go.sum"),
  ]);
  const dependencyBots = matching(paths, [
    (path) => path.endsWith("dependabot.yml") || path.endsWith("dependabot.yaml"),
    (path) => path.endsWith("renovate.json") || path.endsWith("renovate.json5"),
  ]);
  const responseDocs = matching(paths, [(path) => path.endsWith("security.md"), (path) => path.endsWith("support.md")]);
  const owners = matching(paths, [(path) => path.endsWith("codeowners")]);
  const tests = matching(paths, [
    (path) =>
      path.includes("/test/") || path.includes("/tests/") || path.startsWith("test/") || path.startsWith("tests/"),
    (path) => path.includes(".test.") || path.includes(".spec."),
  ]);
  const workflows = matching(paths, [(path) => path.startsWith(".github/workflows/")]);

  const findings: SecurityFinding[] = [
    {
      id: "secrets",
      title: "Secret exposure",
      status: riskyPaths.length ? "risk" : "strong",
      detail: riskyPaths.length
        ? "Potential secret-bearing files are tracked and need manual review"
        : "No obvious private-key, credential or live environment files appear in the mapped tree",
      impact: "A committed credential can remain usable in history even after the file is deleted.",
      action: riskyPaths.length
        ? "Confirm each path is non-sensitive. If a real secret was committed, rotate it and remove it from history."
        : "Keep live environment files ignored and use repository or deployment secret stores.",
      evidence: riskyPaths,
    },
    {
      id: "dependencies",
      title: "Dependency integrity",
      status: lockfiles.length && dependencyBots.length ? "strong" : lockfiles.length ? "watch" : "risk",
      detail: lockfiles.length
        ? dependencyBots.length
          ? "Resolved dependencies and update automation are both visible"
          : "Dependencies are pinned, but no conventional update bot is visible"
        : "No conventional dependency lockfile is visible in the mapped tree",
      impact: "Unpinned or stale dependencies make builds less reproducible and delay vulnerability fixes.",
      action: !lockfiles.length
        ? "Commit the ecosystem lockfile and enforce immutable installs in CI."
        : !dependencyBots.length
          ? "Configure Dependabot or Renovate with grouped updates and required review."
          : "Confirm update pull requests run the same checks as normal code changes.",
      evidence: [...lockfiles, ...dependencyBots].slice(0, 6),
    },
    {
      id: "response",
      title: "Vulnerability response",
      status: responseDocs.length ? "strong" : "watch",
      detail: responseDocs.length
        ? "A public security or support policy gives reporters a response path"
        : "No SECURITY.md or SUPPORT.md response path is visible",
      impact: "Without a private reporting route, vulnerabilities are more likely to be disclosed publicly or ignored.",
      action: responseDocs.length
        ? "Verify the private contact and response expectations are current."
        : "Add SECURITY.md with a private reporting contact, supported versions and response expectations.",
      evidence: responseDocs,
    },
    {
      id: "ownership",
      title: "Sensitive ownership",
      status: owners.length ? "strong" : "watch",
      detail: owners.length
        ? "CODEOWNERS can route sensitive changes to accountable reviewers"
        : "No CODEOWNERS review boundary is visible",
      impact:
        "Authentication, deployment and dependency changes can merge without the people responsible for their risk.",
      action: owners.length
        ? "Check that sensitive paths require active maintainers rather than broad teams."
        : "Assign reviewers to authentication, deployment, workflow and dependency files in CODEOWNERS.",
      evidence: owners,
    },
    {
      id: "testing",
      title: "Verification boundary",
      status: tests.length ? "strong" : "watch",
      detail: tests.length
        ? "Conventional automated test paths are present"
        : "No conventional test paths are visible in the mapped tree",
      impact: "Security-sensitive behaviour can regress without a repeatable check at the external-input boundary.",
      action: tests.length
        ? "Trace which tests exercise authentication, validation and authorisation failures."
        : "Add a CI test command at the first external-input and authorisation boundary.",
      evidence: tests,
    },
    {
      id: "automation",
      title: "Automation surface",
      status: workflows.length ? "strong" : "watch",
      detail: workflows.length
        ? `${workflows.length} sampled workflow paths expose where privileged automation should be reviewed`
        : "No GitHub Actions workflow paths are visible",
      impact:
        "Workflows may combine repository-controlled code with tokens, deployment credentials and write permissions.",
      action: workflows.length
        ? "Review permissions, untrusted pull-request triggers, action pinning and secret access in every workflow."
        : "Document the real build and release automation, including where credentials are available.",
      evidence: workflows,
    },
  ];

  const strong = findings.filter(({ status }) => status === "strong").length;
  const watch = findings.filter(({ status }) => status === "watch").length;
  const cardPower = Math.max(1, Math.min(99, Math.round(strong * 16.5 + watch * 7 - riskyPaths.length * 12)));
  return { cardPower, findings, riskyPaths, controlCount: strong };
}
