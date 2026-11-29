import type { TreeNode } from "@/lib/types/github";

export type SecurityFile = { path: string; content: string };
export type SecurityEvidence = { path: string; line?: number; excerpt?: string };

export type SecurityFinding = {
  id: "secrets" | "injection" | "commands" | "automation" | "dependencies" | "response";
  title: string;
  status: "strong" | "watch" | "risk";
  detail: string;
  action: string;
  evidence: SecurityEvidence[];
};

export type SecurityAnalysis = {
  cardPower: number;
  findings: SecurityFinding[];
  riskyPaths: string[];
  controlCount: number;
  scanCount: number;
};

const textFile = /\.(?:[cm]?[jt]sx?|py|rb|rs|go|java|kt|php|sh|bash|zsh|ya?ml|json|toml|xml)$/i;

function flatten(tree: TreeNode[]) {
  const nodes: TreeNode[] = [];
  const pending = [...tree];
  while (pending.length) {
    const node = pending.pop();
    if (!node) continue;
    nodes.push(node);
    if (node.children) pending.push(...node.children);
  }
  return nodes;
}

export function selectSecurityFiles(tree: TreeNode[]) {
  return flatten(tree)
    .filter(({ path, type, size }) => type === "blob" && textFile.test(path) && (size ?? 0) <= 200_000)
    .map((node) => {
      const lower = node.path.toLowerCase();
      let priority = 0;
      if (lower.startsWith(".github/workflows/")) priority = 100;
      else if (/(^|\/)(package\.json|cargo\.toml|pyproject\.toml|go\.mod|gemfile)$/i.test(lower)) priority = 95;
      else if (/(auth|oauth|session|middleware|route|page|handler|api|server|worker|config)/i.test(lower))
        priority = 80;
      else if (/(^|\/)(index|main|app)\.[^/]+$/i.test(lower)) priority = 70;
      return { node, priority };
    })
    .filter(({ priority }) => priority > 0)
    .sort((left, right) => right.priority - left.priority || left.node.path.localeCompare(right.node.path))
    .slice(0, 16)
    .map(({ node }) => node);
}

function scan(files: SecurityFile[], rules: RegExp[]) {
  const evidence: SecurityEvidence[] = [];
  for (const file of files) {
    const lines = file.content.split(/\r?\n/);
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index] ?? "";
      if (!rules.some((rule) => rule.test(line))) continue;
      evidence.push({ path: file.path, line: index + 1, excerpt: line.trim().slice(0, 140) });
      if (evidence.length === 8) return evidence;
    }
  }
  return evidence;
}

function structural(paths: string[]): SecurityEvidence[] {
  return paths.slice(0, 8).map((path) => ({ path }));
}

