import { useId } from "react";
import type { SystemMap, SystemZoneId } from "@/lib/arch";

type DiagramMode = "system" | "runtime" | "delivery";
type Point = { x: number; y: number; width: number; height: number; colour: string };
type Edge = readonly [SystemZoneId, SystemZoneId, number];

export const diagramModes: ReadonlyArray<{ id: DiagramMode; label: string }> = [
  { id: "system", label: "Modules" },
  { id: "runtime", label: "Runtime flow" },
  { id: "delivery", label: "Release flow" },
];

const positions: Record<SystemZoneId, Point> = {
  delivery: { x: 320, y: 24, width: 560, height: 142, colour: "#fb7185" },
  entry: { x: 28, y: 218, width: 282, height: 326, colour: "#38bdf8" },
  core: { x: 360, y: 194, width: 480, height: 374, colour: "#e879f9" },
  data: { x: 890, y: 218, width: 282, height: 326, colour: "#fbbf24" },
  quality: { x: 320, y: 618, width: 560, height: 118, colour: "#34d399" },
};

const edges: Record<DiagramMode, ReadonlyArray<Edge>> = {
  system: [
    ["entry", "core", -28],
    ["entry", "core", 34],
    ["core", "data", -28],
    ["data", "core", 44],
    ["core", "quality", 24],
    ["quality", "delivery", -42],
    ["delivery", "entry", -48],
    ["delivery", "core", 0],
    ["delivery", "data", 48],
  ],
  runtime: [
    ["entry", "core", -40],
    ["entry", "core", 40],
    ["core", "data", -40],
    ["data", "core", 52],
    ["core", "quality", 16],
  ],
  delivery: [
    ["core", "quality", -18],
    ["data", "quality", 34],
    ["quality", "delivery", -54],
    ["delivery", "entry", -42],
    ["delivery", "core", 0],
    ["delivery", "data", 42],
  ],
};

function centre(id: SystemZoneId) {
  const zone = positions[id];
  return { x: zone.x + zone.width / 2, y: zone.y + zone.height / 2 };
}

function anchor(from: SystemZoneId, to: SystemZoneId) {
  const source = positions[from];
  const start = centre(from);
  const end = centre(to);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (Math.abs(dx) > Math.abs(dy)) {
    return { x: dx > 0 ? source.x + source.width : source.x, y: start.y };
  }
  return { x: start.x, y: dy > 0 ? source.y + source.height : source.y };
}

function curve(from: SystemZoneId, to: SystemZoneId, bend: number) {
  const start = anchor(from, to);
  const end = anchor(to, from);
  const midX = (start.x + end.x) / 2;
  const midY = (start.y + end.y) / 2;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.max(Math.hypot(dx, dy), 1);
  const controlX = midX - (dy / length) * bend;
  const controlY = midY + (dx / length) * bend;
  return `M ${start.x} ${start.y} Q ${controlX} ${controlY} ${end.x} ${end.y}`;
}

