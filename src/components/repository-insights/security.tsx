import { AlertTriangle, Check, LoaderCircle, ShieldAlert } from "lucide-react";
import { useState } from "react";
import type { SecurityAnalysis } from "@/lib/security";
import type { TreeNode } from "@/lib/types/github";

const statusStyles = {
  strong: "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30",
  watch: "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30",
  risk: "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/30",
} as const;

export function SecurityLab({
  analysis,
  isLoading,
  error,
  onOpenPath,
}: {
  analysis: SecurityAnalysis;
  isLoading: boolean;
  error?: string | null;
  onOpenPath: (path: string, type: TreeNode["type"]) => void;
}) {
  const [selectedId, setSelectedId] = useState(analysis.findings[0]?.id);
  const selected = analysis.findings.find(({ id }) => id === selectedId) ?? analysis.findings[0];
  const riskCount = analysis.findings.filter(({ status }) => status === "risk").length;

  return (
    <section className="overflow-hidden rounded-lg border bg-background">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-md border bg-muted/40">
            <ShieldAlert className="size-5" />
          </span>
          <h2 className="text-xl font-semibold">Security scan</h2>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full border px-3 py-1">{analysis.scanCount} files scanned</span>
          <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
            {analysis.controlCount} clear
          </span>
          <span className="rounded-full border border-rose-300 bg-rose-50 px-3 py-1 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">
            {riskCount} risk
          </span>
        </div>
      </header>

      <div className="grid h-2 grid-cols-6" aria-hidden="true">
        {analysis.findings.map((finding) => (
          <span
            key={finding.id}
            className={
              finding.status === "strong"
                ? "bg-emerald-500"
                : finding.status === "risk"
                  ? "bg-rose-500"
                  : "bg-amber-400"
            }
          />
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="border-b bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:bg-rose-950/30 dark:text-rose-200"
        >
          Source scan failed: {error}
        </p>
      )}

      {isLoading ? (
        <div className="grid min-h-64 place-items-center">
          <LoaderCircle className="size-7 animate-spin text-muted-foreground" aria-label="Scanning source files" />
        </div>
      ) : (
        <div className="grid lg:grid-cols-[20rem_1fr]">
          <div className="grid gap-2 border-b p-3 sm:grid-cols-2 lg:grid-cols-1 lg:border-r lg:border-b-0">
            {analysis.findings.map((finding) => (
              <button
                key={finding.id}
                type="button"
                onClick={() => setSelectedId(finding.id)}
                aria-pressed={selected?.id === finding.id}
                className="flex min-h-16 w-full items-center gap-3 rounded-lg border border-transparent p-3 text-left transition hover:bg-muted/60 aria-pressed:border-slate-950 aria-pressed:bg-muted dark:aria-pressed:border-white"
              >
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full ${
                    finding.status === "strong"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950"
                      : finding.status === "risk"
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-950"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-950"
                  }`}
                >
                  {finding.status === "strong" ? <Check className="size-4" /> : <AlertTriangle className="size-4" />}
                </span>
                <span className="min-w-0">
                  <strong className="block truncate text-sm font-semibold">{finding.title}</strong>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {finding.evidence.length} {finding.evidence.length === 1 ? "match" : "matches"}
                  </span>
                </span>
              </button>
            ))}
          </div>

          {selected && (
            <article className="p-4 md:p-6">
              <div className={`rounded-xl border-2 p-5 ${statusStyles[selected.status]}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h3 className="text-xl font-bold">{selected.title}</h3>
                  <span className="rounded-full border px-3 py-1 text-xs font-bold">
                    {selected.status === "strong" ? "Clear" : selected.status === "risk" ? "Risk" : "Review"}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6">{selected.detail}</p>
                <p className="mt-4 flex gap-3 rounded-lg border-2 bg-background p-3 text-sm font-semibold">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                  {selected.action}
                </p>
              </div>

              <h4 className="mt-6 text-base font-semibold">Evidence</h4>
              {selected.evidence.length ? (
                <div className="mt-3 overflow-hidden rounded-lg border">
                  {selected.evidence.map((evidence, index) => (
                    <button
                      key={`${evidence.path}:${evidence.line ?? 0}`}
                      type="button"
                      onClick={() => onOpenPath(evidence.path, "blob")}
                      className={`block w-full p-3 text-left hover:bg-muted/50 ${index ? "border-t" : ""}`}
                    >
                      <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                        {evidence.path}
                        {evidence.line ? `:${evidence.line}` : ""}
                      </span>
                      {evidence.excerpt && (
                        <code className="mt-2 block overflow-x-auto whitespace-pre rounded bg-slate-950 px-3 py-2 text-xs text-slate-100">
                          {evidence.excerpt}
                        </code>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-3 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No matches.</p>
              )}
            </article>
          )}
        </div>
      )}
    </section>
  );
}
