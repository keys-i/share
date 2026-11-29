import { type Ref, useId } from "react";
import { CardArt } from "./card-art";

export type TradeCardData = {
  title: string;
  subtitle: string;
  number: string;
  type: string;
  hp: number;
  rarity: string;
  accent: string;
  glow: string;
  flavour?: string;
  stats: Array<{ label: string; value: string }>;
  moves: Array<{ name: string; power: string; detail?: string }>;
};

export function TradeCard({ data, svgRef }: { data: TradeCardData; svgRef?: Ref<SVGSVGElement> }) {
  const rawId = useId();
  const id = `card-${rawId.replaceAll(":", "")}`;
  const frameId = `${id}-frame`;
  const artId = `${id}-art`;
  const shineId = `${id}-shine`;
  const paperId = `${id}-paper`;
  const clipId = `${id}-clip`;
  const hp = Math.max(1, Math.min(999, Math.round(data.hp)));

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 440 620"
      role="img"
      aria-label={`${data.title} ${data.type} collectible card`}
      className="h-auto w-full rounded-[1.75rem] shadow-[8px_8px_0_0_currentColor]"
    >
      <defs>
        <linearGradient id={frameId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff7d6" />
          <stop offset="0.18" stopColor={data.accent} />
          <stop offset="0.42" stopColor="#f8fafc" />
          <stop offset="0.68" stopColor={data.accent} />
          <stop offset="1" stopColor="#fff1a8" />
        </linearGradient>
        <radialGradient id={artId} cx="50%" cy="38%" r="76%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.36" stopColor={data.glow} />
          <stop offset="1" stopColor={data.accent} />
        </radialGradient>
        <linearGradient id={shineId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.44" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.52" stopColor="#fff" stopOpacity="0.42" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <pattern id={paperId} width="13" height="13" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#172033" fillOpacity="0.08" />
          <path d="M9 11h2" stroke="#172033" strokeOpacity="0.06" />
        </pattern>
        <clipPath id={clipId}>
          <rect x="25" y="86" width="390" height="324" rx="22" />
        </clipPath>
        <filter id={`${id}-creature-shadow`} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="10" floodColor="#07111f" floodOpacity="0.38" stdDeviation="7" />
        </filter>
        <filter id={`${id}-small-shadow`} x="-30%" y="-40%" width="160%" height="190%">
          <feDropShadow dx="0" dy="4" floodColor="#07111f" floodOpacity="0.3" stdDeviation="3" />
        </filter>
      </defs>

      <rect width="440" height="620" rx="34" fill="#101827" />
      <rect x="6" y="6" width="428" height="608" rx="30" fill={`url(#${frameId})`} />
      <rect x="12" y="12" width="416" height="596" rx="26" fill="#f8f1df" stroke="#172033" strokeWidth="3" />
      <rect x="12" y="12" width="416" height="596" rx="26" fill={`url(#${paperId})`} />

      <path d="M29 61C91 26 160 23 224 38c61 14 119 9 187-17v62H29Z" fill={data.glow} opacity="0.84" />
      <text
        x="27"
        y="34"
        fill="#172033"
        fontFamily="ui-monospace, monospace"
        fontSize="9"
        fontWeight="900"
        letterSpacing="1.5"
      >
        {data.rarity.toUpperCase()} CREATURE
      </text>
      <text x="27" y="67" fill="#101827" fontFamily="ui-sans-serif, system-ui" fontSize="27" fontWeight="950">
        {data.title.slice(0, 22)}
      </text>
      <g transform="translate(337 25)">
        <circle cx="48" cy="24" r="24" fill={data.accent} stroke="#172033" strokeWidth="3" />
        <circle cx="48" cy="24" r="17" fill="#fff" fillOpacity="0.3" />
        <text
          x="48"
          y="19"
          fill="#172033"
          fontFamily="ui-monospace, monospace"
          fontSize="8"
          fontWeight="900"
          textAnchor="middle"
        >
          POWER
        </text>
        <text
          x="48"
          y="35"
          fill="#172033"
          fontFamily="ui-sans-serif, system-ui"
          fontSize="16"
          fontWeight="950"
          textAnchor="middle"
        >
          {hp}
        </text>
      </g>

      <g clipPath={`url(#${clipId})`}>
        <rect x="25" y="86" width="390" height="324" fill={`url(#${artId})`} />
        <circle cx="78" cy="141" r="57" fill="#fff" fillOpacity="0.35" />
        <circle cx="365" cy="123" r="31" fill="#fff" fillOpacity="0.2" />
        <path d="M-10 342C72 286 132 300 203 345c72 45 145 29 250-45v132H-10Z" fill="#fff8e7" fillOpacity="0.72" />
        <path d="M-8 369c89-48 166-37 226 1 71 45 142 25 233-40v105H-8Z" fill={data.accent} fillOpacity="0.25" />
        <g opacity="0.42" fill="#fff">
          <circle cx="55" cy="242" r="4" />
          <circle cx="81" cy="201" r="7" />
          <circle cx="370" cy="226" r="5" />
          <circle cx="337" cy="181" r="3" />
          <path d="m53 116 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z" />
          <path d="m384 285 4 8 9 1-7 7 2 9-8-4-8 4 2-9-7-7 9-1Z" />
        </g>
        <CardArt accent={data.accent} glow={data.glow} type={data.type} id={id} />
        <rect x="-30" y="50" width="500" height="410" fill={`url(#${shineId})`} opacity="0.65" />
      </g>
      <rect x="25" y="86" width="390" height="324" rx="22" fill="none" stroke="#172033" strokeWidth="4" />
      <rect
        x="31"
        y="92"
        width="378"
        height="312"
        rx="17"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.72"
        strokeWidth="2"
      />

      <g transform="translate(39 382)" filter={`url(#${id}-small-shadow)`}>
        <path d="M0 0h362l-12 50H12Z" fill="#172033" stroke="#fff8e7" strokeWidth="3" />
        {data.stats.slice(0, 3).map((stat, index) => {
          const x = 61 + index * 120;
          return (
            <g key={stat.label}>
              {index > 0 && <path d={`M${x - 60} 10v29`} stroke="#fff" strokeOpacity="0.28" />}
              <text
                x={x}
                y="19"
                fill={data.accent}
                fontFamily="ui-monospace, monospace"
                fontSize="8"
                fontWeight="900"
                textAnchor="middle"
              >
                {stat.label.toUpperCase()}
              </text>
              <text
                x={x}
                y="38"
                fill="#fff"
                fontFamily="ui-sans-serif, system-ui"
                fontSize="15"
                fontWeight="950"
                textAnchor="middle"
              >
                {stat.value.slice(0, 11)}
              </text>
            </g>
          );
        })}
      </g>

      {data.moves.slice(0, 2).map((move, index) => {
        const y = 449 + index * 58;
        return (
          <g key={move.name} transform={`translate(28 ${y})`}>
            <circle cx="22" cy="22" r="19" fill={index ? data.glow : data.accent} stroke="#172033" strokeWidth="3" />
            <path
              d="m14 22 7-8 9 8-9 9Z"
              fill={index ? data.accent : "#fff8e7"}
              stroke="#172033"
              strokeLinejoin="round"
              strokeWidth="2"
            />
            <path d="M51 2h350v40H51" fill={index ? "#fffaf0" : data.glow} stroke="#172033" strokeWidth="3" />
            <text x="66" y="27" fill="#172033" fontFamily="ui-sans-serif, system-ui" fontSize="15" fontWeight="950">
              {move.name.slice(0, 28)}
            </text>
            <text
              x="384"
              y="27"
              fill="#172033"
              fontFamily="ui-monospace, monospace"
              fontSize="16"
              fontWeight="950"
              textAnchor="end"
            >
              {move.power}
            </text>
          </g>
        );
      })}

      <path d="M28 570H412" stroke="#172033" strokeOpacity="0.24" />
      <text
        x="28"
        y="590"
        fill="#172033"
        fillOpacity="0.72"
        fontFamily="ui-monospace, monospace"
        fontSize="9"
        fontWeight="800"
      >
        {data.subtitle.slice(0, 52)}
      </text>
      <text
        x="411"
        y="590"
        fill="#172033"
        fontFamily="ui-monospace, monospace"
        fontSize="9"
        fontWeight="950"
        textAnchor="end"
      >
        {data.number}
      </text>
    </svg>
  );
}
