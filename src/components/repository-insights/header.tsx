import { BarChart3, Check, Clipboard, Sparkles } from "lucide-react";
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
    <section className="overflow-hidden rounded-[2rem] border-2 bg-background shadow-[7px_7px_0_0_currentColor]">
      <div className="relative grid gap-6 overflow-hidden bg-[linear-gradient(135deg,var(--color-blue-100),var(--color-violet-100),var(--color-amber-100))] p-5 text-slate-950 dark:bg-[linear-gradient(135deg,#193652,#39265d,#4a3718)] dark:text-white md:grid-cols-[1fr_auto] md:p-8">
        <span
          className="absolute -right-8 -top-10 size-32 rotate-12 rounded-[2rem] border-2 border-slate-900/20 bg-rose-200/70 dark:bg-rose-900/30"
          aria-hidden="true"
        />
        <span
          className="absolute bottom-5 right-1/3 size-8 rotate-12 rounded-lg border-2 border-slate-900/20 bg-emerald-200/70 dark:bg-emerald-900/30"
          aria-hidden="true"
        />
        <div className="relative">
          <div className="mb-4 flex items-center gap-3">
            <span className="-rotate-6 rounded-xl border-2 border-slate-900 bg-white/80 p-2 shadow-[2px_2px_0_0_currentColor] dark:border-white dark:bg-slate-950/70">
              <BarChart3 className="size-5" />
            </span>
            <span className="text-sm font-black">Repository field guide</span>
            <Sparkles className="size-4 text-violet-600 dark:text-violet-300" />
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
          className="relative self-start rounded-xl border-2 bg-white/80 text-slate-950 shadow-[3px_3px_0_0_currentColor] dark:bg-slate-950/70 dark:text-white"
          onClick={onCopy}
        >
          {copyState === "copied" ? <Check /> : <Clipboard />}
          {copyState === "copied" ? "Copied summary" : copyState === "error" ? "Copy unavailable" : "Copy README card"}
        </Button>
      </div>
    </section>
  );
}
