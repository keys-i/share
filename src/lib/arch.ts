import { summariseTree, type TreeStats } from "./repo-insights.ts";
import type { TreeNode } from "./types/github.ts";

export type ArchitectureFile = { path: string; content: string };
export type SystemZoneId = "entry" | "transport" | "core" | "domain" | "integration" | "data" | "quality" | "delivery";
export type ComponentKind =
  | "interface"
  | "service"
  | "component"
  | "domain"
  | "database"
  | "integration"
  | "test"
  | "delivery"
  | "module";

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

export type ComponentNode = TreeStats & {
  id: string;
  name: string;
  path: string;
  type: TreeNode["type"];
  kind: ComponentKind;
  parentId?: string;
};

export type ComponentEdge = {
  from: string;
  to: string;
  count: number;
  evidence: string[];
};

export type ComponentGraph = {
  containers: ComponentNode[];
  components: ComponentNode[];
  modules: ComponentNode[];
  containerEdges: ComponentEdge[];
  componentEdges: ComponentEdge[];
  moduleEdges: ComponentEdge[];
};

export type SystemMap = {
  zones: SystemZone[];
  entryPoints: TreeNode[];
  boundaries: TreeNode[];
  graph: ComponentGraph;
};

const zoneDefinitions: ReadonlyArray<Omit<SystemZone, "items"> & { matches: RegExp[] }> = [
  {
    id: "entry",
    label: "Interface",
    purpose: "User-facing surfaces and execution entry points",
    question: "Where does work enter the system?",
    checks: [
      "Trace input to its first handler",
      "Check validation and user-visible failures",
      "Find callers before changing contracts",
    ],
    matches: [/(^|\/)(app|apps|pages?|views?|ui|components?|web|client|public)$/i, /(^|\/)(index|main|app)\.[^/]+$/i],
  },
  {
    id: "transport",
    label: "Transport",
    purpose: "Protocol handlers, routes and background execution",
    question: "How does work cross the system boundary?",
    checks: ["Validate untrusted input", "Separate transport from product rules", "Trace protocol failures"],
    matches: [
      /(^|\/)(api|routes?|controllers?|handlers?|middleware|transport|http|rpc|graphql)$/i,
      /(^|\/)(server|worker)\.[^/]+$/i,
    ],
  },
  {
    id: "core",
    label: "Application",
    purpose: "Use cases, features and orchestration",
    question: "Where is work coordinated?",
    checks: [
      "Identify callers and downstream contracts",
      "Keep orchestration independent of delivery",
      "Run the nearest focused tests",
    ],
    matches: [/(^|\/)(lib|libs|core|features?|services?|modules?|use-cases?|internal|packages?|shared)$/i],
  },
  {
    id: "domain",
    label: "Domain",
    purpose: "Business entities, policies and invariant rules",
    question: "Which rules must always hold?",
    checks: [
      "Keep invariants independent of frameworks",
      "Model invalid states explicitly",
      "Verify the domain boundary",
    ],
    matches: [/(^|\/)(domain|entities|value-objects?|aggregates?|policies|rules)$/i],
  },
  {
    id: "integration",
    label: "Integration",
    purpose: "Identity, external systems, messaging and adapters",
    question: "Where does trust leave the process?",
    checks: ["Verify authentication and authorisation", "Bound external failures", "Keep providers behind adapters"],
    matches: [
      /(^|\/)(auth|oauth|session|adapters?|integrations?|clients?|events?|queues?|messaging|brokers?|webhooks?)$/i,
    ],
  },
  {
    id: "data",
    label: "Data",
    purpose: "Stored state, schemas, repositories and caches",
    question: "Where does durable state change?",
    checks: ["Check schema compatibility", "Preserve consistency rules", "Confirm recovery paths"],
    matches: [/(^|\/)(db|database|data|migrations?|schema|storage|repositories|models?|cache|redis|persistence)$/i],
  },
  {
    id: "quality",
    label: "Verification",
    purpose: "Tests, fixtures and executable quality boundaries",
    question: "What proves a change is safe?",
    checks: ["Map changes to focused checks", "Include a consumer-visible failure", "Keep fixtures deterministic"],
    matches: [/(^|\/)(__tests__|e2e|fixtures?|specs?|tests?)$/i, /\.(test|spec)\.[^/]+$/i],
  },
  {
    id: "delivery",
    label: "Delivery",
    purpose: "Build tooling, automation, infrastructure and delivery",
    question: "How does code reach production?",
    checks: ["Review token permissions", "Keep installs reproducible", "Confirm rollback visibility"],
    matches: [
      /(^|\/)(\.github|\.circleci|deploy|deployment|infra|k8s|scripts?|terraform|tools)$/i,
      /(^|\/)(dockerfile(?:\.[^/]+)?|package\.json|wrangler\.[^/]+|vercel\.json|netlify\.toml|fly\.toml)$/i,
    ],
  },
];

