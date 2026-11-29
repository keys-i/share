import { useId } from "react";
import type { SystemMap, SystemZoneId } from "@/lib/arch";

type DiagramMode = "system" | "runtime" | "delivery";
type Point = { x: number; y: number; width: number; height: number; colour: string };

export const diagramModes: ReadonlyArray<{ id: DiagramMode; label: string }> = [
  { id: "system", label: "System modules" },
  { id: "runtime", label: "Likely runtime" },
  { id: "delivery", label: "Delivery loop" },
];

const positions: Record<SystemZoneId, Point> = {
  delivery: { x: 280, y: 20, width: 640, height: 150, colour: "#fb7185" },
  entry: { x: 20, y: 220, width: 270, height: 320, colour: "#38bdf8" },
  core: { x: 350, y: 205, width: 500, height: 350, colour: "#e879f9" },
  data: { x: 910, y: 220, width: 270, height: 320, colour: "#fbbf24" },
  quality: { x: 280, y: 590, width: 640, height: 140, colour: "#34d399" },
};

const edges: Record<DiagramMode, ReadonlyArray<[SystemZoneId, SystemZoneId, number]>> = {
  system: [
    ["delivery", "entry", -45],
    ["delivery", "core", 0],
    ["delivery", "data", 45],
    ["entry", "core", -35],
    ["entry", "core", 45],
    ["core", "data", -35],
    ["core", "data", 45],
    ["core", "quality", -30],
    ["data", "core", 80],
    ["quality", "delivery", -80],
  ],
  runtime: [
    ["delivery", "entry", -30],
    ["entry", "core", -55],
    ["entry", "core", 55],
    ["core", "data", -55],
    ["core", "data", 55],
    ["data", "core", 90],
    ["core", "quality", 15],
  ],
  delivery: [
    ["core", "quality", -20],
    ["data", "quality", 40],
    ["quality", "delivery", -90],
    ["delivery", "entry", -45],
    ["delivery", "core", 0],
    ["delivery", "data", 45],
  ],
};

function centre(id: SystemZoneId) {
  const zone = positions[id];
  return { x: zone.x + zone.width / 2, y: zone.y + zone.height / 2 };
}

function curve(from: SystemZoneId, to: SystemZoneId, bend: number) {
  const start = centre(from);
  const end = centre(to);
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
  return path.length <= 23 ? path : `…${path.slice(-22)}`;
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
  const shadowId = `${id}-shadow`;
  const visibleZones = new Set(map.zones.map(({ id }) => id));
  return (
    <div className="overflow-x-auto rounded-[1.75rem] border-2 bg-slate-950 p-2 shadow-[5px_5px_0_0_#0f172a] md:p-4">
      <svg
        viewBox="0 0 1200 750"
        role="img"
        aria-label={`${diagramModes.find(({ id }) => id === mode)?.label} architecture diagram`}
        className="min-w-[760px]"
      >
        <defs>
          <marker id={arrowId} markerHeight="8" markerWidth="8" orient="auto-start-reverse" refX="7" refY="4">
            <path d="M0 0 8 4 0 8Z" fill="#94a3b8" />
          </marker>
          <filter id={shadowId} x="-10%" width="120%" y="-10%" height="125%">
            <feDropShadow dx="0" dy="5" floodColor="#020617" floodOpacity="0.55" stdDeviation="4" />
          </filter>
        </defs>
        <g fill="none" markerEnd={`url(#${arrowId})`} stroke="#94a3b8" strokeDasharray="8 8" strokeWidth="3">
          {edges[mode]
            .filter(([from, to]) => visibleZones.has(from) && visibleZones.has(to))
            .map(([from, to, bend]) => (
              <path key={`${from}-${to}-${bend}`} d={curve(from, to, bend)} />
            ))}
        </g>
        {map.zones.map((zone) => {
          const box = positions[zone.id];
          const wide = zone.id === "delivery" || zone.id === "quality";
          const columns = wide ? 4 : zone.id === "core" ? 3 : 2;
          const gap = 10;
          const itemWidth = (box.width - 30 - gap * (columns - 1)) / columns;
          const itemHeight = zone.id === "quality" ? 38 : 50;
          return (
            <g key={zone.id} filter={`url(#${shadowId})`}>
              <rect
                x={box.x}
                y={box.y}
                width={box.width}
                height={box.height}
                rx="25"
                fill="#111827"
                stroke={box.colour}
                strokeWidth="4"
              />
              <rect x={box.x} y={box.y} width={box.width} height="48" rx="22" fill={box.colour} />
              <rect x={box.x} y={box.y + 25} width={box.width} height="23" fill={box.colour} />
              <text
                x={box.x + 18}
                y={box.y + 31}
                fill="#0f172a"
                fontFamily="ui-sans-serif, system-ui"
                fontSize="17"
                fontWeight="900"
              >
                {zone.label}
              </text>
              {zone.items.map((item, index) => {
                const column = index % columns;
                const row = Math.floor(index / columns);
                const x = box.x + 15 + column * (itemWidth + gap);
                const y = box.y + 62 + row * (itemHeight + 10);
                const selected = item.path === selectedPath;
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
                      rx="12"
                      fill={selected ? "#fef08a" : "#f8fafc"}
                      stroke={selected ? "#facc15" : "#475569"}
                      strokeWidth={selected ? 4 : 2}
                    />
                    <circle cx={x + 15} cy={y + itemHeight / 2} r="5" fill={box.colour} />
                    <text
                      x={x + 27}
                      y={y + itemHeight / 2 + 4}
                      fill="#0f172a"
                      fontFamily="ui-monospace, monospace"
                      fontSize="10.5"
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
