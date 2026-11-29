import { useId } from "react";
import type { SystemMap, SystemZoneId } from "@/lib/arch";

type DiagramMode = "layers" | "runtime" | "delivery";
type LayerStyle = { colour: string; number: string };
type NodeKind =
  | "interface"
  | "service"
  | "component"
  | "model"
  | "database"
  | "gateway"
  | "queue"
  | "cache"
  | "event"
  | "test"
  | "pipeline"
  | "cloud"
  | "config"
  | "terminal"
  | "document"
  | "function"
  | "package";

function nodeKind(path: string, zone: SystemZoneId): NodeKind {
  const value = path.toLowerCase();
  if (zone === "quality" || /(^|[/.-])(test|tests|spec|e2e|fixture)/.test(value)) return "test";
  if (/(^|[/.-])(docker|infra|k8s|kubernetes|terraform|cloud)([/.-]|$)/.test(value)) return "cloud";
  if (/(^|[/.-])(workflow|deploy|release|ci)([/.-]|$)/.test(value)) return "pipeline";
  if (/(^|[/.-])(queue|broker|kafka|rabbit|pubsub|messaging)([/.-]|$)/.test(value)) return "queue";
  if (/(^|[/.-])(cache|redis|memcache)([/.-]|$)/.test(value)) return "cache";
  if (/(^|[/.-])(event|events|webhook)([/.-]|$)/.test(value)) return "event";
  if (/(^|[/.-])(cli|command|commands|bin)([/.-]|$)/.test(value)) return "terminal";
  if (/(^|[/.-])(lambda|function|functions)([/.-]|$)/.test(value)) return "function";
  if (/(^|[/.-])(readme|docs|documentation)([/.-]|$)|\.md$/i.test(value)) return "document";
  if (/(^|\/)(package\.json|pyproject\.toml|cargo\.toml|go\.mod)$/.test(value)) return "package";
  if (/(^|[/.-])(config|settings|env)([/.-]|$)|\.(ya?ml|toml|ini)$/i.test(value)) return "config";
  if (/(^|[/.-])(db|database|schema|migration|storage|repository)([/.-]|$)/.test(value)) return "database";
  if (/(^|[/.-])(auth|oauth|adapter|integration|client)([/.-]|$)/.test(value)) return "gateway";
  if (/(^|[/.-])(api|server|service|worker|handler|controller)([/.-]|$)/.test(value)) return "service";
  if (zone === "delivery") return "pipeline";
  if (zone === "entry" || /(^|[/.-])(app|page|route|ui|view|component)([/.-]|$)/.test(value)) return "interface";
  if (zone === "transport") return "service";
  if (zone === "domain") return "model";
  if (zone === "integration") return "gateway";
  if (zone === "core") return "component";
  if (zone === "data") return "database";
  return "package";
}