const sourceFile = /\.(?:[cm]?[jt]sx?|py|rb|rs|go|java|kt|kts|swift|php|cs)$/i;
const ignoredSource =
  /(^|\/)(?:node_modules|vendor|dist|build|coverage|generated|fixtures?|__snapshots__)(\/|$)|\.(?:test|spec)\.[^/]+$/i;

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

function componentKind(path: string): ComponentKind {
  const value = path.toLowerCase();
  if (/(^|\/)(__tests__|tests?|specs?|e2e)(\/|$)|\.(test|spec)\./.test(value)) return "test";
  if (/(^|\/)(db|database|schema|migrations?|storage|repositories|cache|redis)(\/|$)/.test(value)) return "database";
  if (/(^|\/)(auth|oauth|clients?|adapters?|integrations?|webhooks?|events?|queues?)(\/|$)/.test(value))
    return "integration";
  if (/(^|\/)(api|routes?|server|worker|handlers?|controllers?|services?)(\/|\.|$)/.test(value)) return "service";
  if (/(^|\/)(domain|entities|policies|rules)(\/|$)/.test(value)) return "domain";
  if (/(^|\/)(components?|pages?|views?|ui|web|client|app)(\/|$)/.test(value)) return "interface";
  if (/(^|\/)(\.github|infra|deploy|scripts?|tools)(\/|$)|(^|\/)(dockerfile|package\.json)/.test(value))
    return "delivery";
  return sourceFile.test(value) ? "module" : "component";
}

function nodeFrom(path: string, node: TreeNode | undefined, parentId?: string): ComponentNode {
  const stats = node ? summariseTree([node]) : { files: 1, folders: 0, bytes: 0 };
  return {
    ...stats,
    id: path,
    name: path.split("/").at(-1) ?? path,
    path,
    type: node?.type ?? "blob",
    kind: componentKind(path),
    parentId,
  };
}

function normalise(path: string) {
  const output: string[] = [];
  for (const part of path.replaceAll("\\", "/").split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") output.pop();
    else output.push(part);
  }
  return output.join("/");
}

function canonical(path: string) {
  return normalise(path)
    .replace(/\.(?:[cm]?[jt]sx?|py|rb|rs|go|java|kt|kts|swift|php|cs)$/i, "")
    .replace(/\/index$/i, "");
}

function dirname(path: string) {
  return path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
}

