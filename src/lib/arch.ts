import { summariseTree, type TreeStats } from "./repo-insights.ts";
import type { TreeNode } from "./types/github.ts";

export type SystemZoneId = "entry" | "core" | "data" | "quality" | "delivery";

export type SystemItem = TreeStats & {
  name: string;
  path: string;
  type: TreeNode["type"];
};

export type SystemZone = {
  id: SystemZoneId;
  label: string;
  purpose: string;
  question: string;
  checks: string[];
  items: SystemItem[];
};

export type SystemMap = {
  zones: SystemZone[];
  entryPoints: TreeNode[];
  boundaries: TreeNode[];
};

const zoneDefinitions: ReadonlyArray<Omit<SystemZone, "items"> & { matches: RegExp[] }> = [
  {
    id: "entry",
    label: "Interface layer",
    purpose: "User-facing surfaces and likely execution entry points",
    question: "Where does work enter the system?",
    checks: [
      "Trace input to its first handler",
      "Check validation and user-visible failures",
      "Find every caller before changing the contract",
    ],
    matches: [
      /(^|\/)(app|apps|pages?|routes?|views?|ui|components?|web|client|public)$/i,
      /(^|\/)(index|main|app|server|worker)\.[^/]+$/i,
    ],
  },
  {
    id: "core",
    label: "Application layer",
    purpose: "Shared rules, features and reusable application behaviour",
    question: "Where do product rules live?",
    checks: [
      "Identify callers and downstream contracts",
      "Keep product rules independent of presentation",
      "Run the nearest focused tests",
    ],
    matches: [/(^|\/)(lib|libs|core|domain|features?|services?|modules?|internal|packages?|shared)$/i],
  },
  {
    id: "data",
    label: "Data and integration layer",
    purpose: "External APIs, identity, persistence and state transitions",
    question: "Where does trust or state change?",
    checks: [
      "Verify authentication and authorisation",
      "Check schema and migration compatibility",
      "Trace retries, timeouts and failure handling",
    ],
    matches: [
      /(^|\/)(api|auth|oauth|session|db|database|data|migrations?|schema|storage|repositories|adapters?|integrations?|clients?)$/i,
    ],
  },
  {
    id: "quality",
    label: "Verification layer",
    purpose: "Tests, fixtures and executable quality boundaries",
    question: "What proves a change is safe?",
    checks: [
      "Map the changed boundary to a focused check",
      "Include a consumer-visible failure path",
      "Keep fixtures deterministic and isolated",
    ],
    matches: [/(^|\/)(__tests__|e2e|fixtures?|specs?|tests?)$/i, /\.(test|spec)\.[^/]+$/i],
  },
  {
    id: "delivery",
    label: "Delivery layer",
    purpose: "Build tooling, automation, infrastructure and production delivery",
    question: "How does code reach production?",
    checks: [
      "Review token and secret permissions",
      "Keep dependency installation reproducible",
      "Confirm rollback and failure visibility",
    ],
    matches: [
      /(^|\/)(\.github|\.circleci|deploy|deployment|infra|k8s|scripts?|terraform|tools)$/i,
      /(^|\/)(dockerfile(?:\.[^/]+)?|package\.json|wrangler\.[^/]+|vercel\.json|netlify\.toml|fly\.toml)$/i,
    ],
  },
];

function flatten(tree: TreeNode[]) {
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

function pathDepth(path: string) {
  return path.split("/").length;
}

function selectItems(candidates: TreeNode[]) {
  const selected: TreeNode[] = [];
  for (const candidate of [...candidates].sort(
    (left, right) => pathDepth(left.path) - pathDepth(right.path) || left.path.localeCompare(right.path),
  )) {
    if (selected.some(({ path }) => candidate.path.startsWith(`${path}/`))) continue;
    selected.push(candidate);
  }
  return selected.slice(0, 8).map((node) => ({
    ...summariseTree([node]),
    name: node.name,
    path: node.path,
    type: node.type,
  }));
}

function matchesAny(path: string, matches: RegExp[]) {
  return matches.some((pattern) => pattern.test(path));
}

export function buildSystemMap(tree: TreeNode[]): SystemMap {
  const nodes = flatten(tree);
  const claimed = new Set<string>();
  const zoneItems = new Map<SystemZoneId, SystemItem[]>();

  for (const definition of zoneDefinitions) {
    const candidates = nodes.filter(({ path }) => matchesAny(path, definition.matches));
    const items = selectItems(candidates);
    zoneItems.set(definition.id, items);
    for (const item of items) claimed.add(item.path);
  }

  const coreItems = zoneItems.get("core") ?? [];
  const coveredRoots = new Set([...claimed].map((path) => path.split("/")[0]));
  const fallbackRoots = tree.filter(
    ({ path, type }) => type === "tree" && !path.includes("/") && !coveredRoots.has(path),
  );
  coreItems.push(...selectItems(fallbackRoots).filter(({ path }) => !coreItems.some((item) => item.path === path)));
  zoneItems.set("core", coreItems.slice(0, 8));

  const zones = zoneDefinitions
    .map(({ matches: _matches, ...definition }) => ({ ...definition, items: zoneItems.get(definition.id) ?? [] }))
    .filter(({ items }) => items.length > 0);

  const entryPoints = nodes
    .filter(({ path, type }) => type === "blob" && /(^|\/)(index|main|app|server|worker)\.[^/]+$/i.test(path))
    .slice(0, 6);
  const boundaries = nodes
    .filter(({ path }) =>
      /(^|\/)(api|auth|oauth|session|middleware|routes?|server|worker|db|database|schema|migrations?)(\/|\.|-|$)/i.test(
        path,
      ),
    )
    .slice(0, 8);

  return { zones, entryPoints, boundaries };
}
