import { type Ref, useId } from "react";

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

function Mascot({ accent, glow, type }: { accent: string; glow: string; type: string }) {
  const guardian = type === "guardian";
  const craft = type === "craft";
  const momentum = type === "momentum";

  return (
    <g transform="translate(98 128) scale(1.1)">
      <path
        d="M47 164c-27-19-41-48-35-79 6-32 26-57 55-66 17-32 42-29 58-5 31-1 59 16 72 44 13 29 8 63-13 87-24 27-53 38-86 32-18 7-35 3-51-13Z"
        fill={glow}
        stroke="#111827"
        strokeWidth="7"
      />
      {guardian ? (
        <path
          d="M62 64c7-31 26-49 52-51 28 2 48 20 56 51l-18 18-38-20-37 20Z"
          fill={accent}
          stroke="#111827"
          strokeLinejoin="round"
          strokeWidth="7"
        />
      ) : craft ? (
        <g>
          <path
            d="M93 7h33v13l-7 10 29 43H71l29-43-7-10Z"
            fill={accent}
            stroke="#111827"
            strokeLinejoin="round"
            strokeWidth="7"
          />
          <circle cx="73" cy="18" r="8" fill={accent} stroke="#111827" strokeWidth="5" />
          <circle cx="151" cy="5" r="6" fill={glow} stroke="#111827" strokeWidth="4" />
        </g>
      ) : momentum ? (
        <path
          d="m71 66 38-58-2 39 48-25-32 54-29-17Z"
          fill={accent}
          stroke="#111827"
          strokeLinejoin="round"
          strokeWidth="7"
        />
      ) : (
        <path d="m71 54 26-35 20 39 33-31 5 48" fill={accent} stroke="#111827" strokeLinejoin="round" strokeWidth="7" />
      )}
      <circle cx="74" cy="101" r="10" fill="#111827" />
      <circle cx="145" cy="101" r="10" fill="#111827" />
      <circle cx="70" cy="97" r="3" fill="white" />
      <circle cx="141" cy="97" r="3" fill="white" />
      <path d="M83 132c17 17 36 17 52 0" fill="none" stroke="#111827" strokeLinecap="round" strokeWidth="8" />
      <path d="m41 128-28 13m169-13 27 13" stroke="#111827" strokeLinecap="round" strokeWidth="7" />
      <circle cx="49" cy="120" r="12" fill={accent} opacity="0.7" />
      <circle cx="169" cy="120" r="12" fill={accent} opacity="0.7" />
      {guardian ? (
        <path
          d="m109 140 22 8v18c0 14-9 23-22 29-13-6-22-15-22-29v-18Z"
          fill={accent}
          stroke="#111827"
          strokeLinejoin="round"
          strokeWidth="5"
        />
      ) : craft ? (
        <path
          d="M97 145h24v9l14 23c3 6-1 13-8 13H91c-7 0-11-7-8-13l14-23Z"
          fill={accent}
          stroke="#111827"
          strokeLinejoin="round"
          strokeWidth="5"
        />
      ) : momentum ? (
        <path
          d="m113 139-19 29h16l-9 26 26-35h-17Z"
          fill={accent}
          stroke="#111827"
          strokeLinejoin="round"
          strokeWidth="5"
        />
      ) : null}
    </g>
  );
}

