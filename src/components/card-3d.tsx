import { type PointerEvent, type ReactNode, useRef } from "react";

export function Card3D({ children }: { children: ReactNode }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty("--card-rx", `${(0.5 - y) * 22}deg`);
    card.style.setProperty("--card-ry", `${(x - 0.5) * 26}deg`);
    card.style.setProperty("--glare-x", `${x * 100}%`);
    card.style.setProperty("--glare-y", `${y * 100}%`);
    card.style.setProperty("--foil-x", `${(x - 0.5) * 80}px`);
    card.style.setProperty("--foil-y", `${(y - 0.5) * 80}px`);
  };

  const reset = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty("--card-rx", "0deg");
    card.style.setProperty("--card-ry", "0deg");
    card.style.setProperty("--glare-x", "50%");
    card.style.setProperty("--glare-y", "50%");
  };

  return (
    <div
      className="relative p-6 [perspective:1400px]"
      onPointerMove={tilt}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <div
        ref={cardRef}
        data-card-shell
        className="relative duration-150 ease-out [--card-rx:0deg] [--card-ry:0deg] [--foil-x:0px] [--foil-y:0px] [--glare-x:50%] [--glare-y:50%] [transform-style:preserve-3d] [transform:rotateX(var(--card-rx))_rotateY(var(--card-ry))] motion-reduce:transform-none"
      >
        <div
          data-card-face="back"
          className="absolute inset-0 rounded-[1.8rem] border-[3px] border-cyan-200 bg-slate-950 [backface-visibility:hidden] [transform:rotateY(180deg)_translateZ(9px)]"
          aria-hidden="true"
        >
          <div className="absolute inset-4 rounded-[1.35rem] border-2 border-fuchsia-300 bg-[repeating-radial-gradient(circle_at_center,#172554_0_10px,#0f172a_11px_24px)]" />
          <div className="absolute inset-[34%] rotate-45 rounded-3xl border-4 border-amber-300 bg-slate-950 shadow-[0_0_0_8px_#0f172a,0_0_0_11px_#67e8f9]" />
        </div>

        <div
          data-card-face="left"
          className="absolute bottom-6 left-[-9px] top-6 w-[18px] bg-gradient-to-r from-slate-950 via-fuchsia-500 to-amber-200 [backface-visibility:hidden] [transform:rotateY(-90deg)]"
          aria-hidden="true"
        />
        <div
          data-card-face="right"
          className="absolute bottom-6 right-[-9px] top-6 w-[18px] bg-gradient-to-l from-slate-950 via-cyan-400 to-amber-200 [backface-visibility:hidden] [transform:rotateY(90deg)]"
          aria-hidden="true"
        />
        <div
          data-card-face="top"
          className="absolute left-6 right-6 top-[-9px] h-[18px] bg-gradient-to-b from-amber-100 via-cyan-300 to-fuchsia-500 [backface-visibility:hidden] [transform:rotateX(90deg)]"
          aria-hidden="true"
        />
        <div
          data-card-face="bottom"
          className="absolute bottom-[-9px] left-6 right-6 h-[18px] bg-gradient-to-t from-slate-950 via-fuchsia-500 to-amber-200 [backface-visibility:hidden] [transform:rotateX(-90deg)]"
          aria-hidden="true"
        />

        <div
          data-card-face="front"
          className="relative rounded-[1.8rem] [backface-visibility:hidden] [transform:translateZ(9px)]"
        >
          {children}
          <div
            className="pointer-events-none absolute inset-0 rounded-[1.75rem] bg-[radial-gradient(circle_at_var(--glare-x)_var(--glare-y),rgba(255,255,255,.78)_0,rgba(255,255,255,.18)_18%,transparent_42%),repeating-conic-gradient(from_12deg_at_50%_50%,rgba(34,211,238,.24)_0_8deg,rgba(232,121,249,.18)_8deg_16deg,rgba(251,191,36,.2)_16deg_24deg,transparent_24deg_34deg)] bg-[position:center,calc(50%+var(--foil-x))_calc(50%+var(--foil-y))] bg-[size:100%_100%,180%_180%] mix-blend-screen motion-reduce:hidden"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}