function shortPath(path: string) {
  return path.length <= 24 ? path : `…${path.slice(-23)}`;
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
  const glowId = `${id}-glow`;
  const visibleZones = new Set(map.zones.map(({ id }) => id));

  return (
    <div className="overflow-x-auto rounded-2xl border-2 bg-slate-950 p-2 shadow-[5px_5px_0_0_#0f172a] md:p-4">
      <svg
        viewBox="0 0 1200 760"
        role="img"
        aria-label={`${diagramModes.find(({ id }) => id === mode)?.label} architecture diagram`}
        className="min-w-[780px]"
      >
        <defs>
          <marker
            id={arrowId}
            markerHeight="10"
            markerUnits="userSpaceOnUse"
            markerWidth="10"
            orient="auto-start-reverse"
            refX="9"
            refY="5"
          >
            <path d="M0 0 10 5 0 10Z" fill="#cbd5e1" />
          </marker>
          <pattern id={gridId} width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M30 0H0V30" fill="none" stroke="#334155" strokeOpacity="0.42" />
          </pattern>
          <filter id={glowId} x="-30%" width="160%" y="-30%" height="160%">
            <feDropShadow dx="0" dy="0" floodColor="#94a3b8" floodOpacity="0.35" stdDeviation="5" />
          </filter>
        </defs>

        <rect width="1200" height="760" rx="24" fill="#080d18" />
        <rect width="1200" height="760" rx="24" fill={`url(#${gridId})`} />

        <g fill="none" markerEnd={`url(#${arrowId})`} strokeLinecap="round">
          {edges[mode]
            .filter(([from, to]) => visibleZones.has(from) && visibleZones.has(to))
            .map(([from, to, bend], index) => (
              <g key={`${from}-${to}-${bend}`}>
                <path d={curve(from, to, bend)} stroke="#020617" strokeWidth="10" />
                <path
                  d={curve(from, to, bend)}
                  stroke={positions[to].colour}
                  strokeDasharray={index % 2 ? "5 10" : "12 8"}
                  strokeOpacity="0.86"
                  strokeWidth="3"
                />
              </g>
            ))}
        </g>

        {map.zones.map((zone) => {
          const box = positions[zone.id];
          const wide = zone.id === "delivery" || zone.id === "quality";
          const columns = wide ? 4 : zone.id === "core" ? 2 : 2;
          const gap = 10;
          const itemWidth = (box.width - 32 - gap * (columns - 1)) / columns;
          const itemHeight = wide ? 34 : zone.id === "core" ? 56 : 48;
          const maxFiles = Math.max(...zone.items.map(({ files }) => files), 1);
          return (
            <g key={zone.id} filter={`url(#${glowId})`}>
              <rect
                x={box.x}
                y={box.y}
                width={box.width}
                height={box.height}
                rx="22"
                fill="#111827"
                stroke={box.colour}
                strokeWidth="3"
              />
              <path
                d={`M ${box.x + 22} ${box.y + 50} H ${box.x + box.width - 22}`}
                stroke={box.colour}
                strokeOpacity="0.45"
              />
              <rect x={box.x} y={box.y} width="8" height={box.height} rx="4" fill={box.colour} />
              <circle cx={box.x + 28} cy={box.y + 27} r="7" fill={box.colour} />
              <text
                x={box.x + 45}
                y={box.y + 33}
                fill="#f8fafc"
                fontFamily="ui-sans-serif, system-ui"
                fontSize="17"
                fontWeight="850"
              >
                {zone.label}
              </text>
              <rect
                x={box.x + box.width - 54}
                y={box.y + 15}
                width="34"
                height="24"
                rx="12"
                fill={box.colour}
                fillOpacity="0.18"
                stroke={box.colour}
              />
              <text
                x={box.x + box.width - 37}
                y={box.y + 31}
                fill={box.colour}
                fontFamily="ui-monospace, monospace"
                fontSize="11"
                fontWeight="900"
                textAnchor="middle"
              >
                {zone.items.length}
              </text>

              {zone.items.map((item, index) => {
                const column = index % columns;
                const row = Math.floor(index / columns);
                const x = box.x + 16 + column * (itemWidth + gap);
                const y = box.y + 62 + row * (itemHeight + 9);
                const selected = item.path === selectedPath;
                const meterWidth = Math.max(8, ((itemWidth - 28) * item.files) / maxFiles);
                return (
                  <a
                    key={item.path}
                    href={`#architecture-${zone.id}-${index}`}
                    aria-label={`Inspect ${item.path}`}
                    onClick={(event) => {
                      event.preventDefault();
                      onSelect(item.path);
                    }}
                    className="cursor-pointer outline-none"
                  >
                    <title>{item.path}</title>
                    <rect
                      x={x}
                      y={y}
                      width={itemWidth}
                      height={itemHeight}
                      rx="10"
                      fill={selected ? box.colour : "#1e293b"}
                      stroke={selected ? "#fff" : "#475569"}
                      strokeWidth={selected ? 3 : 1.5}
                    />
                    <rect
                      x={x + 12}
                      y={y + itemHeight - 9}
                      width={meterWidth}
                      height="3"
                      rx="1.5"
                      fill={selected ? "#0f172a" : box.colour}
                      opacity="0.9"
                    />
                    <text
                      x={x + 12}
                      y={y + (wide ? 21 : 23)}
                      fill={selected ? "#0f172a" : "#f8fafc"}
                      fontFamily="ui-monospace, monospace"
                      fontSize={wide ? "9.5" : "10"}
                      fontWeight="800"
                    >
                      {shortPath(item.path)}
                    </text>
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
