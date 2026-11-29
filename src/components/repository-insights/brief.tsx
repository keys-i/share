import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Compass,
  FileCode2,
  FlagTriangleRight,
  Folder,
  Search,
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
  const taskTitleId = useId();

  return (
    <section className="overflow-hidden rounded-lg border bg-background">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-md border bg-muted/40">
            <Compass className="size-5" />
          </span>
          <h2 className="text-xl font-semibold">Next moves</h2>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full border px-3 py-1">{brief.route.length} start points</span>
          <span className="rounded-full border border-rose-300 bg-rose-50 px-3 py-1 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">
            {actionCount} to do
          </span>
          {treeTruncated && (
            <span className="rounded-full border border-amber-400 bg-amber-100 px-3 py-1 text-amber-950">
              Partial tree
            </span>
          )}
        </div>
      </header>

      <div className="space-y-6 p-4 md:p-6">
        <section aria-labelledby={routeTitleId}>
          <h3 id={routeTitleId} className="text-lg font-semibold">
            Start here
          </h3>
          {brief.route.length ? (
            <ol className="mt-3 grid gap-3 md:grid-cols-5">
              {brief.route.map((step, index) => (
                <li key={step.path}>
                  <button
                    type="button"
                    onClick={() => onOpenPath(step.path, step.type)}
                    className="group flex h-full min-h-28 w-full flex-col rounded-xl border-2 bg-background p-3 text-left transition hover:-translate-y-0.5 hover:border-sky-500 hover:shadow-[3px_4px_0_0_currentColor]"
                  >
                    <span className="grid size-7 place-items-center rounded-full bg-sky-100 text-xs font-black text-sky-900">
                      {index + 1}
                    </span>
                    <strong className="mt-3 text-sm font-bold">{step.label}</strong>
                    <span className="mt-1 text-xs text-muted-foreground">{step.note}</span>
                    <span className="mt-auto w-full truncate pt-3 font-mono text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                      {step.path}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
              No conventional start path was found.
            </p>
          )}
        </section>

        <section aria-labelledby={taskTitleId}>
          <h3 id={taskTitleId} className="text-lg font-semibold">
            Priorities
          </h3>
          <div className="mt-3 grid gap-4 xl:grid-cols-[19rem_1fr]">
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
              {brief.findings.map((finding, index) => {
                const style = priorityStyle[finding.priority];
                return (
                  <button
                    key={finding.id}
                    type="button"
                    onClick={() => setSelectedId(finding.id)}
                    aria-pressed={selected?.id === finding.id}
                    className={`flex min-h-16 items-center gap-3 rounded-xl border-2 p-3 text-left transition hover:-translate-y-0.5 aria-pressed:border-slate-950 aria-pressed:shadow-[3px_4px_0_0_currentColor] dark:aria-pressed:border-white ${missionColours[index % missionColours.length]}`}
                  >
                    <span className={`size-3 shrink-0 rounded-full ${style.dot}`} />
                    <span className="min-w-0">
                      <strong className="block truncate text-sm font-bold">{finding.title}</strong>
                      <span className="mt-1 block text-xs opacity-70">{style.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {selected && (
              <article className={`rounded-xl border-2 p-5 ${priorityStyle[selected.priority].card}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 bg-white/70 text-slate-950 dark:bg-slate-950/35 dark:text-white">
                      {selected.priority === "act" ? (
                        <CircleAlert className="size-5" />
                      ) : selected.priority === "ready" ? (
                        <CheckCircle2 className="size-5" />
                      ) : (
                        <Search className="size-5" />
                      )}
                    </span>
                    <h4 className="text-xl font-bold">{selected.title}</h4>
                  </div>
                  <span className="rounded-full border px-3 py-1 text-xs font-bold">
                    {priorityStyle[selected.priority].label}
                  </span>
                </div>
                <p className="mt-4 text-base font-semibold leading-7">{selected.answer}</p>
                <p className="mt-4 flex gap-3 rounded-lg border-2 bg-white/70 p-3 text-sm font-semibold dark:bg-slate-950/30">
                  <FlagTriangleRight className="mt-0.5 size-4 shrink-0" />
                  {selected.action}
                </p>

                {selected.evidence.length > 0 && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {selected.evidence.map(({ path, type }) => (
                      <EvidenceButton key={path} path={path} type={type} onOpenPath={onOpenPath} />
                    ))}
                  </div>
                )}
              </article>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
