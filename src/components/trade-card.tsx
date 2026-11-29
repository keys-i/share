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
  flavour: string;
  stats: Array<{ label: string; value: string }>;
  moves: Array<{ name: string; power: string; detail: string }>;
};

function Mascot({ accent, glow, type }: { accent: string; glow: string; type: string }) {
  const guardian = type === "guardian";
  const craft = type === "craft";
  const momentum = type === "momentum";

  return (
    <g transform="translate(116 138)">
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
  const starsId = `${id}-stars`;
  const shadowId = `${id}-shadow`;
  const hp = Math.max(1, Math.min(999, Math.round(data.hp)));
  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 440 620"
      role="img"
      aria-label={`${data.title} ${data.type} trading card`}
      className="h-auto w-full rounded-[1.75rem] shadow-[8px_8px_0_0_currentColor]"
    >
      <defs>
        <linearGradient id={holoId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={data.glow} />
          <stop offset="0.35" stopColor="#fdf2f8" />
          <stop offset="0.68" stopColor="#dbeafe" />
          <stop offset="1" stopColor={data.accent} />
        </linearGradient>
        <pattern id={starsId} width="42" height="42" patternUnits="userSpaceOnUse">
          <path d="m21 7 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="white" opacity="0.32" />
        </pattern>
        <filter id={shadowId} x="-20%" width="140%" y="-20%" height="140%">
          <feDropShadow dx="0" dy="5" floodColor="#111827" floodOpacity="0.25" stdDeviation="4" />
        </filter>
      </defs>
      <rect width="440" height="620" rx="34" fill="#111827" />
      <rect x="10" y="10" width="420" height="600" rx="28" fill={`url(#${holoId})`} stroke="white" strokeWidth="3" />
      <rect x="10" y="10" width="420" height="600" rx="28" fill={`url(#${starsId})`} />
      <rect
        x="24"
        y="24"
        width="392"
        height="572"
        rx="23"
        fill="#fffdf5"
        fillOpacity="0.9"
        stroke="#111827"
        strokeWidth="3"
      />

      <text
        x="38"
        y="55"
        fill="#111827"
        fontFamily="ui-sans-serif, system-ui"
        fontSize="11"
        fontWeight="800"
        letterSpacing="2"
      >
        {data.rarity.toUpperCase()} · {data.number}
      </text>
      <text x="38" y="86" fill="#111827" fontFamily="ui-sans-serif, system-ui" fontSize="25" fontWeight="900">
        {data.title.slice(0, 24)}
      </text>
      <text x="38" y="108" fill="#111827" fontFamily="ui-sans-serif, system-ui" fontSize="11" opacity="0.68">
        {data.subtitle.slice(0, 48)}
      </text>
      <rect x="318" y="40" width="82" height="53" rx="18" fill={data.accent} stroke="#111827" strokeWidth="3" />
      <text
        x="359"
        y="61"
        fill="#111827"
        fontFamily="ui-sans-serif, system-ui"
        fontSize="10"
        fontWeight="800"
        textAnchor="middle"
      >
        {data.type.toUpperCase()}
      </text>
      <text
        x="359"
        y="82"
        fill="#111827"
        fontFamily="ui-sans-serif, system-ui"
        fontSize="17"
        fontWeight="900"
        textAnchor="middle"
      >
        {hp} HP
      </text>

      <rect
        x="37"
        y="122"
        width="366"
        height="205"
        rx="25"
        fill={data.glow}
        stroke="#111827"
        strokeWidth="4"
        filter={`url(#${shadowId})`}
      />
      <path d="M40 250c94-61 203-56 360 13v61H40Z" fill={data.accent} opacity="0.34" />
      <circle cx="85" cy="171" r="32" fill="white" opacity="0.45" />
      <circle cx="355" cy="172" r="49" fill="white" opacity="0.3" />
      <Mascot accent={data.accent} glow={data.glow} type={data.type} />
      <text
        x="220"
        y="315"
        fill="#111827"
        fontFamily="ui-sans-serif, system-ui"
        fontSize="10"
        fontWeight="800"
        letterSpacing="1.4"
        textAnchor="middle"
      >
        REPOSITORY COMPANION · STRUCTURE BORN
      </text>

      <g transform="translate(38 344)">
        {data.stats.slice(0, 3).map((stat, index) => (
          <g key={stat.label} transform={`translate(${index * 124} 0)`}>
            <rect
              width="112"
              height="54"
              rx="14"
              fill={index === 1 ? data.accent : data.glow}
              stroke="#111827"
              strokeWidth="2"
            />
            <text
              x="56"
              y="19"
              fill="#111827"
              fontFamily="ui-sans-serif, system-ui"
              fontSize="9"
              fontWeight="800"
              textAnchor="middle"
            >
              {stat.label.toUpperCase()}
            </text>
            <text
              x="56"
              y="42"
              fill="#111827"
              fontFamily="ui-sans-serif, system-ui"
              fontSize="18"
              fontWeight="900"
              textAnchor="middle"
            >
              {stat.value.slice(0, 12)}
            </text>
          </g>
        ))}
      </g>

      {data.moves.slice(0, 2).map((move, index) => (
        <g key={move.name} transform={`translate(38 ${418 + index * 61})`}>
          <circle cx="17" cy="18" r="16" fill={index ? data.glow : data.accent} stroke="#111827" strokeWidth="2" />
          <path
            d="m11 18 4 4 9-10"
            fill="none"
            stroke="#111827"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <text x="44" y="15" fill="#111827" fontFamily="ui-sans-serif, system-ui" fontSize="14" fontWeight="900">
            {move.name.slice(0, 25)}
          </text>
          <text x="44" y="33" fill="#111827" fontFamily="ui-sans-serif, system-ui" fontSize="10" opacity="0.7">
            {move.detail.slice(0, 54)}
          </text>
          <text
            x="350"
            y="25"
            fill="#111827"
            fontFamily="ui-sans-serif, system-ui"
            fontSize="18"
            fontWeight="900"
            textAnchor="end"
          >
            {move.power}
          </text>
        </g>
      ))}

      <path d="M38 543h364" stroke="#111827" strokeWidth="2" opacity="0.3" />
      <text
        x="38"
        y="565"
        fill="#111827"
        fontFamily="ui-sans-serif, system-ui"
        fontSize="10"
        fontStyle="italic"
        opacity="0.72"
      >
        “{data.flavour.slice(0, 63)}”
      </text>
      <text
        x="38"
        y="584"
        fill="#111827"
        fontFamily="ui-sans-serif, system-ui"
        fontSize="9"
        fontWeight="800"
        letterSpacing="1.3"
      >
        SHARE.KEYSI.DEV · COLLECT · EXPLORE · SHARE
      </text>
      <circle cx="390" cy="574" r="13" fill={data.accent} stroke="#111827" strokeWidth="2" />
      <path d="m384 574 4 4 8-10" fill="none" stroke="#111827" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}
