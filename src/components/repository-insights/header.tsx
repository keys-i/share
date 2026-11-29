import { BarChart3, Check, Clipboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { RepoInfo } from "@/lib/types/github";

export function InsightsHeader({
  titleId,
  repo,
  copyState,
  onCopy,
}: {
  titleId: string;
  repo: RepoInfo;
  copyState: "idle" | "copied" | "error";
  onCopy: () => void;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border bg-background shadow-sm">
      <div className="grid gap-6 bg-[linear-gradient(135deg,var(--color-blue-100),var(--color-emerald-100),var(--color-amber-100))] p-5 text-slate-950 dark:bg-[linear-gradient(135deg,#193652,#153e35,#4a3718)] dark:text-white md:grid-cols-[1fr_auto] md:p-8">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em]">
            <BarChart3 className="size-4" /> Repository intelligence
          </div>
          <h1 id={titleId} className="text-3xl font-black tracking-tight md:text-5xl">
            {repo.name}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 opacity-80 md:text-base">
            {repo.description ?? `Architecture and activity analysis for ${repo.fullName}`}
          </p>
        </div>
        <Button
          variant="outline"
          className="self-start bg-white/70 text-slate-950 dark:bg-slate-950/60 dark:text-white"
          onClick={onCopy}
        >
          {copyState === "copied" ? <Check /> : <Clipboard />}
          {copyState === "copied"
            ? "Copied summary"
            : copyState === "error"
              ? "Copy unavailable"
              : "Copy README summary"}
        </Button>
      </div>
    </section>
  );
}