function SemanticNode({
  x,
  y,
  width,
  path,
  kind,
  colour,
  selected,
  weight,
}: {
  x: number;
  y: number;
  width: number;
  path: string;
  kind: NodeKind;
  colour: string;
  selected: boolean;
  weight: number;
}) {
  const fill = selected ? colour : "#1e293b";
  const stroke = selected ? "#fff" : colour;
  const ink = selected ? "#0f172a" : "#f8fafc";
  const strokeWidth = selected ? 3 : 1.5;
  const iconKinds: NodeKind[] = [
    "service",
    "component",
    "model",
    "gateway",
    "queue",
    "cache",
    "event",
    "test",
    "cloud",
    "config",
    "terminal",
    "document",
    "function",
    "package",
  ];
  const textX = x + (iconKinds.includes(kind) ? 34 : 16);
  const meter = Math.max(8, (width - (textX - x) - 12) * weight);
  const shape = (() => {
    if (kind === "service") {
      return (
        <path
          d={`M${x + 9} ${y}H${x + width - 9}L${x + width} ${y + 9}V${y + 29}L${x + width - 9} ${y + 38}H${x + 9}L${x} ${y + 29}V${y + 9}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    }
    if (kind === "model") {
      return (
        <path
          d={`M${x + 12} ${y}H${x + width - 12}L${x + width} ${y + 12}V${y + 26}L${x + width - 12} ${y + 38}H${x + 12}L${x} ${y + 26}V${y + 12}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    }
    if (kind === "database") {
      return (
        <>
          <path
            d={`M${x} ${y + 8}C${x} ${y - 3} ${x + width} ${y - 3} ${x + width} ${y + 8}V${y + 30}C${x + width} ${y + 41} ${x} ${y + 41} ${x} ${y + 30}Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
          <path
            d={`M${x} ${y + 8}C${x} ${y + 19} ${x + width} ${y + 19} ${x + width} ${y + 8}`}
            fill="none"
            stroke={stroke}
            strokeOpacity="0.72"
          />
        </>
      );
    }
    if (kind === "gateway") {
      return (
        <path
          d={`M${x + 17} ${y}H${x + width - 10}L${x + width} ${y + 19}L${x + width - 10} ${y + 38}H${x + 17}L${x} ${y + 19}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    }
    if (kind === "test") {
      return (
        <path
          d={`M${x + 18} ${y}H${x + width - 8}L${x + width} ${y + 8}V${y + 30}L${x + width - 8} ${y + 38}H${x + 18}L${x} ${y + 19}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    }
    if (kind === "pipeline") {
      return (
        <path
          d={`M${x} ${y}H${x + width - 18}L${x + width} ${y + 19}L${x + width - 18} ${y + 38}H${x}L${x + 14} ${y + 19}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    }
    if (kind === "cache") {
      return (
        <path
          d={`M${x + 12} ${y}H${x + width}L${x + width - 12} ${y + 38}H${x}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    }
    if (kind === "event") {
      return (
        <path
          d={`M${x + 18} ${y}H${x + width - 12}L${x + width} ${y + 19}L${x + width - 12} ${y + 38}H${x + 18}L${x} ${y + 19}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    }
    if (kind === "cloud") {
      return (
        <path
          d={`M${x + 12} ${y + 38}C${x - 5} ${y + 38} ${x - 5} ${y + 18} ${x + 12} ${y + 16}C${x + 15} ${y + 2} ${x + 36} ${y - 4} ${x + 46} ${y + 9}C${x + 58} ${y + 2} ${x + 72} ${y + 8} ${x + 74} ${y + 18}H${x + width - 12}C${x + width + 4} ${y + 18} ${x + width + 4} ${y + 38} ${x + width - 12} ${y + 38}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    }
    if (kind === "document") {
      return (
        <path
          d={`M${x} ${y}H${x + width - 14}L${x + width} ${y + 14}V${y + 38}H${x}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    }
    if (kind === "function") {
      return (
        <path
          d={`M${x + 10} ${y}H${x + width - 10}L${x + width} ${y + 8}L${x + width - 7} ${y + 19}L${x + width} ${y + 30}L${x + width - 10} ${y + 38}H${x + 10}L${x} ${y + 30}L${x + 7} ${y + 19}L${x} ${y + 8}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    }
    if (kind === "config" || kind === "package") {
      return (
        <path
          d={`M${x} ${y + 7}L${x + 10} ${y}H${x + width - 16}L${x + width} ${y + 15}V${y + 38}H${x}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    }
    return (
      <rect
        x={x}
        y={y}
        width={width}
        height="38"
        rx={kind === "interface" || kind === "terminal" ? 7 : kind === "queue" ? 19 : 3}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    );
  })();

  return (
    <g data-node-kind={kind}>
      {shape}
      {kind === "interface" && (
        <>
          <path d={`M${x} ${y + 9}H${x + width}`} stroke={stroke} />
          <circle cx={x + 7} cy={y + 5} r="1.5" fill={stroke} />
          <circle cx={x + 12} cy={y + 5} r="1.5" fill={stroke} />
        </>
      )}
      {kind === "service" && (
        <path
          d={`M${x + 8} ${y + 14}h14m-5-5 5 5-5 5m5 5H${x + 8}m5-5-5 5 5 5`}
          fill="none"
          stroke={stroke}
          strokeWidth="1.8"
        />
      )}
      {kind === "component" && (
        <>
          <rect x={x - 3} y={y + 9} width="9" height="7" rx="1" fill={fill} stroke={stroke} />
          <rect x={x - 3} y={y + 22} width="9" height="7" rx="1" fill={fill} stroke={stroke} />
        </>
      )}
      {kind === "model" && (
        <path d={`m${x + 17} ${y + 9} 8 10-8 10-8-10Z`} fill="none" stroke={stroke} strokeWidth="2" />
      )}
      {kind === "gateway" && <circle cx={x + 17} cy={y + 19} r="7" fill="none" stroke={stroke} strokeWidth="2" />}
      {kind === "queue" && (
        <g fill={stroke}>
          <circle cx={x + 10} cy={y + 19} r="3" />
          <circle cx={x + 18} cy={y + 19} r="3" />
          <circle cx={x + 26} cy={y + 19} r="3" />
        </g>
      )}
      {kind === "cache" && (
        <path d={`m${x + 8} ${y + 12} 17-5m-17 12 17-5m-17 12 17-5`} stroke={stroke} strokeWidth="2" />
      )}
      {kind === "event" && <path d={`m${x + 18} ${y + 7}-8 13h7l-4 11 12-16h-7Z`} fill={stroke} />}
      {kind === "test" && <path d={`m${x + 8} ${y + 19} 5 5 10-11`} fill="none" stroke={stroke} strokeWidth="2.5" />}
      {kind === "cloud" && <path d={`M${x + 8} ${y + 25}h18`} stroke={stroke} strokeLinecap="round" strokeWidth="2" />}
      {kind === "config" && (
        <path
          d={`M${x + 8} ${y + 11}h17m-17 8h17m-17 8h17M${x + 13} ${y + 8}v6m7 2v6m-4 2v6`}
          stroke={stroke}
          strokeWidth="1.7"
        />
      )}
      {kind === "terminal" && (
        <>
          <path d={`m${x + 8} ${y + 13} 5 5-5 5`} fill="none" stroke={stroke} strokeWidth="2" />
          <path d={`M${x + 16} ${y + 24}h9`} stroke={stroke} strokeWidth="2" />
        </>
      )}
      {kind === "document" && <path d={`M${x + 9} ${y + 12}h15m-15 6h15m-15 6h10`} stroke={stroke} strokeWidth="1.7" />}
      {kind === "function" && (
        <text x={x + 11} y={y + 27} fill={stroke} fontFamily="serif" fontSize="23" fontStyle="italic">
          ƒ
        </text>
      )}
      {kind === "package" && (
        <path
          d={`m${x + 8} ${y + 13} 8-5 9 5-9 5Zm0 0v10l8 5 9-5V${y + 13}m-9 5v10`}
          fill="none"
          stroke={stroke}
          strokeWidth="1.6"
        />
      )}
      <text x={textX} y={y + 22} fill={ink} fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="800">
        {shortPath(path)}
      </text>
      <rect x={textX} y={y + 30} width={meter} height="3" rx="1.5" fill={selected ? "#0f172a" : colour} />
    </g>
  );
}

export const diagramModes: ReadonlyArray<{ id: DiagramMode; label: string }> = [
  { id: "layers", label: "Layers" },
  { id: "runtime", label: "Runtime" },
  { id: "delivery", label: "Release" },
];

const layerOrder: readonly SystemZoneId[] = [
  "entry",
  "transport",
  "core",
  "domain",
  "integration",
  "data",
  "quality",
  "delivery",
];
const layerStyles: Record<SystemZoneId, LayerStyle> = {
  entry: { colour: "#38bdf8", number: "01" },
  transport: { colour: "#818cf8", number: "02" },
  core: { colour: "#e879f9", number: "03" },
  domain: { colour: "#c084fc", number: "04" },
  integration: { colour: "#2dd4bf", number: "05" },
  data: { colour: "#fbbf24", number: "06" },
  quality: { colour: "#34d399", number: "07" },
  delivery: { colour: "#fb7185", number: "08" },
};

const flowLayers: Record<Exclude<DiagramMode, "layers">, readonly SystemZoneId[]> = {
  runtime: ["entry", "transport", "core", "domain", "integration", "data"],
  delivery: ["data", "quality", "delivery"],
};

function shortPath(path: string) {
  return path.length <= 26 ? path : `…${path.slice(-25)}`;
}

function layerOpacity(id: SystemZoneId, mode: DiagramMode) {
  if (mode === "layers") return 1;
  if (mode === "runtime") return !["quality", "delivery"].includes(id) ? 1 : 0.32;
  return id === "data" || id === "quality" || id === "delivery" ? 1 : 0.32;
}

export function ArchitectureDiagram({
  map,
  mode,
  selectedPath,
  onSelect,
}: {
  map: SystemMap;
  mode: DiagramMode;
  selectedPath?: string;
  onSelect: (path: string) => void;
}) {
  const id = useId();
  const arrowId = `${id}-arrow`;
  const gridId = `${id}-grid`;
  const layers = layerOrder
    .map((layerId) => map.zones.find(({ id }) => id === layerId))
    .filter((zone) => zone !== undefined);
  const layerY = new Map(layers.map((zone, index) => [zone.id, 18 + index * 142]));
  const activeLayerIds =
    mode === "layers" ? [] : flowLayers[mode].filter((layerId) => layers.some(({ id }) => id === layerId));
  const activeFlows: Array<readonly [SystemZoneId, SystemZoneId]> = [];
  for (let index = 1; index < activeLayerIds.length; index += 1) {
    const from = activeLayerIds[index - 1];
    const to = activeLayerIds[index];
    if (from && to) activeFlows.push([from, to]);
  }
  const diagramHeight = Math.max(180, layers.length * 142 + 18);

  return (
    <div className="overflow-x-auto rounded-2xl border-2 bg-slate-950 p-2 shadow-[5px_5px_0_0_#0f172a] md:p-4">
      <svg
        viewBox={`0 0 1200 ${diagramHeight}`}
        role="img"
        aria-label={`${diagramModes.find(({ id }) => id === mode)?.label} architecture diagram`}
        className="min-w-[780px]"
      >
        <defs>
          <marker
            id={arrowId}
            markerHeight="9"
            markerUnits="userSpaceOnUse"
            markerWidth="9"
            orient="auto"
            refX="8"
            refY="4.5"
          >
            <path d="M0 0 9 4.5 0 9Z" fill="#e2e8f0" />
          </marker>
          <pattern id={gridId} width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M28 0H0V28" fill="none" stroke="#334155" strokeOpacity="0.32" />
          </pattern>
        </defs>

        <rect width="1200" height={diagramHeight} rx="24" fill="#080d18" />
        <rect width="1200" height={diagramHeight} rx="24" fill={`url(#${gridId})`} />

        {activeFlows.map(([from, to]) => {
          const fromY = layerY.get(from);
          const toY = layerY.get(to);
          if (fromY === undefined || toY === undefined) return null;
          return (
            <g key={`${from}-${to}`}>
              <line x1="600" y1={fromY + 126} x2="600" y2={toY - 4} stroke="#020617" strokeWidth="10" />
              <line
                x1="600"
                y1={fromY + 126}
                x2="600"
                y2={toY - 4}
                markerEnd={`url(#${arrowId})`}
                stroke={layerStyles[to].colour}
                strokeWidth="3"
              />
            </g>
          );
        })}

        {layers.map((zone, layerIndex) => {
          const y = layerY.get(zone.id) ?? 18;
          const style = layerStyles[zone.id];
          const columns = 4;
          const gap = 10;
          const x = 84;
          const width = 1032;
          const height = 126;
          const itemWidth = (width - 188 - gap * (columns - 1)) / columns;
          const maxFiles = Math.max(...zone.items.map(({ files }) => files), 1);
          return (
            <g key={zone.id} opacity={layerOpacity(zone.id, mode)}>
              <rect
                x={x}
                y={y}
                width={width}
                height={height}
                rx="18"
                fill="#111827"
                stroke={style.colour}
                strokeWidth="3"
              />
              <rect x={x} y={y} width="132" height={height} rx="16" fill={style.colour} fillOpacity="0.14" />
              <path d={`M ${x + 132} ${y} V ${y + height}`} stroke={style.colour} strokeOpacity="0.6" />
              <text
                x={x + 20}
                y={y + 34}
                fill={style.colour}
                fontFamily="ui-monospace, monospace"
                fontSize="13"
                fontWeight="900"
              >
                {style.number}
              </text>
              <text
                x={x + 20}
                y={y + 64}
                fill="#f8fafc"
                fontFamily="ui-sans-serif, system-ui"
                fontSize="17"
                fontWeight="850"
              >
                {zone.label}
              </text>
              <text
                x={x + 20}
                y={y + 91}
                fill="#94a3b8"
                fontFamily="ui-monospace, monospace"
                fontSize="11"
                fontWeight="800"
              >
                {zone.items.length} MODULES
              </text>

              {zone.items.map((item, index) => {
                const column = index % columns;
                const row = Math.floor(index / columns);
                const itemX = x + 150 + column * (itemWidth + gap);
                const itemY = y + 17 + row * 48;
                const selected = item.path === selectedPath;
                const weight = item.files / maxFiles;
                return (
                  <a
                    key={item.path}
                    href={`#architecture-${zone.id}-${layerIndex}-${index}`}
                    aria-label={`Inspect ${item.path}`}
                    onClick={(event) => {
                      event.preventDefault();
                      onSelect(item.path);
                    }}
                    className="cursor-pointer outline-none"
                  >
                    <title>{item.path}</title>
                    <SemanticNode
                      x={itemX}
                      y={itemY}
                      width={itemWidth}
                      path={item.path}
                      kind={nodeKind(item.path, zone.id)}
                      colour={style.colour}
                      selected={selected}
                      weight={weight}
                    />
                  </a>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
