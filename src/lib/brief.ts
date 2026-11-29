import type { TreeNode } from "@/lib/types/github";

export type BriefPriority = "act" | "inspect" | "ready";

export type BriefStep = {
  label: string;
  note: string;
  path: string;
  type: TreeNode["type"];
};

export type BriefFinding = {
  id: "focus" | "coverage" | "boundaries" | "delivery" | "handoff";
  title: string;
  answer: string;
  why: string;
  action: string;
  priority: BriefPriority;
  evidence: TreeNode[];
};

export type RepositoryBrief = {
  route: BriefStep[];
  findings: BriefFinding[];
};

const productRoots = new Set([
  "app",
  "apps",
  "api",
  "client",
  "cmd",
  "internal",
  "lib",
  "packages",
  "server",
  "services",
  "src",
]);
const manifestNames = new Set([
  "package.json",
  "cargo.toml",
  "go.mod",
  "pyproject.toml",
  "composer.json",
  "gemfile",
  "pom.xml",
  "build.gradle",
]);

function flattenTree(tree: TreeNode[]) {
  const nodes = new Map<string, TreeNode>();
  const pending = [...tree];
  while (pending.length) {
    const node = pending.pop();
    if (!node || nodes.has(node.path)) continue;
    nodes.set(node.path, node);
    if (node.children) pending.push(...node.children);
  }
  return [...nodes.values()].sort((left, right) => left.path.localeCompare(right.path));
}

function isTestPath(path: string) {
  const lower = path.toLowerCase();
  return (
    lower.includes("/test/") ||
    lower.includes("/tests/") ||
    lower.startsWith("test/") ||
    lower.startsWith("tests/") ||
    lower.includes(".test.") ||
    lower.includes(".spec.")
  );
}

function isDeliveryPath(path: string) {
  const lower = path.toLowerCase();
  const name = lower.split("/").at(-1) ?? lower;
  return (
    lower.startsWith(".github/workflows/") ||
    name === "dockerfile" ||
    name.startsWith("dockerfile.") ||
    name.startsWith("wrangler.") ||
    name === "vercel.json" ||
    name === "netlify.toml" ||
    name === "fly.toml" ||
    name.endsWith(".tf") ||
    lower.includes("/k8s/") ||
    lower.startsWith("k8s/")
  );
}

function isBoundaryPath(path: string) {
  return /(^|\/)(api|auth|oauth|session|middleware|routes?|server|worker|db|database|schema|migrations?)(\/|\.|-|$)/i.test(
    path,
  );
}

function firstMatch(nodes: TreeNode[], match: (node: TreeNode) => boolean) {
  return nodes.find(match);
}

function makeRoute(nodes: TreeNode[]): BriefStep[] {
  const readme = firstMatch(nodes, ({ path, type }) => type === "blob" && /^readme(?:\.[^/]+)?$/i.test(path));
  const manifest = firstMatch(nodes, ({ name, type }) => type === "blob" && manifestNames.has(name.toLowerCase()));
  const entry = firstMatch(nodes, ({ path, type }) => {
    if (type !== "blob") return false;
    return (
      /^(src\/(index|main|app)|app|main|server|worker)\.[^/]+$/i.test(path) || /^cmd\/[^/]+\/main\.[^/]+$/i.test(path)
    );
  });
  const test = firstMatch(nodes, ({ path, type }) => type === "blob" && isTestPath(path));
  const delivery = firstMatch(nodes, ({ path, type }) => type === "blob" && isDeliveryPath(path));

  return [
    readme && { label: "Orient", note: "Project intent and usage", path: readme.path, type: readme.type },
    manifest && { label: "Set up", note: "Runtime and commands", path: manifest.path, type: manifest.type },
    entry && { label: "Enter", note: "Likely execution entry", path: entry.path, type: entry.type },
    test && { label: "Verify", note: "Conventional test example", path: test.path, type: test.type },
    delivery && { label: "Ship", note: "Delivery configuration", path: delivery.path, type: delivery.type },
  ].filter((step): step is BriefStep => Boolean(step));
}

