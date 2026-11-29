import { AlertTriangle, Check, FileWarning, LockKeyhole, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { SecurityAnalysis } from "@/lib/security";
import type { TreeNode } from "@/lib/types/github";

const statusStyles = {
  strong: "border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100",
  watch: "border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100",
  risk: "border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100",
} as const;

export function SecurityLab({
  analysis,
  onOpenPath,
}: {
  analysis: SecurityAnalysis;
  onOpenPath: (path: string, type: TreeNode["type"]) => void;
}) {
  const [selectedId, setSelectedId] = useState(analysis.findings[0]?.id);
  const selected = analysis.findings.find(({ id }) => id === selectedId) ?? analysis.findings[0];
  const riskCount = analysis.findings.filter(({ status }) => status === "risk").length;
  const reviewCount = analysis.findings.filter(({ status }) => status !== "strong").length;

  return (
    <section className="overflow-hidden rounded-[2rem] border-2 bg-background shadow-[7px_7px_0_0_currentColor]">
      <div className="relative overflow-hidden border-b-2 bg-[linear-gradient(120deg,var(--color-emerald-200),var(--color-amber-100),var(--color-rose-200))] p-5 text-slate-950 dark:bg-[linear-gradient(120deg,#173d32,#4a3718,#4c1d2d)] dark:text-white md:p-7">
        <LockKeyhole className="absolute right-8 top-7 size-10 rotate-6 opacity-60" aria-hidden="true" />
        <p className="text-xs font-black uppercase tracking-[0.18em]">Interactive chapter 02</p>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <span className="-rotate-3 rounded-xl border-2 border-slate-900 bg-white/80 p-2 shadow-[3px_3px_0_0_currentColor] dark:border-white dark:bg-slate-950/70">
            <ShieldCheck className="size-6" />
          </span>
          <div>
            <h2 className="text-2xl font-black tracking-tight md:text-3xl">Security field lab</h2>
            <p className="mt-1 max-w-3xl text-sm font-medium opacity-75">
              A structural threat review: secret exposure, dependency controls, ownership, response paths and privileged
              automation
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-4 md:p-6 xl:grid-cols-[18rem_1fr]">
        <div className="rounded-[1.75rem] border-2 bg-slate-950 p-5 text-white shadow-[5px_5px_0_0_#fb7185]">
          <span className="text-xs font-black text-slate-400">Review queue</span>
          <strong className="mt-3 block text-6xl font-black tracking-tighter">{reviewCount}</strong>
          <p className="text-sm font-black text-amber-300">
            {reviewCount === 1 ? "decision needs" : "decisions need"} a maintainer
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl border border-rose-700 bg-rose-950/60 p-3">
              <dt className="text-[10px] font-black text-rose-300">Urgent reviews</dt>
              <dd className="text-2xl font-black">{riskCount}</dd>
            </div>
            <div className="rounded-xl border border-emerald-700 bg-emerald-950/60 p-3">
              <dt className="text-[10px] font-black text-emerald-300">Visible controls</dt>
              <dd className="text-2xl font-black">{analysis.controlCount}</dd>
            </div>
          </dl>
          <p className="mt-5 rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs leading-5 text-slate-300">
            Path-level triage, not a security grade. File contents, dependency advisories and workflow permissions still
            need direct review.
          </p>
        </div>

        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {analysis.findings.map((finding) => (
              <button
                key={finding.id}
                type="button"
                onClick={() => setSelectedId(finding.id)}
                aria-pressed={selected?.id === finding.id}
                className={`rounded-2xl border-2 p-4 text-left transition hover:-translate-y-1 hover:rotate-1 aria-pressed:-rotate-1 aria-pressed:shadow-[4px_4px_0_0_currentColor] ${statusStyles[finding.status]}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider">{finding.status}</span>
                  {finding.status === "strong" ? <Check className="size-5" /> : <AlertTriangle className="size-5" />}
                </span>
                <strong className="mt-3 block text-base font-black">{finding.title}</strong>
                <span className="mt-2 block text-xs opacity-70">{finding.detail}</span>
              </button>
            ))}
          </div>

          {selected && (
            <div
              className={`rounded-[1.75rem] border-2 p-5 shadow-[4px_4px_0_0_currentColor] ${statusStyles[selected.status]}`}
            >
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border-2 bg-white/70 dark:bg-black/20">
                  <FileWarning className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-black">Selected review</p>
                  <h3 className="mt-1 text-2xl font-black">{selected.title}</h3>
                  <p className="mt-2 text-sm opacity-75">{selected.detail}</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border-2 bg-background/60 p-4">
                  <p className="text-xs font-black">Why it matters</p>
                  <p className="mt-2 text-sm leading-6 opacity-80">{selected.impact}</p>
                </div>
                <div className="rounded-xl border-2 bg-background/80 p-4 shadow-[2px_2px_0_0_currentColor]">
                  <p className="text-xs font-black">Do this next</p>
                  <p className="mt-2 text-sm font-bold leading-6">{selected.action}</p>
                </div>
              </div>
              <div className="mt-5">
                <p className="mb-2 text-xs font-black uppercase tracking-widest">Tree evidence</p>
                {selected.evidence.length ? (
                  <div className="flex flex-wrap gap-2">
                    {selected.evidence.map((path) => (
                      <button
                        key={path}
                        type="button"
                        onClick={() => onOpenPath(path, path.includes(".") ? "blob" : "tree")}
                        className="rounded-xl border-2 bg-background/80 px-3 py-2 font-mono text-xs font-bold transition hover:-translate-y-0.5 hover:shadow-[2px_2px_0_0_currentColor]"
                      >
                        {path}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border-2 border-dashed bg-background/50 p-4 text-sm opacity-70">
                    No conventional evidence path was found in the available tree
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