export function analyseSecurity(tree: TreeNode[], files: SecurityFile[] = []): SecurityAnalysis {
  const paths = flatten(tree).map(({ path }) => path);
  const riskyPaths = paths.filter((path) => {
    const lower = path.toLowerCase();
    return (
      lower.endsWith(".pem") ||
      lower.endsWith(".p12") ||
      lower.endsWith(".pfx") ||
      (lower.endsWith(".key") && !lower.endsWith(".pub")) ||
      lower.split("/").at(-1) === ".env" ||
      lower.includes("credentials.") ||
      lower.includes("secrets.")
    );
  });
  const lockfiles = paths.filter((path) =>
    /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|cargo\.lock|poetry\.lock|go\.sum)$/i.test(path),
  );
  const dependencyBots = paths.filter((path) => /(dependabot\.ya?ml|renovate\.json5?)$/i.test(path));
  const responseDocs = paths.filter((path) => /(^|\/)(security|support)\.md$/i.test(path));
  const owners = paths.filter((path) => /(^|\/)codeowners$/i.test(path));
  const scanned = files.length > 0;

  const secretContent = scan(files, [
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /\bAKIA[0-9A-Z]{16}\b/,
    /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
  ]);
  const injection = scan(files, [
    /\bdangerouslySetInnerHTML\b/,
    /\.innerHTML\s*=/,
    /\bdocument\.write\s*\(/,
    /\beval\s*\(/,
    /\bnew\s+Function\s*\(/,
  ]);
  const commands = scan(files, [
    /from\s+["'](?:node:)?child_process["']/,
    /require\(["'](?:node:)?child_process["']\)/,
    /\bshell\s*:\s*true\b/,
    /\bDeno\.Command\s*\(/,
    /\bBun\.\$\b/,
  ]);
  const workflowFiles = files.filter(({ path }) => path.toLowerCase().startsWith(".github/workflows/"));
  const automation = scan(workflowFiles, [
    /\bpull_request_target\s*:/,
    /\bpermissions\s*:\s*write-all\b/,
    /uses\s*:\s*[^@\s]+@(?![0-9a-f]{40}\b)[^\s#]+/i,
    /\$\{\{\s*github\.event\./,
  ]);
  const installHooks = scan(
    files.filter(({ path }) => path.toLowerCase().endsWith("package.json")),
    [/"(?:preinstall|install|postinstall|prepare)"\s*:/],
  );

  const findings: SecurityFinding[] = [
    {
      id: "secrets",
      title: "Committed secrets",
      status: riskyPaths.length || secretContent.length ? "risk" : scanned ? "strong" : "watch",
      detail:
        riskyPaths.length || secretContent.length
          ? "Credential material needs immediate review."
          : scanned
            ? "No high-confidence secret signature found in scanned files."
            : "Source files have not been scanned.",
      action:
        riskyPaths.length || secretContent.length
          ? "Rotate confirmed credentials, then remove them from Git history."
          : "Keep credentials in the deployment secret store.",
      evidence: [...structural(riskyPaths), ...secretContent].slice(0, 8),
    },
    {
      id: "injection",
      title: "Injection sinks",
      status: injection.length ? "watch" : scanned ? "strong" : "watch",
      detail: injection.length
        ? `${injection.length} executable or HTML sink ${injection.length === 1 ? "was" : "were"} found.`
        : scanned
          ? "No common HTML or code-execution sink found in scanned files."
          : "Source files have not been scanned.",
      action: injection.length
        ? "Trace each value to its source and require contextual sanitisation before the sink."
        : "Keep unsafe rendering and dynamic execution out of input paths.",
      evidence: injection,
    },
    {
      id: "commands",
      title: "Command execution",
      status: commands.length ? "watch" : scanned ? "strong" : "watch",
      detail: commands.length
        ? `${commands.length} process-execution signal ${commands.length === 1 ? "was" : "were"} found.`
        : scanned
          ? "No common process-execution primitive found in scanned files."
          : "Source files have not been scanned.",
      action: commands.length
        ? "Use argument arrays, fixed executables and no shell interpolation for untrusted values."
        : "Keep process execution isolated from request data.",
      evidence: commands,
    },
    {
      id: "automation",
      title: "Workflow privilege",
      status: automation.length ? "risk" : workflowFiles.length ? "strong" : "watch",
      detail: automation.length
        ? `${automation.length} workflow privilege or supply-chain signal ${automation.length === 1 ? "was" : "were"} found.`
        : workflowFiles.length
          ? "Scanned workflows contain no selected high-risk trigger, permission or action reference."
          : "No workflow file was scanned.",
      action: automation.length
        ? "Pin actions by commit SHA and remove write access or untrusted event interpolation."
        : "Keep workflow permissions explicit and read-only by default.",
      evidence: automation,
    },
    {
      id: "dependencies",
      title: "Dependency execution",
      status: installHooks.length ? "watch" : lockfiles.length && dependencyBots.length ? "strong" : "watch",
      detail: installHooks.length
        ? `${installHooks.length} lifecycle ${installHooks.length === 1 ? "script can" : "scripts can"} execute during dependency installation.`
        : lockfiles.length
          ? "A lockfile is present; no scanned package lifecycle hook was found."
          : "No conventional lockfile is visible.",
      action: installHooks.length
        ? "Audit lifecycle commands and disable scripts where the build does not require them."
        : lockfiles.length
          ? "Enforce immutable installs in CI."
          : "Commit the ecosystem lockfile.",
      evidence: installHooks.length ? installHooks : structural([...lockfiles, ...dependencyBots]),
    },
    {
      id: "response",
      title: "Security ownership",
      status: responseDocs.length && owners.length ? "strong" : "watch",
      detail:
        responseDocs.length && owners.length
          ? "A reporting path and review owners are visible."
          : "The reporting path or sensitive-code ownership is missing.",
      action: !responseDocs.length
        ? "Add SECURITY.md with a private reporting contact."
        : !owners.length
          ? "Assign security-sensitive paths in CODEOWNERS."
          : "Keep contacts and owners current.",
      evidence: structural([...responseDocs, ...owners]),
    },
  ];

  const controlCount = findings.filter(({ status }) => status === "strong").length;
  const cardPower = Math.max(
    1,
    Math.min(99, controlCount * 16 - findings.filter(({ status }) => status === "risk").length * 8),
  );
  return { cardPower, findings, riskyPaths, controlCount, scanCount: files.length };
}