export function buildRepositoryBrief(tree: TreeNode[]): RepositoryBrief {
  const nodes = flattenTree(tree);
  const files = nodes.filter(({ type }) => type === "blob");
  const roots = nodes.filter(({ path, type }) => type === "tree" && !path.includes("/"));
  const rootCounts = roots
    .map((root) => ({ root, files: files.filter(({ path }) => path.startsWith(`${root.path}/`)).length }))
    .filter(({ files: count }) => count > 0)
    .sort((left, right) => right.files - left.files || left.root.path.localeCompare(right.root.path));
  const largest = rootCounts[0];
  const concentration = largest && files.length ? Math.round((largest.files / files.length) * 100) : 0;

  const codeRoots = roots.filter(({ name }) => productRoots.has(name.toLowerCase()));
  const uncoveredRoots = codeRoots.filter(
    ({ path }) => !files.some((file) => file.path.startsWith(`${path}/`) && isTestPath(file.path)),
  );
  const testFiles = files.filter(({ path }) => isTestPath(path));
  const boundaries = nodes.filter(({ path }) => isBoundaryPath(path)).slice(0, 8);
  const delivery = files.filter(({ path }) => isDeliveryPath(path)).slice(0, 8);

  const handoffChecks = [
    { label: "README", match: (path: string) => /^readme(?:\.[^/]+)?$/i.test(path) },
    { label: "CONTRIBUTING", match: (path: string) => /^contributing(?:\.[^/]+)?$/i.test(path) },
    { label: "SECURITY", match: (path: string) => /(^|\/)security\.md$/i.test(path) },
    { label: "CODEOWNERS", match: (path: string) => /(^|\/)codeowners$/i.test(path) },
  ];
  const presentHandoff = nodes.filter(({ path }) => handoffChecks.some(({ match }) => match(path)));
  const missingHandoff = handoffChecks
    .filter(({ match }) => !nodes.some(({ path }) => match(path)))
    .map(({ label }) => label);

  const findings: BriefFinding[] = [
    {
      id: "focus",
      title: "Change blast radius",
      answer: largest
        ? `${largest.root.path} holds ${largest.files} of ${files.length} mapped files (${concentration}%).`
        : "No top-level code area could be measured from this tree.",
      why:
        concentration >= 60
          ? "Most implementation paths converge here, so broad edits deserve an explicit impact pass."
          : "The implementation is spread across multiple roots; cross-root contracts deserve the impact pass.",
      action: largest
        ? `Review callers, tests and ownership around ${largest.root.path} before a broad refactor.`
        : "Load a complete repository tree before planning a broad refactor.",
      priority: concentration >= 60 ? "act" : largest ? "inspect" : "ready",
      evidence: largest ? [largest.root] : [],
    },
    {
      id: "coverage",
      title: "Test proximity",
      answer: uncoveredRoots.length
        ? `${uncoveredRoots.map(({ path }) => path).join(", ")} ${uncoveredRoots.length === 1 ? "has" : "have"} no conventional test file inside ${uncoveredRoots.length === 1 ? "it" : "them"}.`
        : codeRoots.length
          ? "Every conventional product root contains at least one conventional test path."
          : `${testFiles.length} conventional test ${testFiles.length === 1 ? "path is" : "paths are"} visible, but no standard product root was detected.`,
      why: "Test proximity shortens the route from a changed module to the checks most likely to protect it.",
      action: uncoveredRoots.length
        ? "Map each listed root to its real test suite, then add the relationship to contributor guidance."
        : "Keep tests beside the boundary they protect and run them for changes in that root.",
      priority: uncoveredRoots.length ? "act" : "ready",
      evidence: uncoveredRoots.length ? uncoveredRoots.slice(0, 6) : testFiles.slice(0, 6),
    },
    {
      id: "boundaries",
      title: "Trust-boundary review",
      answer: boundaries.length
        ? `${boundaries.length} likely input, identity or data boundary paths need human review.`
        : "No conventional API, auth, session, route or data boundary path was found.",
      why: "These names often sit where untrusted input becomes application state; path names are clues, not proof.",
      action: boundaries.length
        ? "Trace validation, authorisation and error handling through these paths before changing external behaviour."
        : "Identify the actual external-input boundary and document its validation and authorisation path.",
      priority: boundaries.length ? "inspect" : "ready",
      evidence: boundaries,
    },
    {
      id: "delivery",
      title: "Release surface",
      answer: delivery.length
        ? `${delivery.length} delivery ${delivery.length === 1 ? "file exposes" : "files expose"} the path from source to production.`
        : "No conventional workflow, container, cloud or infrastructure file is visible.",
      why: "Release files join repository code to credentials, permissions and production state.",
      action: delivery.length
        ? "Check least-privilege permissions, immutable installs and untrusted pull-request triggers in these files."
        : "Document how this repository reaches production and where release credentials are controlled.",
      priority: delivery.length ? "inspect" : "act",
      evidence: delivery,
    },
    {
      id: "handoff",
      title: "Maintainer handoff",
      answer: missingHandoff.length
        ? `The mapped root is missing ${missingHandoff.join(", ")}.`
        : "README, contribution, security and ownership handoff files are all visible.",
      why: "A new maintainer needs the operating rules GitHub’s repository summary cannot explain.",
      action: missingHandoff.length
        ? `Add ${missingHandoff[0]} first, with concrete setup, review or response instructions.`
        : "Keep these files aligned with the actual setup, review and incident process.",
      priority: missingHandoff.length >= 2 ? "act" : missingHandoff.length ? "inspect" : "ready",
      evidence: presentHandoff.slice(0, 6),
    },
  ];

  return { route: makeRoute(nodes), findings };
}
