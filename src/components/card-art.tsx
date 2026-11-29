type CardArtProps = {
  accent: string;
  glow: string;
  type: string;
  id: string;
};

function Architect({ accent, glow, id }: Omit<CardArtProps, "type">) {
  return (
    <g filter={`url(#${id}-creature-shadow)`}>
      <path
        d="M117 302C77 273 80 219 127 201c-20-45 34-85 73-50 30-52 96-30 98 20 56 5 70 77 20 104-35 48-137 65-201 27Z"
        fill={glow}
        stroke="#172033"
        strokeWidth="6"
      />
      <path
        d="M132 251C90 223 72 174 104 131c5 47 34 69 70 80"
        fill={accent}
        stroke="#172033"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="7"
      />
      <path
        d="M286 246c52 4 83-27 93-71 24 65-13 119-82 120"
        fill={accent}
        stroke="#172033"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="7"
      />
      <path
        d="M160 201c-9-49 8-92 43-119l16 77m58 42c9-49-8-92-43-119l-16 77"
        fill={glow}
        stroke="#172033"
        strokeLinejoin="round"
        strokeWidth="7"
      />
      <path
        d="M174 183c17-29 70-35 92 0 19 31 10 94-17 121-16 16-43 16-59 0-27-27-36-90-16-121Z"
        fill="#fff8e7"
        stroke="#172033"
        strokeWidth="7"
      />
      <path d="M178 189c11-25 29-37 42-37 17 0 35 13 43 39-22-4-31-15-43-27-12 13-23 23-42 25Z" fill={accent} />
      <path
        d="M188 222c10-9 20-9 30 0m4 0c10-9 20-9 30 0"
        fill="none"
        stroke="#172033"
        strokeLinecap="round"
        strokeWidth="6"
      />
      <path d="M211 245c6 6 12 6 18 0m-9 1v12" fill="none" stroke="#172033" strokeLinecap="round" strokeWidth="5" />
      <path d="M192 276c18 16 38 16 56 0" fill="none" stroke={accent} strokeLinecap="round" strokeWidth="7" />
      <path
        d="M154 273c-27 23-31 57-8 78m140-78c27 23 31 57 8 78"
        fill="none"
        stroke="#172033"
        strokeLinecap="round"
        strokeWidth="20"
      />
      <path d="M145 349h33m107 0h-33" stroke={accent} strokeLinecap="round" strokeWidth="12" />
      <g fill="#fff" stroke="#172033" strokeWidth="4">
        <path d="m112 117 15 23-15 22-15-22Z" />
        <path d="m332 110 13 20-13 20-13-20Z" />
        <path d="m347 259 11 17-11 17-11-17Z" />
      </g>
      <path
        d="M127 140 203 98m142 32-105-35m107 181-74-31"
        fill="none"
        stroke="#fff"
        strokeDasharray="5 7"
        strokeWidth="3"
      />
    </g>
  );
}

function Guardian({ accent, glow, id }: Omit<CardArtProps, "type">) {
  return (
    <g filter={`url(#${id}-creature-shadow)`}>
      <path
        d="M91 293c-17-64 19-120 78-130 22-54 92-54 115 0 58 10 94 66 77 130-25 48-77 70-135 70s-110-22-135-70Z"
        fill={glow}
        stroke="#172033"
        strokeWidth="7"
      />
      <path
        d="M105 242c-29-27-35-70-9-99 8 28 26 46 51 52m200 47c29-27 35-70 9-99-8 28-26 46-51 52"
        fill={accent}
        stroke="#172033"
        strokeLinejoin="round"
        strokeWidth="7"
      />
      <path
        d="M151 174c-25-28-4-72 32-66l43 37 43-37c36-6 57 38 32 66"
        fill={accent}
        stroke="#172033"
        strokeLinejoin="round"
        strokeWidth="7"
      />
      <path
        d="M153 231c0-48 32-82 73-82s73 34 73 82c0 63-30 102-73 102s-73-39-73-102Z"
        fill="#fff8e7"
        stroke="#172033"
        strokeWidth="7"
      />
      <path d="M156 202c24-4 48-22 70-45 22 23 46 41 70 45-12-43-37-62-70-62s-58 19-70 62Z" fill={accent} />
      <path
        d="M177 225c12-9 23-9 35 0m28 0c12-9 23-9 35 0"
        fill="none"
        stroke="#172033"
        strokeLinecap="round"
        strokeWidth="7"
      />
      <path d="m211 249 15-9 15 9-15 14Z" fill="#172033" />
      <path d="M198 277c18 20 38 20 56 0" fill="none" stroke={accent} strokeLinecap="round" strokeWidth="8" />
      <path
        d="M128 274 85 330l54 25 35-39m150-42 43 56-54 25-35-39"
        fill={accent}
        stroke="#172033"
        strokeLinejoin="round"
        strokeWidth="8"
      />
      <path d="m226 114 17 22-17 18-17-18Z" fill="#fff" stroke="#172033" strokeWidth="5" />
      <g fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="4">
        <path d="M107 271c17 16 30 21 49 23m189-23c-17 16-30 21-49 23" />
        <path d="M118 303c14 12 25 16 40 17m176-17c-14 12-25 16-40 17" />
      </g>
    </g>
  );
}

