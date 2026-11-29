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

function Creature({
  accent,
  glow,
  type,
  serial,
  shadowId,
}: {
  accent: string;
  glow: string;
  type: string;
  serial: string;
  shadowId: string;
}) {
  const seed = seedFrom(serial);
  const guardian = type === "guardian" || type === "guild";
  const alchemist = type === "craft" || type === "alchemist";
  const sprinter = type === "momentum" || type === "builder";
  const facet = 10 + (seed % 15);
  const eye = seed % 2 ? "#f8fafc" : accent;

  return (
    <g>
      <g opacity="0.52">
        <circle cx="220" cy="252" r="130" fill="none" stroke="#fff" strokeWidth="2" />
        <circle cx="220" cy="252" r="111" fill="none" stroke={accent} strokeDasharray={`${facet} 9`} strokeWidth="3" />
        <path
          d="M220 102v34M220 368v34M70 252h35M335 252h35M114 146l25 25M301 333l25 25M326 146l-25 25M139 333l-25 25"
          stroke="#fff"
          strokeLinecap="round"
          strokeWidth="3"
        />
      </g>

      {guardian ? (
        <g filter={`url(#${shadowId})`}>
          <path
            d="M115 209 82 241l33 29 38-15-7-47Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="7"
          />
          <path
            d="m325 209 33 32-33 29-38-15 7-47Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="7"
          />
          <path
            d="M147 180 220 135l73 45-17 143-56 58-56-58Z"
            fill={glow}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="8"
          />
          <path
            d="m166 164 17-52 37 34 37-34 17 52-54 31Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="7"
          />
          <path
            d="M172 211 220 184l48 27-11 76-37 43-37-43Z"
            fill="#101827"
            stroke={accent}
            strokeLinejoin="round"
            strokeWidth="6"
          />
          <path
            d="m187 224 33-15 33 15-14 18h-38Z"
            fill={eye}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="5"
          />
          <path
            d="M220 250v54m-24-22 24 22 25-22"
            fill="none"
            stroke={glow}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="6"
          />
          <path
            d="m113 270-25 72 48 26 38-58m153-40 25 72-48 26-38-58"
            fill={glow}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="8"
          />
          <path d="m202 348 18 29 19-29" fill={accent} stroke="#07111f" strokeLinejoin="round" strokeWidth="5" />
        </g>
      ) : alchemist ? (
        <g filter={`url(#${shadowId})`}>
          <path
            d="M165 326C104 354 72 320 116 281 63 278 67 230 128 228 89 184 130 154 176 199"
            fill={glow}
            stroke="#07111f"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="18"
          />
          <path
            d="M275 326c61 28 93-6 49-45 53-3 49-51-12-53 39-44-2-74-48-29"
            fill={accent}
            stroke="#07111f"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="18"
          />
          <path
            d="M157 221 220 160l63 61-15 104-48 55-48-55Z"
            fill="#14182b"
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="8"
          />
          <path
            d="m165 204 18-79 37 45 38-45 17 79-55 30Z"
            fill={glow}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="7"
          />
          <path
            d="m181 230 39-18 40 18-13 27-27 12-27-12Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="5"
          />
          <path d="m194 237 10 8m42-8-10 8" stroke={eye} strokeLinecap="round" strokeWidth="7" />
          <path d="M220 270v75M183 329l37 27 38-27" fill="none" stroke={glow} strokeLinejoin="round" strokeWidth="7" />
          <g fill="#f8fafc" stroke="#07111f" strokeWidth="4">
            <path d="M105 164h18v17l17 31c4 8-1 15-10 15H98c-9 0-14-7-10-15l17-31Z" />
            <path d="M319 136h18v17l17 31c4 8-1 15-10 15h-32c-9 0-14-7-10-15l17-31Z" />
            <path d="m220 101 17 27-17 17-17-17Z" fill={accent} />
          </g>
          <path d="M101 205h26M315 177h26" stroke={accent} strokeWidth="7" />
        </g>
      ) : sprinter ? (
        <g filter={`url(#${shadowId})`}>
          <path
            d="M65 304 145 256l-53-8 84-61-31-7 98-64-40 80 39 3-76 62 48 5-104 70Z"
            fill={accent}
            fillOpacity="0.72"
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="6"
          />
          <path
            d="M166 215c24-47 82-64 123-30l42 3-31 24c1 45-29 88-75 100l-58-21-37-45Z"
            fill={glow}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="8"
          />
          <path
            d="m222 181 23-69 22 59 43-41-17 72Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="7"
          />
          <path d="m270 204 27-6 20 10-27 14Z" fill="#101827" stroke="#07111f" strokeLinejoin="round" strokeWidth="5" />
          <path d="m276 200 9 7" stroke={eye} strokeLinecap="round" strokeWidth="6" />
          <path
            d="m190 294-48 68h43l54-54m21-7 24 61h45l-39-88"
            fill="none"
            stroke="#07111f"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="17"
          />
          <path
            d="m190 294-48 68h43l54-54m21-7 24 61h45l-39-88"
            fill="none"
            stroke={accent}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="8"
          />
          <path
            d="m166 226-69 31 66 9"
            fill={glow}
            stroke="#07111f"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="15"
          />
          <path
            d="m169 233 40 21-17 26"
            fill="none"
            stroke="#f8fafc"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="5"
          />
        </g>
      ) : (
        <g filter={`url(#${shadowId})`}>
          <path
            d="M193 217 119 151l15 105 73 41Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="8"
          />
          <path
            d="m247 217 74-66-15 105-73 41Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="8"
          />
          <path
            d="m137 169-47-31 27 70m186-39 47-31-27 70"
            fill={glow}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="7"
          />
          <path
            d="M165 188 220 119l55 69-16 135-39 57-39-57Z"
            fill={glow}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="8"
          />
          <path
            d="m174 181 6-78 40 38 40-38 6 78-46 35Z"
            fill="#121a2c"
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="7"
          />
          <path
            d="m184 176 36-17 36 17-16 28h-40Z"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="5"
          />
          <path d="m195 178 10 9m40-9-10 9" stroke={eye} strokeLinecap="round" strokeWidth="7" />
          <path
            d="M220 214v132m-39-76 39 25 39-25m-66 55 27 21 28-21"
            fill="none"
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="6"
          />
          <path
            d="m163 228-65 82 79-31m100-51 65 82-79-31"
            fill={accent}
            stroke="#07111f"
            strokeLinejoin="round"
            strokeWidth="7"
          />
          <circle cx="220" cy="295" r={facet} fill="#101827" stroke="#f8fafc" strokeWidth="4" />
        </g>
      )}

      <g fill="#f8fafc" stroke="#07111f" strokeWidth="2">
        <path d="m76 128 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z" />
        <path d="m359 277 4 8 9 1-7 7 2 9-8-4-8 4 2-9-7-7 9-1Z" />
        <circle cx="344" cy="112" r="6" fill={accent} />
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
        <Creature accent={data.accent} glow={data.glow} type={data.type} serial={data.number} shadowId={shadowId} />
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