function specifiers(content: string) {
  const values = new Set<string>();
  const patterns = [
    /(?:import|export)\s+(?:type\s+)?(?:[^"'()]*?\s+from\s+)?["']([^"']+)["']/g,
    /(?:require|import)\(\s*["']([^"']+)["']\s*\)/g,
    /^\s*from\s+([.\w]+)\s+import\s+/gm,
    /^\s*use\s+((?:crate|super|self)::[^;{]+)/gm,
  ];
  for (const pattern of patterns) {
    for (const match of content.matchAll(pattern)) {
      if (match[1]) values.add(match[1]);
    }
  }
  return [...values];
}

function resolveImport(from: string, value: string, known: Map<string, string>) {
  const specifier = value.split(/[?#]/, 1)[0]?.replaceAll("::", "/") ?? "";
  let target = "";
  if (specifier.startsWith(".")) target = normalise(`${dirname(from)}/${specifier}`);
  else if (specifier.startsWith("@/")) target = `src/${specifier.slice(2)}`;
  else if (specifier.startsWith("~/")) target = specifier.slice(2);
  else if (value.startsWith("crate::")) target = `src/${specifier.slice("crate/".length)}`;
  else if (!specifier.includes("/") && !specifier.includes(".")) target = specifier;
  else return;

  const key = canonical(target);
  return known.get(key) ?? known.get(`${key}/index`) ?? known.get(canonical(`src/${target}`));
}

function aggregateEdges(
  moduleEdges: Array<{ from: string; to: string }>,
  groupFor: (path: string) => string | undefined,
): ComponentEdge[] {
  const edges = new Map<string, ComponentEdge>();
  for (const edge of moduleEdges) {
    const from = groupFor(edge.from);
    const to = groupFor(edge.to);
    if (!from || !to || from === to) continue;
    const key = `${from}\u0000${to}`;
    const existing = edges.get(key) ?? { from, to, count: 0, evidence: [] };
    existing.count += 1;
    if (existing.evidence.length < 3) existing.evidence.push(`${edge.from} → ${edge.to}`);
    edges.set(key, existing);
  }
  return [...edges.values()].sort((left, right) => right.count - left.count || left.from.localeCompare(right.from));
}

function buildGraph(tree: TreeNode[], files: ArchitectureFile[]): ComponentGraph {
  const nodes = flatten(tree);
  const byPath = new Map(nodes.map((node) => [node.path, node]));
  const moduleFiles = files.filter(({ path }) => byPath.get(path)?.type === "blob").slice(0, 18);
  const modulePaths = new Set(moduleFiles.map(({ path }) => path));
  const topLevel = tree
    .filter(({ type }) => type === "tree")
    .map((node) => ({ node, stats: summariseTree([node]) }))
    .sort((left, right) => right.stats.files - left.stats.files || left.node.path.localeCompare(right.node.path))
    .slice(0, 9)
    .map(({ node }) => node);
  const containerPaths = new Set(topLevel.map(({ path }) => path));
  for (const path of modulePaths) containerPaths.add(path.split("/")[0] ?? path);

  const containers = [...containerPaths]
    .map((path) => nodeFrom(path, byPath.get(path)))
    .sort((left, right) => right.files - left.files || left.path.localeCompare(right.path))
    .slice(0, 9);
  const visibleContainers = new Set(containers.map(({ id }) => id));
  const componentPaths = new Set<string>();
  for (const node of nodes) {
    const parts = node.path.split("/");
    if (node.type === "tree" && parts.length === 2 && visibleContainers.has(parts[0] ?? ""))
      componentPaths.add(node.path);
  }
  for (const path of modulePaths) {
    const parts = path.split("/");
    const component = parts.length > 2 ? parts.slice(0, 2).join("/") : path;
    if (visibleContainers.has(parts[0] ?? "")) componentPaths.add(component);
  }
  const components = [...componentPaths]
    .map((path) => nodeFrom(path, byPath.get(path), path.split("/")[0]))
    .sort((left, right) => right.files - left.files || left.path.localeCompare(right.path))
    .slice(0, 27);
  const visibleComponents = new Set(components.map(({ id }) => id));
  const componentFor = (path: string) => {
    const parts = path.split("/");
    const candidate = parts.length > 2 ? parts.slice(0, 2).join("/") : path;
    return visibleComponents.has(candidate) ? candidate : undefined;
  };
  const modules = moduleFiles.map(({ path }) => nodeFrom(path, byPath.get(path), componentFor(path)));
  const known = new Map<string, string>();
  for (const module of modules) {
    known.set(canonical(module.path), module.path);
    known.set(canonical(module.path).replace(/\/index$/i, ""), module.path);
  }
  const imports: Array<{ from: string; to: string }> = [];
  for (const file of moduleFiles) {
    for (const specifier of specifiers(file.content)) {
      const target = resolveImport(file.path, specifier, known);
      if (target && target !== file.path) imports.push({ from: file.path, to: target });
    }
  }
  const moduleEdges = aggregateEdges(imports, (path) => path);
  return {
    containers,
    components,
    modules,
    containerEdges: aggregateEdges(imports, (path) => path.split("/")[0]),
    componentEdges: aggregateEdges(imports, componentFor),
    moduleEdges,
  };
}

export function selectArchitectureFiles(tree: TreeNode[]) {
  return flatten(tree)
    .filter(
      ({ path, type, size }) =>
        type === "blob" && sourceFile.test(path) && !ignoredSource.test(path) && (size ?? 0) <= 100_000,
    )
    .map((node) => {
      const depth = pathDepth(node.path);
      const name = node.name.toLowerCase();
      const priority = /^(?:index|main|app|server|worker)\.[^.]+$/.test(name)
        ? 120
        : /(^|\/)(?:api|routes?|components?|services?|domain|db|auth)(\/|$)/i.test(node.path)
          ? 90
          : 60;
      return { node, score: priority - depth * 3 };
    })
    .sort((left, right) => right.score - left.score || left.node.path.localeCompare(right.node.path))
    .slice(0, 12)
    .map(({ node }) => node);
}

export function buildSystemMap(tree: TreeNode[], architectureFiles: ArchitectureFile[] = []): SystemMap {
  const nodes = flatten(tree);
  const claimed = new Set<string>();
  const zoneItems = new Map<SystemZoneId, SystemItem[]>();

  for (const definition of zoneDefinitions) {
    const items = selectItems(nodes.filter(({ path }) => matchesAny(path, definition.matches)));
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
      /(^|\/)(api|auth|oauth|session|middleware|routes?|server|worker|clients?|adapters?|integrations?|webhooks?|queues?|db|database|schema|migrations?)(\/|\.|-|$)/i.test(
        path,
      ),
    )
    .slice(0, 8);

  return { zones, entryPoints, boundaries, graph: buildGraph(tree, architectureFiles) };
}