function Alchemist({ accent, glow, id }: Omit<CardArtProps, "type">) {
  return (
    <g filter={`url(#${id}-creature-shadow)`}>
      <path
        d="M155 192C97 135 59 188 107 232c-55 15-37 78 19 68 4 52 74 49 92 8m67-116c58-57 96-4 48 40 55 15 37 78-19 68-4 52-74 49-92 8"
        fill={glow}
        stroke="#172033"
        strokeLinejoin="round"
        strokeWidth="7"
      />
      <path
        d="M145 192c-25-56-21-95 12-120 2 38 20 65 48 84m92 36c25-56 21-95-12-120-2 38-20 65-48 84"
        fill={accent}
        stroke="#172033"
        strokeLinejoin="round"
        strokeWidth="7"
      />
      <path
        d="M164 188c14-38 42-58 62-58s48 20 62 58l-10 105c-13 42-42 64-52 64s-39-22-52-64Z"
        fill="#fff8e7"
        stroke="#172033"
        strokeWidth="7"
      />
      <path d="M168 190c14-43 34-65 58-65s44 22 58 65c-24-7-43-21-58-42-15 21-34 35-58 42Z" fill={accent} />
      <path
        d="M183 223c11-10 22-10 33 0m20 0c11-10 22-10 33 0"
        fill="none"
        stroke="#172033"
        strokeLinecap="round"
        strokeWidth="7"
      />
      <path d="m214 248 12-8 12 8-12 13Z" fill="#172033" />
      <path d="M199 276c17 13 37 13 54 0" fill="none" stroke={accent} strokeLinecap="round" strokeWidth="7" />
      <path
        d="M180 298c-21 9-36 29-38 52m130-52c21 9 36 29 38 52"
        fill="none"
        stroke="#172033"
        strokeLinecap="round"
        strokeWidth="18"
      />
      <g stroke="#172033" strokeWidth="5">
        <path d="M93 121h20v22l18 34c5 10-1 18-12 18H87c-11 0-17-8-12-18l18-34Z" fill="#fff8e7" />
        <path d="M339 141h20v22l18 34c5 10-1 18-12 18h-32c-11 0-17-8-12-18l18-34Z" fill="#fff8e7" />
        <path d="M88 171h30" stroke={accent} strokeWidth="8" />
        <path d="M334 191h30" stroke={accent} strokeWidth="8" />
      </g>
      <g fill="#fff">
        <circle cx="101" cy="105" r="6" />
        <circle cx="369" cy="122" r="8" />
        <circle cx="348" cy="88" r="4" />
      </g>
    </g>
  );
}

function Sprinter({ accent, glow, id }: Omit<CardArtProps, "type">) {
  return (
    <g filter={`url(#${id}-creature-shadow)`}>
      <path
        d="M91 287c39-18 65-55 78-103 13-50 63-72 103-44 32 22 38 65 16 98 43 10 68 41 73 83-72 33-187 45-270-34Z"
        fill={glow}
        stroke="#172033"
        strokeLinejoin="round"
        strokeWidth="7"
      />
      <path
        d="M172 184c-15-70-3-113 34-133l13 100m49 22c34-63 67-92 108-78l-75 75"
        fill={accent}
        stroke="#172033"
        strokeLinejoin="round"
        strokeWidth="7"
      />
      <path
        d="M171 192c17-39 44-61 75-61 47 0 81 49 65 96-10 31-40 64-81 82l-65-33c-17-29-15-59 6-84Z"
        fill="#fff8e7"
        stroke="#172033"
        strokeWidth="7"
      />
      <path d="M176 189c19-40 41-58 70-58 31 0 55 20 68 61-26-5-50-19-69-43-20 24-42 35-69 40Z" fill={accent} />
      <path
        d="M204 209c11-10 22-10 33 0m22 0c11-10 22-10 33 0"
        fill="none"
        stroke="#172033"
        strokeLinecap="round"
        strokeWidth="7"
      />
      <path d="m235 234 12-7 12 7-12 13Z" fill="#172033" />
      <path d="M222 262c17 12 34 12 51 0" fill="none" stroke={accent} strokeLinecap="round" strokeWidth="7" />
      <path
        d="m188 284-68 64h55l70-49m42-54 64 74-59-7-45-30"
        fill="none"
        stroke="#172033"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="20"
      />
      <path
        d="m188 284-68 64h55l70-49m42-54 64 74-59-7-45-30"
        fill="none"
        stroke={accent}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="9"
      />
      <g fill={accent} stroke="#172033" strokeLinejoin="round" strokeWidth="5">
        <path d="m71 173 55 5-31 25 43 10-70 24 28-29-42-9Z" />
        <path d="m348 230 48 5-27 21 37 9-61 21 24-26-36-8Z" />
      </g>
    </g>
  );
}

export function CardArt({ accent, glow, type, id }: CardArtProps) {
  const shared = { accent, glow, id };
  if (type === "guardian" || type === "guild") return <Guardian {...shared} />;
  if (type === "craft" || type === "alchemist") return <Alchemist {...shared} />;
  if (type === "momentum" || type === "builder") return <Sprinter {...shared} />;
  return <Architect {...shared} />;
}
