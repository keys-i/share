import { type PointerEvent, type ReactNode, useRef } from "react";

export function Card3D({ children }: { children: ReactNode }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty("--card-rx", `${(0.5 - y) * 18}deg`);
    card.style.setProperty("--card-ry", `${(x - 0.5) * 18}deg`);
    card.style.setProperty("--glare-x", `${x * 100}%`);
    card.style.setProperty("--glare-y", `${y * 100}%`);
  };

  const reset = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty("--card-rx", "0deg");
    card.style.setProperty("--card-ry", "0deg");
  };

  return (
    <div
      className="relative p-4 [perspective:1200px]"
      onPointerMove={tilt}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <div
        ref={cardRef}
        className="relative duration-150 ease-out [--card-rx:0deg] [--card-ry:0deg] [--glare-x:50%] [--glare-y:50%] [transform-style:preserve-3d] [transform:rotateX(var(--card-rx))_rotateY(var(--card-ry))] motion-reduce:transform-none"
      >
        <div
          className="absolute inset-3 rounded-[2rem] border-2 bg-slate-900 [transform:translateZ(-28px)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-1 rounded-[2rem] border-2 bg-amber-300 [transform:translateZ(-14px)]"
          aria-hidden="true"
        />
        <div className="relative [transform:translateZ(18px)]">{children}</div>
        <div
          className="pointer-events-none absolute inset-0 rounded-[1.75rem] bg-[radial-gradient(circle_at_var(--glare-x)_var(--glare-y),rgba(255,255,255,.7),transparent_28%)] opacity-70 mix-blend-screen [transform:translateZ(24px)] motion-reduce:hidden"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
