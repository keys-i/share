import { useId } from "react";
import type { SystemMap, SystemZoneId } from "@/lib/arch";

type DiagramMode = "layers" | "runtime" | "delivery";
type LayerStyle = { colour: string; number: string };
type NodeKind = "interface" | "service" | "component" | "database" | "gateway" | "test" | "pipeline" | "package";

function nodeKind(path: string, zone: SystemZoneId): NodeKind {
  const value = path.toLowerCase();
  if (zone === "quality" || /(^|[/.-])(test|tests|spec|e2e|fixture)/.test(value)) return "test";
  if (zone === "delivery" || /(^|[/.-])(workflow|deploy|release|ci)([/.-]|$)/.test(value)) return "pipeline";
  if (/(^|[/.-])(db|database|schema|migration|storage|model)([/.-]|$)/.test(value)) return "database";
  if (/(^|[/.-])(auth|oauth|adapter|integration|client)([/.-]|$)/.test(value)) return "gateway";
  if (/(^|[/.-])(api|server|service|worker|handler)([/.-]|$)/.test(value)) return "service";
  if (zone === "entry" || /(^|[/.-])(app|page|route|ui|view|component)([/.-]|$)/.test(value)) return "interface";
  if (zone === "core" || /(^|[/.-])(core|domain|feature|lib)([/.-]|$)/.test(value)) return "component";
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
  const meter = Math.max(8, (width - 48) * weight);
  const shape = (() => {
    if (kind === "service") {
      return (
        <path
          d={`M${x + 9} ${y}H${x + width - 9}L${x + width} ${y + 9}V${y + 29}L${x + width - 9} ${y + 38}H${x + 9}L${x} ${y + 29}V${y + 9}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? 3 : 1.5}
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
            strokeWidth={selected ? 3 : 1.5}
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
          strokeWidth={selected ? 3 : 1.5}
        />
      );
    }
    if (kind === "test") {
      return (
        <path
          d={`M${x + 18} ${y}H${x + width - 8}L${x + width} ${y + 8}V${y + 30}L${x + width - 8} ${y + 38}H${x + 18}L${x} ${y + 19}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? 3 : 1.5}
        />
      );
    }
    if (kind === "pipeline") {
      return (
        <path
          d={`M${x} ${y}H${x + width - 18}L${x + width} ${y + 19}L${x + width - 18} ${y + 38}H${x}L${x + 14} ${y + 19}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? 3 : 1.5}
        />
      );
    }
    if (kind === "package") {
      return (
        <path
          d={`M${x} ${y + 7}L${x + 10} ${y}H${x + width - 16}L${x + width} ${y + 15}V${y + 38}H${x}Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? 3 : 1.5}
        />
      );
    }
    return (
      <rect
        x={x}
        y={y}
        width={width}
        height="38"
        rx={kind === "interface" ? 7 : 3}
        fill={fill}
        stroke={stroke}
        strokeWidth={selected ? 3 : 1.5}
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
      {kind === "component" && (
        <>
          <rect x={x - 3} y={y + 9} width="9" height="7" rx="1" fill={fill} stroke={stroke} />
          <rect x={x - 3} y={y + 22} width="9" height="7" rx="1" fill={fill} stroke={stroke} />
        </>
      )}
      <text x={x + 16} y={y + 22} fill={ink} fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="800">
        {shortPath(path)}
      </text>
      <rect x={x + 16} y={y + 30} width={meter} height="3" rx="1.5" fill={selected ? "#0f172a" : colour} />
    </g>
  );
}

export const diagramModes: ReadonlyArray<{ id: DiagramMode; label: string }> = [
  { id: "layers", label: "Layers" },
  { id: "runtime", label: "Runtime" },
  { id: "delivery", label: "Release" },
];

const layerOrder: readonly SystemZoneId[] = ["entry", "core", "data", "quality", "delivery"];
const layerStyles: Record<SystemZoneId, LayerStyle> = {
  entry: { colour: "#38bdf8", number: "01" },
  core: { colour: "#e879f9", number: "02" },
  data: { colour: "#fbbf24", number: "03" },
  quality: { colour: "#34d399", number: "04" },
  delivery: { colour: "#fb7185", number: "05" },
};

const flows: Record<Exclude<DiagramMode, "layers">, ReadonlyArray<readonly [SystemZoneId, SystemZoneId]>> = {
  runtime: [
    ["entry", "core"],
    ["core", "data"],
  ],
  delivery: [
    ["data", "quality"],
    ["quality", "delivery"],
  ],
};

function shortPath(path: string) {
  return path.length <= 30 ? path : `…${path.slice(-29)}`;
}

function layerOpacity(id: SystemZoneId, mode: DiagramMode) {
  if (mode === "layers") return 1;
  if (mode === "runtime") return id === "entry" || id === "core" || id === "data" ? 1 : 0.32;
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
  const activeFlows = mode === "layers" ? [] : flows[mode];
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