export function TradeCard({ data, svgRef }: { data: TradeCardData; svgRef?: Ref<SVGSVGElement> }) {
  const id = useId();
  const holoId = `${id}-holo`;
  const glowId = `${id}-glow`;
  const foilId = `${id}-foil`;
  const artId = `${id}-art`;
  const shadowId = `${id}-shadow`;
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
        <linearGradient id={holoId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={data.accent} />
          <stop offset="0.22" stopColor="#f0abfc" />
          <stop offset="0.45" stopColor="#fde68a" />
          <stop offset="0.68" stopColor="#67e8f9" />
          <stop offset="0.86" stopColor="#c4b5fd" />
          <stop offset="1" stopColor={data.accent} />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="38%" r="68%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="0.48" stopColor={data.glow} stopOpacity="0.9" />
          <stop offset="1" stopColor={data.accent} stopOpacity="0.76" />
        </radialGradient>
        <pattern id={foilId} width="36" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <path d="M0 4h36M0 18h36M0 32h36" stroke="#fff" strokeOpacity="0.2" strokeWidth="3" />
          <circle cx="8" cy="11" r="2.2" fill="#fff" fillOpacity="0.58" />
          <circle cx="27" cy="25" r="1.6" fill="#fff" fillOpacity="0.42" />
        </pattern>
        <clipPath id={artId}>
          <rect x="28" y="92" width="384" height="354" rx="28" />
        </clipPath>
        <filter id={shadowId} x="-20%" width="140%" y="-20%" height="140%">
          <feDropShadow dx="0" dy="7" floodColor="#020617" floodOpacity="0.42" stdDeviation="5" />
        </filter>
      </defs>

      <rect width="440" height="620" rx="36" fill="#09090b" />
      <rect
        x="8"
        y="8"
        width="424"
        height="604"
        rx="31"
        fill={`url(#${holoId})`}
        stroke="#fff"
        strokeOpacity="0.8"
        strokeWidth="2"
      />
      <rect x="8" y="8" width="424" height="604" rx="31" fill={`url(#${foilId})`} />
      <rect x="20" y="20" width="400" height="580" rx="25" fill="#111827" stroke="#020617" strokeWidth="3" />

      <g clipPath={`url(#${artId})`} filter={`url(#${shadowId})`}>
        <rect x="28" y="92" width="384" height="354" fill={`url(#${glowId})`} />
        <path d="M-20 365C75 260 184 246 280 301c67 38 122 32 198-14v185H-20Z" fill={data.accent} fillOpacity="0.43" />
        <path
          d="M38 139h78l28 32h70l34-39h143M56 386h62l27-31h129l31 26h83"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.48"
          strokeWidth="3"
        />
        <g fill="#fff" fillOpacity="0.76">
          <circle cx="39" cy="139" r="6" />
          <circle cx="391" cy="132" r="6" />
          <circle cx="56" cy="386" r="6" />
          <circle cx="389" cy="381" r="6" />
        </g>
        <circle cx="88" cy="177" r="52" fill="#fff" fillOpacity="0.28" />
        <circle cx="356" cy="193" r="79" fill="#fff" fillOpacity="0.19" />
        <Mascot accent={data.accent} glow={data.glow} type={data.type} />
        <rect x="28" y="92" width="384" height="354" fill={`url(#${foilId})`} opacity="0.72" />
      </g>
      <rect
        x="28"
        y="92"
        width="384"
        height="354"
        rx="28"
        fill="none"
        stroke="#f8fafc"
        strokeOpacity="0.85"
        strokeWidth="4"
      />

      <text
        x="34"
        y="48"
        fill="#f8fafc"
        fontFamily="ui-sans-serif, system-ui"
        fontSize="10"
        fontWeight="800"
        letterSpacing="1.7"
      >
        {data.rarity.toUpperCase()} / {data.number}
      </text>
      <text x="34" y="78" fill="#fff" fontFamily="ui-sans-serif, system-ui" fontSize="25" fontWeight="900">
        {data.title.slice(0, 23)}
      </text>
      <rect x="327" y="34" width="76" height="44" rx="18" fill={data.accent} stroke="#f8fafc" strokeWidth="2" />
      <text
        x="365"
        y="51"
        fill="#0f172a"
        fontFamily="ui-sans-serif, system-ui"
        fontSize="9"
        fontWeight="900"
        textAnchor="middle"
      >
        {data.type.toUpperCase()}
      </text>
      <text
        x="365"
        y="69"
        fill="#0f172a"
        fontFamily="ui-sans-serif, system-ui"
        fontSize="15"
        fontWeight="900"
        textAnchor="middle"
      >
        {hp} PWR
      </text>

      <g transform="translate(42 388)">
        {data.stats.slice(0, 3).map((stat, index) => (
          <g key={stat.label} transform={`translate(${index * 121} 0)`}>
            <rect
              width="109"
              height="47"
              rx="14"
              fill="#0f172a"
              fillOpacity="0.86"
              stroke="#fff"
              strokeOpacity="0.75"
            />
            <text
              x="54.5"
              y="17"
              fill="#cbd5e1"
              fontFamily="ui-sans-serif, system-ui"
              fontSize="8.5"
              fontWeight="800"
              textAnchor="middle"
            >
              {stat.label.toUpperCase()}
            </text>
            <text
              x="54.5"
              y="36"
              fill="#fff"
              fontFamily="ui-sans-serif, system-ui"
              fontSize="16"
              fontWeight="900"
              textAnchor="middle"
            >
              {stat.value.slice(0, 11)}
            </text>
          </g>
        ))}
      </g>

      {data.moves.slice(0, 2).map((move, index) => (
        <g key={move.name} transform={`translate(34 ${468 + index * 55})`}>
          <rect
            width="372"
            height="44"
            rx="16"
            fill={index ? "#1f2937" : data.accent}
            stroke="#f8fafc"
            strokeOpacity="0.78"
            strokeWidth="2"
          />
          <circle cx="23" cy="22" r="10" fill={index ? data.accent : "#fff"} fillOpacity="0.92" />
          <path
            d="m18 22 4 4 7-9"
            fill="none"
            stroke="#0f172a"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <text
            x="44"
            y="28"
            fill={index ? "#fff" : "#0f172a"}
            fontFamily="ui-sans-serif, system-ui"
            fontSize="14"
            fontWeight="900"
          >
            {move.name.slice(0, 27)}
          </text>
          <text
            x="352"
            y="28"
            fill={index ? "#fff" : "#0f172a"}
            fontFamily="ui-sans-serif, system-ui"
            fontSize="17"
            fontWeight="900"
            textAnchor="end"
          >
            {move.power}
          </text>
        </g>
      ))}

      <text x="34" y="589" fill="#cbd5e1" fontFamily="ui-monospace, monospace" fontSize="9.5" fontWeight="800">
        {data.subtitle.slice(0, 48)}
      </text>
      <circle cx="393" cy="580" r="10" fill={`url(#${holoId})`} stroke="#fff" strokeWidth="2" />
    </svg>
  );
}
