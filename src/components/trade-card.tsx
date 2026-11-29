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

function seedFrom(value: string) {
  let seed = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    seed = Math.imul(seed ^ value.charCodeAt(index), 16777619);
  }
  return seed >>> 0;
}

function Creature({ accent, glow, type, serial }: { accent: string; glow: string; type: string; serial: string }) {
  const seed = seedFrom(serial);
  const guardian = type === "guardian" || type === "guild";
  const craft = type === "craft" || type === "alchemist";
  const momentum = type === "momentum" || type === "builder";
  const eyeOffset = 2 + (seed % 5);
  const crest = 26 + (seed % 18);
  const spotOne = 55 + (seed % 25);
  const spotTwo = 135 + ((seed >>> 4) % 25);

  return (
    <g transform="translate(83 124)">
      <ellipse cx="137" cy="246" rx="105" ry="24" fill="#020617" fillOpacity="0.48" />
      <circle cx="137" cy="123" r="118" fill="none" stroke="#fff" strokeOpacity="0.24" strokeWidth="2" />
      <circle cx="137" cy="123" r="98" fill="none" stroke={accent} strokeDasharray="5 9" strokeWidth="3" />

      {momentum ? (
        <path
          d="M222 150c42-27 58-15 39 10 30 0 31 16 2 24 18 21 0 31-31 16"
          fill={accent}
          stroke="#07111f"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="7"
        />
      ) : (
        <path
          d="M222 165c39 7 52 34 23 43-22 7-38-9-30-25 7-14 25-14 34-4"
          fill="none"
          stroke={accent}
          strokeLinecap="round"
          strokeWidth="13"
        />
      )}

      <path
        d="M60 169C36 129 44 75 77 47c16-14 33-21 54-22 29-20 66-4 75 24 31 23 39 70 20 107 13 31 2 67-26 83-22 13-46 11-64-3-23 17-54 17-77 0-25-18-32-47-17-72Z"
        fill={glow}
        stroke="#07111f"
        strokeLinejoin="round"
        strokeWidth="8"
      />

      {guardian ? (
        <g>
          <path
            d={`M72 73 86 ${18 - crest / 5}l35 38 17-48 22 48 37-39 12 58`}
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="8"
          />
          <path
            d="M69 157 37 172l21 18 18-12m130-21 31 15-20 18-19-12"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="7"
          />
        </g>
      ) : craft ? (
        <g>
          <path
            d="m78 63 31-50 22 27 28-35 38 60-28 16H104Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="8"
          />
          <circle cx="109" cy="13" r="9" fill="#fff" stroke="#07111f" strokeWidth="5" />
          <circle cx="184" cy="9" r="6" fill={glow} stroke="#07111f" strokeWidth="4" />
        </g>
      ) : momentum ? (
        <path
          d="m72 71 39-62 2 40 50-33-16 43 49-13-34 38Z"
          fill={accent}
          stroke="#07111f"
          strokeLinejoin="round"
          strokeWidth="8"
        />
      ) : (
        <path
          d={`m70 69 30-${crest} 24 ${crest - 9} 22-${crest + 5} 21 ${crest + 10} 38-${crest - 7} 5 61`}
          fill={accent}
          stroke="#07111f"
          strokeLinejoin="round"
          strokeWidth="8"
        />
      )}

      <path
        d="M74 178c-28 10-43 28-34 44 8 14 27 10 43-10m116-34c29 10 43 28 35 44-8 14-28 10-43-10"
        fill={glow}
        stroke="#07111f"
        strokeLinecap="round"
        strokeWidth="8"
      />
      <path d="M96 222 82 255m98-33 14 33" stroke="#07111f" strokeLinecap="round" strokeWidth="11" />
      <path d="M69 255h38m65 0h38" stroke="#07111f" strokeLinecap="round" strokeWidth="12" />

      <ellipse cx="96" cy="119" rx="17" ry="20" fill="#07111f" />
      <ellipse cx="177" cy="119" rx="17" ry="20" fill="#07111f" />
      <circle cx={91 + eyeOffset} cy="112" r="5" fill="white" />
      <circle cx={172 + eyeOffset} cy="112" r="5" fill="white" />
      <circle cx="96" cy="126" r="3" fill={accent} />
      <circle cx="177" cy="126" r="3" fill={accent} />
      <path d="M111 153c15 14 35 14 51 0" fill="none" stroke="#07111f" strokeLinecap="round" strokeWidth="8" />
      <path d="m130 141 7-5 7 5-7 7Z" fill={accent} stroke="#07111f" strokeLinejoin="round" strokeWidth="3" />
      <circle cx={spotOne} cy="142" r="12" fill={accent} fillOpacity="0.48" />
      <circle cx={spotTwo} cy="143" r="10" fill={accent} fillOpacity="0.48" />

      <g transform="translate(106 175)">
        {guardian ? (
          <path
            d="m31 0 29 11v24c0 18-12 31-29 39C14 66 2 53 2 35V11Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="6"
          />
        ) : craft ? (
          <path
            d="M18 0h26v11l19 34c4 8-1 17-11 17H10C1 62-4 53 0 45l18-34Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="6"
          />
        ) : momentum ? (
          <path
            d="m37 0-29 38h21L18 70l39-48H35Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="6"
          />
        ) : (
          <path
            d="M31 0 42 21l23 3-17 17 4 24-21-11L9 65l4-24L-4 24l24-3Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="6"
          />
        )}
      </g>

      <g fill="#fff" stroke="#07111f" strokeWidth="3">
        <path d="m30 89 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z" />
        <path d="m239 92 4 8 9 1-7 7 2 9-8-4-8 4 2-9-7-7 9-1Z" />
        <circle cx="239" cy="43" r="7" fill={accent} />
      </g>
    </g>
  );
}

