import {
  ArrowRight,
  Backpack,
  CheckCircle2,
  CircleAlert,
  Compass,
  FileCode2,
  FlagTriangleRight,
  Folder,
  Footprints,
  Search,
  Sparkles,
  Target,
} from "lucide-react";
import { useId, useState } from "react";
import type { BriefPriority, RepositoryBrief } from "@/lib/brief";
import type { TreeNode } from "@/lib/types/github";

const priorityStyle: Record<BriefPriority, { label: string; card: string; dot: string }> = {
  act: {
    label: "Do next",
    card: "border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100",
    dot: "bg-rose-500",
  },
  inspect: {
    label: "Inspect",
    card: "border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100",
    dot: "bg-amber-500",
  },
  ready: {
    label: "Ready",
    card: "border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100",
    dot: "bg-emerald-500",
  },
};

const missionColours = [
  "border-rose-400 bg-rose-100 dark:bg-rose-950/45",
  "border-sky-400 bg-sky-100 dark:bg-sky-950/45",
  "border-amber-400 bg-amber-100 dark:bg-amber-950/45",
  "border-emerald-400 bg-emerald-100 dark:bg-emerald-950/45",
  "border-fuchsia-400 bg-fuchsia-100 dark:bg-fuchsia-950/45",
] as const;

function Scout() {
  return (
    <svg
      viewBox="0 0 150 138"
      role="img"
      aria-label="Scout, the repository guide"
      className="h-28 w-32 drop-shadow-[4px_5px_0_rgba(15,23,42,0.85)] md:h-32 md:w-36"
    >
      <path
        d="M25 68 15 42l27 8C50 38 61 31 75 31s25 7 33 19l27-8-10 26c3 8 4 16 2 25-4 23-24 37-52 37S27 116 23 93c-2-9-1-17 2-25Z"
        fill="#fde68a"
        stroke="#0f172a"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M44 47 31 39l6 20m76-12 13-8-7 20"
        fill="#fda4af"
        stroke="#0f172a"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="55" cy="80" r="7" fill="#0f172a" />
      <circle cx="96" cy="80" r="7" fill="#0f172a" />
      <circle cx="52" cy="77" r="2" fill="white" />
      <circle cx="93" cy="77" r="2" fill="white" />
      <path d="M63 99c8 7 17 7 25 0" fill="none" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
      <path d="m68 89 7-5 7 5-7 6Z" fill="#fb7185" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="39" cy="94" r="8" fill="#fda4af" opacity=".75" />
      <circle cx="111" cy="94" r="8" fill="#fda4af" opacity=".75" />
      <path d="M53 32 75 8l22 24" fill="#7dd3fc" stroke="#0f172a" strokeWidth="6" strokeLinejoin="round" />
      <circle cx="75" cy="9" r="6" fill="#f9a8d4" stroke="#0f172a" strokeWidth="3" />
    </svg>
  );
}

function EvidenceButton({
  path,
  type,
  onOpenPath,
}: {
  path: string;
  type: TreeNode["type"];
  onOpenPath: (path: string, type: TreeNode["type"]) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpenPath(path, type)}
      className="group flex min-h-11 items-center gap-2 rounded-xl border-2 bg-white/80 px-3 py-2 text-left text-xs font-bold shadow-[2px_2px_0_0_currentColor] transition hover:-translate-y-0.5 hover:shadow-[3px_4px_0_0_currentColor] dark:bg-slate-950/50"
    >
      {type === "tree" ? (
        <Folder className="size-4 shrink-0 text-amber-600" />
      ) : (
        <FileCode2 className="size-4 shrink-0 text-sky-600" />
      )}
      <span className="min-w-0 truncate font-mono">{path}</span>
      <ArrowRight className="ml-auto size-3 shrink-0 transition group-hover:translate-x-0.5" aria-hidden="true" />
    </button>
  );
}

