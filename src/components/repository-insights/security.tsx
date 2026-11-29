import { AlertTriangle, Check, FileSearch, LoaderCircle, ShieldAlert } from "lucide-react";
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
          <div>
            <h2 className="text-xl font-semibold">Security scan</h2>
            <p className="text-sm text-muted-foreground">
              {isLoading
                ? "Scanning source…"
                : error
                  ? "Source scan unavailable"
                  : `${analysis.scanCount} high-signal files scanned`}
            </p>
          </div>
        </div>
        <div className="flex gap-2 text-xs font-medium">
          <span className="rounded-full border border-rose-300 bg-rose-50 px-3 py-1 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">
            {riskCount} risk
          </span>
          <span className="rounded-full border px-3 py-1">{analysis.controlCount} clear</span>
        </div>
      </header>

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
        <div className="grid lg:grid-cols-[18rem_1fr]">
          <div className="border-b p-3 lg:border-r lg:border-b-0">
            <div className="space-y-1">
              {analysis.findings.map((finding) => (
                <button
                  key={finding.id}
                  type="button"
                  onClick={() => setSelectedId(finding.id)}
                  aria-pressed={selected?.id === finding.id}
                  className="flex w-full items-start gap-3 rounded-md border border-transparent p-3 text-left hover:bg-muted/60 aria-pressed:border-border aria-pressed:bg-muted"
                >
                  {finding.status === "strong" ? (
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertTriangle
                      className={`mt-0.5 size-4 shrink-0 ${finding.status === "risk" ? "text-rose-600" : "text-amber-600"}`}
                    />
                  )}
                  <span>
                    <strong className="block text-sm font-semibold">{finding.title}</strong>
                    <span className="mt-1 block text-xs text-muted-foreground">{finding.evidence.length} matches</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          {selected && (
            <article className="p-4 md:p-6">
              <div className={`rounded-lg border p-4 ${statusStyles[selected.status]}`}>
                <div className="flex items-start gap-3">
                  <FileSearch className="mt-0.5 size-5 shrink-0" />
                  <div>
                    <h3 className="font-semibold">{selected.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{selected.detail}</p>
                  </div>
                </div>
                <p className="mt-4 rounded-md border bg-background p-3 text-sm font-medium">{selected.action}</p>
              </div>

              <div className="mt-4">
                <h4 className="mb-2 text-sm font-semibold">Evidence</h4>
                {selected.evidence.length ? (
                  <div className="overflow-hidden rounded-lg border">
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
                  <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No matches.</p>
                )}
              </div>
            </article>
          )}
        </div>
      )}
    </section>
  );
}
