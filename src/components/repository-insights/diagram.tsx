import { type ReactNode, useId } from "react";
import type { ComponentEdge, ComponentKind, ComponentNode, SystemMap } from "@/lib/arch";

export type DiagramMode = "overview" | "components" | "modules";

export const diagramModes: ReadonlyArray<{ id: DiagramMode; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "components", label: "Components" },
  { id: "modules", label: "Modules" },
];

type PositionedNode = { node: ComponentNode; x: number; y: number; width: number; height: number };
type Boundary = { id: string; label: string; x: number; y: number; width: number; height: number; colour: string };

const colours: Record<ComponentKind, string> = {
  interface: "#38bdf8",
  service: "#818cf8",
  component: "#c084fc",
  domain: "#f472b6",
  database: "#fbbf24",
  integration: "#2dd4bf",
  test: "#34d399",
  delivery: "#fb7185",
  module: "#94a3b8",
};

function shorten(value: string, maximum = 24) {
  if (value.length <= maximum) return value;
  return `${value.slice(0, maximum - 1)}…`;
}

function nodeColour(node: ComponentNode) {
  return colours[node.kind];
}

function SemanticShape({ node, x, y, width, height, selected }: PositionedNode & { selected: boolean }) {
  const colour = nodeColour(node);
  const fill = selected ? colour : "#111827";
  const stroke = selected ? "#f8fafc" : colour;
  const ink = selected ? "#08111f" : "#f8fafc";
  const labelX = x + 42;
  let shape: ReactNode;

  if (node.kind === "service" || node.kind === "integration") {
    shape = (
      <path
        d={`M${x + 14} ${y}H${x + width - 14}L${x + width} ${y + height / 2}L${x + width - 14} ${y + height}H${x + 14}L${x} ${y + height / 2}Z`}
        fill={fill}
        stroke={stroke}
        strokeWidth={selected ? 3 : 2}
      />
    );
  } else if (node.kind === "domain") {
    shape = (
      <path
        d={`M${x + 16} ${y}H${x + width - 16}L${x + width} ${y + 16}V${y + height - 16}L${x + width - 16} ${y + height}H${x + 16}L${x} ${y + height - 16}V${y + 16}Z`}
        fill={fill}
        stroke={stroke}
        strokeWidth={selected ? 3 : 2}
      />
    );
  } else if (node.kind === "database") {
    shape = (
      <>
        <path
          d={`M${x} ${y + 9}C${x} ${y - 3} ${x + width} ${y - 3} ${x + width} ${y + 9}V${y + height - 9}C${x + width} ${y + height + 3} ${x} ${y + height + 3} ${x} ${y + height - 9}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? 3 : 2}
        />
        <path
          d={`M${x} ${y + 9}C${x} ${y + 21} ${x + width} ${y + 21} ${x + width} ${y + 9}`}
          fill="none"
          stroke={stroke}
        />
      </>
    );
  } else if (node.kind === "delivery") {
    shape = (
      <path
        d={`M${x + 16} ${y + height}C${x - 5} ${y + height} ${x - 5} ${y + 23} ${x + 15} ${y + 21}C${x + 20} ${y + 3} ${x + 45} ${y - 5} ${x + 58} ${y + 11}C${x + 72} ${y + 3} ${x + 89} ${y + 11} ${x + 91} ${y + 24}H${x + width - 16}C${x + width + 5} ${y + 24} ${x + width + 5} ${y + height} ${x + width - 16} ${y + height}Z`}
        fill={fill}
        stroke={stroke}
        strokeWidth={selected ? 3 : 2}
      />
    );
  } else if (node.kind === "test") {
    shape = (
      <path
        d={`M${x + width / 2} ${y} ${x + width} ${y + 13}V${y + height * 0.56}C${x + width} ${y + height * 0.82} ${x + width * 0.72} ${y + height} ${x + width / 2} ${y + height}C${x + width * 0.28} ${y + height} ${x} ${y + height * 0.82} ${x} ${y + height * 0.56}V${y + 13}Z`}
        fill={fill}
        stroke={stroke}
        strokeWidth={selected ? 3 : 2}
      />
    );
  } else {
    shape = (
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={node.kind === "interface" ? 10 : node.kind === "module" ? 4 : 7}
        fill={fill}
        stroke={stroke}
        strokeWidth={selected ? 3 : 2}
      />
    );
  }

  return (
    <g>
      {shape}
      {node.kind === "interface" && (
        <>
          <path d={`M${x} ${y + 12}H${x + width}`} stroke={stroke} />
          <circle cx={x + 8} cy={y + 6} r="2" fill={stroke} />
          <circle cx={x + 15} cy={y + 6} r="2" fill={stroke} />
        </>
      )}
      {node.kind === "component" && (
        <>
          <rect x={x - 4} y={y + 12} width="11" height="9" rx="2" fill={fill} stroke={stroke} />
          <rect x={x - 4} y={y + 29} width="11" height="9" rx="2" fill={fill} stroke={stroke} />
        </>
      )}
      {node.kind === "module" && (
        <>
          <path
            d={`M${x + 12} ${y + 12}h17M${x + 12} ${y + 20}h17M${x + 12} ${y + 28}h12`}
            stroke={stroke}
            strokeWidth="2"
          />
          <path d={`M${x + 30} ${y}v11h11`} fill="none" stroke={stroke} />
        </>
      )}
      {node.kind === "service" && (
        <path
          d={`M${x + 12} ${y + 18}h17m-6-6 6 6-6 6m6 9H${x + 12}m6-6-6 6 6 6`}
          fill="none"
          stroke={stroke}
          strokeWidth="2"
        />
      )}
      {node.kind === "integration" && (
        <>
          <circle cx={x + 20} cy={y + height / 2} r="8" fill="none" stroke={stroke} strokeWidth="2" />
          <path d={`M${x + 28} ${y + height / 2}h8`} stroke={stroke} strokeWidth="2" />
        </>
      )}
      {node.kind === "domain" && (
        <path d={`m${x + 21} ${y + 12} 10 13-10 13-10-13Z`} fill="none" stroke={stroke} strokeWidth="2" />
      )}
      {node.kind === "test" && (
        <path d={`m${x + 14} ${y + 26} 6 6 12-15`} fill="none" stroke={stroke} strokeLinecap="round" strokeWidth="3" />
      )}
      {node.kind === "delivery" && (
        <path d={`M${x + 13} ${y + 34}h24`} stroke={stroke} strokeLinecap="round" strokeWidth="2" />
      )}
      <text x={labelX} y={y + 24} fill={ink} fontFamily="ui-sans-serif, system-ui" fontSize="13" fontWeight="800">
        {shorten(node.name)}
      </text>
      <text
        x={labelX}
        y={y + 42}
        fill={ink}
        fillOpacity="0.68"
        fontFamily="ui-monospace, monospace"
        fontSize="9"
        fontWeight="700"
      >
        {node.files} {node.files === 1 ? "FILE" : "FILES"}
      </text>
    </g>
  );
}

function positionGrid(nodes: ComponentNode[], width: number, columns: number, top = 72): PositionedNode[] {
  const gapX = 28;
  const gapY = 30;
  const side = 38;
  const nodeWidth = (width - side * 2 - gapX * (columns - 1)) / columns;
  return nodes.map((node, index) => ({
    node,
    x: side + (index % columns) * (nodeWidth + gapX),
    y: top + Math.floor(index / columns) * (72 + gapY),
    width: nodeWidth,
    height: 58,
  }));
}

function overviewLayout(map: SystemMap) {
  const nodes = positionGrid(map.graph.containers, 1160, 3, 78);
  const rows = Math.max(1, Math.ceil(nodes.length / 3));
  return { nodes, boundaries: [] as Boundary[], edges: map.graph.containerEdges, height: 120 + rows * 102 };
}

function componentLayout(map: SystemMap) {
  const containers = map.graph.containers.filter(({ id }) =>
    map.graph.components.some(({ parentId }) => parentId === id),
  );
  const boundaryWidth = 352;
  const boundaryHeight = 216;
  const boundaries: Boundary[] = [];
  const nodes: PositionedNode[] = [];
  for (const [index, container] of containers.entries()) {
    const x = 22 + (index % 3) * 380;
    const y = 54 + Math.floor(index / 3) * 244;
    boundaries.push({
      id: container.id,
      label: container.name,
      x,
      y,
      width: boundaryWidth,
      height: boundaryHeight,
      colour: nodeColour(container),
    });
    const children = map.graph.components.filter(({ parentId }) => parentId === container.id).slice(0, 4);
    for (const [childIndex, node] of children.entries()) {
      nodes.push({
        node,
        x: x + 18 + (childIndex % 2) * 164,
        y: y + 52 + Math.floor(childIndex / 2) * 72,
        width: 152,
        height: 56,
      });
    }
  }
  const rows = Math.max(1, Math.ceil(containers.length / 3));
  return { nodes, boundaries, edges: map.graph.componentEdges, height: 76 + rows * 244 };
}

function moduleLayout(map: SystemMap, focusId?: string) {
  const focused =
    map.graph.components.find(({ id }) => id === focusId) ??
    map.graph.components.find(({ id }) => map.graph.modules.some(({ parentId }) => parentId === id)) ??
    map.graph.components[0];
  const modules = focused ? map.graph.modules.filter(({ parentId }) => parentId === focused.id) : [];
  const nodes = positionGrid(modules, 1160, 3, 108);
  const rows = Math.max(1, Math.ceil(nodes.length / 3));
  const boundaries: Boundary[] = focused
    ? [
        {
          id: focused.id,
          label: focused.path,
          x: 18,
          y: 48,
          width: 1124,
          height: 98 + rows * 102,
          colour: nodeColour(focused),
        },
      ]
    : [];
  const visible = new Set(modules.map(({ id }) => id));
  const edges = map.graph.moduleEdges.filter(({ from, to }) => visible.has(from) && visible.has(to));
  return { nodes, boundaries, edges, height: 146 + rows * 102 };
}

function Edge({
  edge,
  positions,
  markerId,
}: {
  edge: ComponentEdge;
  positions: Map<string, PositionedNode>;
  markerId: string;
}) {
  const from = positions.get(edge.from);
  const to = positions.get(edge.to);
  if (!from || !to) return null;
  const x1 = from.x + from.width / 2;
  const y1 = from.y + from.height / 2;
  const x2 = to.x + to.width / 2;
  const y2 = to.y + to.height / 2;
  const bend = Math.max(28, Math.abs(x2 - x1) * 0.32);
  const path = `M${x1} ${y1}C${x1 + (x2 >= x1 ? bend : -bend)} ${y1},${x2 - (x2 >= x1 ? bend : -bend)} ${y2},${x2} ${y2}`;
  return (
    <g>
      <path d={path} fill="none" stroke="#020617" strokeWidth="7" />
      <path
        d={path}
        fill="none"
        markerEnd={`url(#${markerId})`}
        stroke="#cbd5e1"
        strokeOpacity="0.82"
        strokeWidth="2"
      />
      {edge.count > 1 && (
        <g transform={`translate(${(x1 + x2) / 2} ${(y1 + y2) / 2})`}>
          <circle r="11" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
          <text
            y="4"
            fill="#0f172a"
            fontFamily="ui-monospace, monospace"
            fontSize="9"
            fontWeight="900"
            textAnchor="middle"
          >
            {edge.count}
          </text>
        </g>
      )}
    </g>
  );
}

export function ArchitectureDiagram({
  map,
  mode,
  selectedId,
  focusId,
  onSelect,
  onDrill,
}: {
  map: SystemMap;
  mode: DiagramMode;
  selectedId?: string;
  focusId?: string;
  onSelect: (id: string) => void;
  onDrill: (mode: DiagramMode, focusId?: string) => void;
}) {
  const id = useId();
  const markerId = `${id}-arrow`;
  const gridId = `${id}-grid`;
  const layout =
    mode === "overview"
      ? overviewLayout(map)
      : mode === "components"
        ? componentLayout(map)
        : moduleLayout(map, focusId);
  const positions = new Map(layout.nodes.map((node) => [node.node.id, node]));

  return (
    <div className="overflow-x-auto rounded-2xl border-2 bg-slate-950 p-2 shadow-[5px_5px_0_0_#0f172a] md:p-4">
      <svg
        viewBox={`0 0 1160 ${Math.max(250, layout.height)}`}
        role="img"
        aria-label={`${diagramModes.find(({ id: modeId }) => modeId === mode)?.label} component diagram`}
        className="min-w-[820px]"
      >
        <defs>
          <marker id={markerId} markerHeight="9" markerWidth="9" orient="auto" refX="8" refY="4.5">
            <path d="M0 0 9 4.5 0 9Z" fill="#cbd5e1" />
          </marker>
          <pattern id={gridId} width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M28 0H0V28" fill="none" stroke="#334155" strokeOpacity="0.3" />
          </pattern>
        </defs>
        <rect width="1160" height={Math.max(250, layout.height)} rx="22" fill="#080d18" />
        <rect width="1160" height={Math.max(250, layout.height)} rx="22" fill={`url(#${gridId})`} />

        {layout.boundaries.map((boundary) => (
          <g key={boundary.id}>
            <rect
              x={boundary.x}
              y={boundary.y}
              width={boundary.width}
              height={boundary.height}
              rx="18"
              fill="#0f172a"
              fillOpacity="0.86"
              stroke={boundary.colour}
              strokeDasharray="8 5"
              strokeWidth="2"
            />
            <rect
              x={boundary.x + 14}
              y={boundary.y - 13}
              width={Math.min(260, boundary.label.length * 8 + 34)}
              height="27"
              rx="13"
              fill={boundary.colour}
            />
            <text
              x={boundary.x + 28}
              y={boundary.y + 5}
              fill="#07111f"
              fontFamily="ui-monospace, monospace"
              fontSize="11"
              fontWeight="900"
            >
              {shorten(boundary.label, 28)}
            </text>
          </g>
        ))}

        {layout.edges.map((edge) => (
          <Edge key={`${edge.from}-${edge.to}`} edge={edge} positions={positions} markerId={markerId} />
        ))}

        {layout.nodes.map((positioned) => (
          <a
            key={positioned.node.id}
            href={`#architecture-${encodeURIComponent(positioned.node.id)}`}
            aria-label={`Inspect ${positioned.node.path}`}
            className="cursor-pointer outline-none"
            onClick={(event) => {
              event.preventDefault();
              onSelect(positioned.node.id);
              if (mode === "overview") onDrill("components", positioned.node.id);
              if (mode === "components") onDrill("modules", positioned.node.id);
            }}
          >
            <title>{positioned.node.path}</title>
            <SemanticShape {...positioned} selected={selectedId === positioned.node.id} />
          </a>
        ))}

        {!layout.nodes.length && (
          <text
            x="580"
            y="135"
            fill="#94a3b8"
            fontFamily="ui-sans-serif, system-ui"
            fontSize="15"
            fontWeight="700"
            textAnchor="middle"
          >
            No source modules were available for this depth
          </text>
        )}
      </svg>
    </div>
  );
}