export function Briefing({
  brief,
  treeTruncated,
  onOpenPath,
}: {
  brief: RepositoryBrief;
  treeTruncated: boolean;
  onOpenPath: (path: string, type: TreeNode["type"]) => void;
}) {
  const [selectedId, setSelectedId] = useState(brief.findings[0]?.id);
  const selected = brief.findings.find(({ id }) => id === selectedId) ?? brief.findings[0];
  const actionCount = brief.findings.filter(({ priority }) => priority === "act").length;
  const routeTitleId = useId();
  const missionTitleId = useId();

  return (
    <section className="overflow-hidden rounded-[2rem] border-2 bg-background shadow-[7px_7px_0_0_currentColor]">
      <div className="relative grid overflow-hidden border-b-2 bg-[linear-gradient(125deg,var(--color-amber-200),var(--color-sky-200),var(--color-rose-200))] text-slate-950 dark:bg-[linear-gradient(125deg,#4a3718,#193652,#4c1d2d)] dark:text-white md:grid-cols-[1fr_auto]">
        <div className="relative z-10 p-5 md:p-7">
          <div className="flex items-center gap-2 text-sm font-black">
            <Compass className="size-5" />
            Repository field guide
            <Sparkles className="size-4 text-rose-600 dark:text-rose-300" aria-hidden="true" />
          </div>
          <h2 className="mt-3 max-w-3xl text-3xl font-black tracking-tight md:text-5xl">
            Find the risky path before it finds you.
          </h2>
          <p className="mt-3 max-w-2xl text-sm font-semibold leading-6 opacity-80 md:text-base">
            A practical route into the codebase, likely trust boundaries and a prioritised maintainer queue — each
            backed by paths you can open.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-black">
            <span className="rounded-full border-2 bg-white/75 px-3 py-1.5 shadow-[2px_2px_0_0_currentColor] dark:bg-slate-950/60">
              {actionCount} {actionCount === 1 ? "move" : "moves"} to make now
            </span>
            <span className="rounded-full border-2 bg-white/75 px-3 py-1.5 shadow-[2px_2px_0_0_currentColor] dark:bg-slate-950/60">
              no vanity stats
            </span>
          </div>
        </div>
        <div className="relative flex items-end justify-center px-5 pt-4 md:w-56 md:pt-0">
          <span className="absolute right-5 top-4 rotate-3 rounded-2xl border-2 bg-white px-3 py-2 text-xs font-black text-slate-900 shadow-[3px_3px_0_0_currentColor]">
            Scout found a route!
          </span>
          <Scout />
        </div>
      </div>

      <div className="space-y-7 p-4 md:p-6">
        <section
          aria-labelledby={routeTitleId}
          className="rounded-[1.75rem] border-2 border-dashed border-sky-400 bg-sky-50 p-4 dark:bg-sky-950/25 md:p-5"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Backpack className="size-5 text-sky-600" />
                <h3 id={routeTitleId} className="text-xl font-black">
                  Scout’s first-hour route
                </h3>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Open these in order to move from intent to production.
              </p>
            </div>
            <span className="rounded-full border bg-background px-3 py-1 text-xs font-bold">
              {brief.route.length} useful stops
            </span>
          </div>

          {brief.route.length ? (
            <ol className="mt-5 grid gap-3 md:grid-cols-5">
              {brief.route.map((step, index) => (
                <li key={step.path} className="relative">
                  <button
                    type="button"
                    onClick={() => onOpenPath(step.path, step.type)}
                    className="group flex h-full min-h-32 w-full flex-col rounded-2xl border-2 bg-white p-3 text-left text-slate-950 shadow-[3px_3px_0_0_currentColor] transition hover:-translate-y-1 hover:shadow-[4px_6px_0_0_currentColor] dark:bg-slate-900 dark:text-white"
                  >
                    <span className="flex w-full items-center justify-between">
                      <span className="grid size-8 place-items-center rounded-full border-2 bg-amber-200 text-sm font-black text-slate-950">
                        {index + 1}
                      </span>
                      {index + 1 === brief.route.length ? (
                        <FlagTriangleRight className="size-5 text-rose-500" />
                      ) : (
                        <Footprints className="size-5 text-sky-500" />
                      )}
                    </span>
                    <strong className="mt-3 text-sm font-black">{step.label}</strong>
                    <span className="mt-1 text-xs text-muted-foreground">{step.note}</span>
                    <span className="mt-auto w-full truncate pt-3 font-mono text-[10px] font-bold text-sky-700 dark:text-sky-300">
                      {step.path}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 rounded-2xl border-2 bg-background p-4 text-sm text-muted-foreground">
              No conventional onboarding route could be built from the available tree.
            </p>
          )}
        </section>

        <section aria-labelledby={missionTitleId}>
          <div className="flex items-center gap-2">
            <Target className="size-5 text-rose-500" />
            <h3 id={missionTitleId} className="text-xl font-black">
              Maintainer mission board
            </h3>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick a mission for the answer, consequence and exact next move.
          </p>

          <div className="mt-4 grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              {brief.findings.map((finding, index) => {
                const style = priorityStyle[finding.priority];
                return (
                  <button
                    key={finding.id}
                    type="button"
                    onClick={() => setSelectedId(finding.id)}
                    aria-pressed={selected?.id === finding.id}
                    className={`group flex min-h-24 items-start gap-3 rounded-2xl border-2 p-3 text-left transition hover:-translate-y-0.5 hover:shadow-[3px_4px_0_0_currentColor] aria-pressed:-translate-y-1 aria-pressed:shadow-[5px_6px_0_0_currentColor] ${missionColours[index % missionColours.length]}`}
                  >
                    <span className={`mt-1 size-3 shrink-0 rounded-full border border-current ${style.dot}`} />
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm font-black">{finding.title}</strong>
                        <span className="rounded-full border px-2 py-0.5 text-[10px] font-black">{style.label}</span>
                      </span>
                      <span className="mt-1.5 line-clamp-2 block text-xs leading-5 opacity-75">{finding.answer}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {selected && (
              <article
                className={`relative overflow-hidden rounded-[1.75rem] border-2 p-5 shadow-[6px_6px_0_0_currentColor] md:p-6 ${priorityStyle[selected.priority].card}`}
              >
                <Sparkles className="absolute right-5 top-5 size-7 rotate-12 opacity-35" aria-hidden="true" />
                <div className="flex items-start gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 bg-white/70 text-slate-950 shadow-[2px_2px_0_0_currentColor] dark:bg-slate-950/35 dark:text-white">
                    {selected.priority === "act" ? (
                      <CircleAlert className="size-6" />
                    ) : selected.priority === "ready" ? (
                      <CheckCircle2 className="size-6" />
                    ) : (
                      <Search className="size-6" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-black">{priorityStyle[selected.priority].label}</p>
                    <h4 className="mt-1 text-2xl font-black tracking-tight">{selected.title}</h4>
                  </div>
                </div>

                <p className="mt-5 text-lg font-black leading-7">{selected.answer}</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border-2 bg-white/55 p-4 dark:bg-slate-950/25">
                    <p className="text-xs font-black">Why it matters</p>
                    <p className="mt-2 text-sm leading-6 opacity-80">{selected.why}</p>
                  </div>
                  <div className="rounded-2xl border-2 bg-white/75 p-4 shadow-[3px_3px_0_0_currentColor] dark:bg-slate-950/35">
                    <p className="flex items-center gap-2 text-xs font-black">
                      <FlagTriangleRight className="size-4" /> Make this move
                    </p>
                    <p className="mt-2 text-sm font-bold leading-6">{selected.action}</p>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="mb-2 text-xs font-black">Evidence paths</p>
                  {selected.evidence.length ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {selected.evidence.map(({ path, type }) => (
                        <EvidenceButton key={path} path={path} type={type} onOpenPath={onOpenPath} />
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl border-2 border-dashed bg-white/50 p-3 text-sm opacity-75 dark:bg-slate-950/20">
                      No conventional evidence path was present in the available tree.
                    </p>
                  )}
                </div>
              </article>
            )}
          </div>
        </section>

        {treeTruncated && (
          <p className="rounded-xl border-2 border-amber-400 bg-amber-100 p-3 text-xs font-bold text-amber-950 dark:bg-amber-950/50 dark:text-amber-100">
            GitHub returned a partial tree, so Scout’s route and mission evidence cover only the available paths.
          </p>
        )}
      </div>
    </section>
  );
}