export function TradeCard({ data, svgRef }: { data: TradeCardData; svgRef?: Ref<SVGSVGElement> }) {
  const id = useId();
  const frameId = `${id}-frame`;
  const artId = `${id}-art`;
  const foilId = `${id}-foil`;
  const clipId = `${id}-clip`;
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
        <linearGradient id={frameId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={data.accent} />
          <stop offset="0.22" stopColor="#f8fafc" />
          <stop offset="0.4" stopColor="#f59e0b" />
          <stop offset="0.62" stopColor="#22d3ee" />
          <stop offset="0.82" stopColor="#f8fafc" />
          <stop offset="1" stopColor={data.accent} />
        </linearGradient>
        <radialGradient id={artId} cx="50%" cy="38%" r="75%">
          <stop offset="0" stopColor={data.glow} />
          <stop offset="0.48" stopColor={data.accent} stopOpacity="0.82" />
          <stop offset="1" stopColor="#07111f" />
        </radialGradient>
        <pattern id={foilId} width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path d="M0 3h48M0 25h48" stroke="#fff" strokeOpacity="0.12" strokeWidth="2" />
          <path d="m8 14 4 7 8 1-6 6 2 8-8-4-7 4 1-8-6-6 8-1Z" fill="#fff" fillOpacity="0.22" />
        </pattern>
        <clipPath id={clipId}>
          <rect x="22" y="88" width="396" height="338" rx="24" />
        </clipPath>
        <filter id={shadowId} x="-25%" width="150%" y="-25%" height="150%">
          <feDropShadow dx="0" dy="8" floodColor="#020617" floodOpacity="0.55" stdDeviation="6" />
        </filter>
      </defs>

      <rect width="440" height="620" rx="36" fill="#020617" />
      <rect x="7" y="7" width="426" height="606" rx="31" fill={`url(#${frameId})`} />
      <rect x="11" y="11" width="418" height="598" rx="28" fill={`url(#${foilId})`} />
      <rect
        x="18"
        y="18"
        width="404"
        height="584"
        rx="24"
        fill="#0b1220"
        stroke="#fff"
        strokeOpacity="0.56"
        strokeWidth="2"
      />

      <text
        x="30"
        y="44"
        fill={data.accent}
        fontFamily="ui-monospace, monospace"
        fontSize="10"
        fontWeight="900"
        letterSpacing="1.4"
      >
        {data.rarity.toUpperCase()}
      </text>
      <text x="30" y="73" fill="#fff" fontFamily="ui-sans-serif, system-ui" fontSize="25" fontWeight="900">
        {data.title.slice(0, 22)}
      </text>
      <text
        x="407"
        y="42"
        fill="#cbd5e1"
        fontFamily="ui-monospace, monospace"
        fontSize="9"
        fontWeight="800"
        textAnchor="end"
      >
        {data.number}
      </text>
      <text
        x="407"
        y="70"
        fill="#fff"
        fontFamily="ui-sans-serif, system-ui"
        fontSize="19"
        fontWeight="900"
        textAnchor="end"
      >
        {hp} PWR
      </text>

      <g clipPath={`url(#${clipId})`}>
        <rect x="22" y="88" width="396" height="338" fill={`url(#${artId})`} />
        <path d="M8 356c73-65 132-75 202-37 77 42 142 23 224-51v176H8Z" fill="#020617" fillOpacity="0.38" />
        <path
          d="M-20 142c98 51 169 46 253-13 72-50 139-48 227 8"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.2"
          strokeWidth="2"
        />
        <path
          d="M-20 171c98 51 169 46 253-13 72-50 139-48 227 8"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.14"
          strokeWidth="2"
        />
        <path
          d="M-20 200c98 51 169 46 253-13 72-50 139-48 227 8"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.1"
          strokeWidth="2"
        />
        <Creature accent={data.accent} glow={data.glow} type={data.type} serial={data.number} />
        <rect x="22" y="88" width="396" height="338" fill={`url(#${foilId})`} opacity="0.65" />
      </g>
      <rect
        x="22"
        y="88"
        width="396"
        height="338"
        rx="24"
        fill="none"
        stroke="#f8fafc"
        strokeOpacity="0.82"
        strokeWidth="3"
      />

      <g transform="translate(32 382)" filter={`url(#${shadowId})`}>
        {data.stats.slice(0, 3).map((stat, index) => (
          <g key={stat.label} transform={`translate(${index * 126} 0)`}>
            <rect width="116" height="54" rx="13" fill="#0b1220" stroke={data.accent} strokeOpacity="0.82" />
            <text
              x="58"
              y="18"
              fill="#94a3b8"
              fontFamily="ui-sans-serif, system-ui"
              fontSize="8"
              fontWeight="800"
              textAnchor="middle"
            >
              {stat.label.toUpperCase()}
            </text>
            <text
              x="58"
              y="40"
              fill="#fff"
              fontFamily="ui-sans-serif, system-ui"
              fontSize="17"
              fontWeight="900"
              textAnchor="middle"
            >
              {stat.value.slice(0, 12)}
            </text>
          </g>
        ))}
      </g>

      {data.moves.slice(0, 2).map((move, index) => (
        <g key={move.name} transform={`translate(30 ${458 + index * 57})`}>
          <rect
            width="380"
            height="47"
            rx="13"
            fill={index ? "#172033" : data.accent}
            stroke="#fff"
            strokeOpacity="0.68"
            strokeWidth="1.5"
          />
          <circle cx="24" cy="23.5" r="12" fill={index ? data.accent : "#07111f"} />
          <path
            d="m19 24 4 4 7-9"
            fill="none"
            stroke={index ? "#07111f" : "#fff"}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <text
            x="46"
            y="29"
            fill={index ? "#fff" : "#07111f"}
            fontFamily="ui-sans-serif, system-ui"
            fontSize="14"
            fontWeight="900"
          >
            {move.name.slice(0, 28)}
          </text>
          <text
            x="358"
            y="29"
            fill={index ? "#fff" : "#07111f"}
            fontFamily="ui-sans-serif, system-ui"
            fontSize="16"
            fontWeight="900"
            textAnchor="end"
          >
            {move.power}
          </text>
        </g>
      ))}

      <text x="30" y="590" fill="#94a3b8" fontFamily="ui-monospace, monospace" fontSize="9" fontWeight="800">
        {data.subtitle.slice(0, 52)}
      </text>
      <circle cx="402" cy="583" r="10" fill={`url(#${frameId})`} stroke="#fff" strokeWidth="2" />
    </svg>
  );
}
