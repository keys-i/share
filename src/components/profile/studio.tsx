import { Check, Clipboard, Download, FileText, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { GitHubUser, ProfileRepo } from "@/lib/types/github";

function createMarkdown(user: GitHubUser, repos: ProfileRepo[], featured: number) {
  const originals = repos.filter(({ isFork, archived }) => !isFork && !archived);
  const languages = new Set(originals.map(({ language }) => language).filter(Boolean));
  const projects = originals.slice(0, featured);
  return [
    `# ${user.name ?? user.login}`,
    "",
    user.bio ?? `${user.type} on GitHub`,
    "",
    "## Portfolio signals",
    "",
    `- **Original projects:** ${originals.length}`,
    `- **Active stack:** ${languages.size} detected languages across public projects`,
    `- **Community reach:** ${user.followers} followers`,
    `- **Profile age:** ${Math.max(1, new Date().getUTCFullYear() - new Date(user.created_at).getUTCFullYear())} years`,
    "",
    "## Featured projects",
    "",
    ...projects.flatMap((repo) => [
      `### [${repo.name}](https://github.com/${repo.fullName})`,
      repo.description ?? "A public project in this portfolio.",
      `_${repo.language ?? "Mixed stack"} · ${repo.stars} stars · ${repo.forks} forks_`,
      "",
    ]),
    `> Explore the visual profile: https://share.keysi.dev/${encodeURIComponent(user.login)}`,
  ].join("\n");
}

export function ProfileStudio({ user, repos }: { user: GitHubUser; repos: ProfileRepo[] }) {
  const [featured, setFeatured] = useState(3);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const markdown = useMemo(() => createMarkdown(user, repos, featured), [user, repos, featured]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("error");
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${user.login}-profile.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="overflow-hidden rounded-[2rem] border-2 bg-violet-50 shadow-[7px_7px_0_0_currentColor] dark:bg-violet-950/20">
      <div className="relative border-b-2 bg-[linear-gradient(120deg,var(--color-violet-200),var(--color-sky-100),var(--color-rose-200))] p-5 text-slate-950 dark:bg-[linear-gradient(120deg,#39265d,#193652,#4c1d2d)] dark:text-white md:p-7">
        <Sparkles className="absolute right-8 top-7 size-9 rotate-12 text-violet-600 dark:text-violet-300" />
        <div className="flex items-center gap-3">
          <span className="-rotate-3 rounded-xl border-2 border-slate-900 bg-white/80 p-2 shadow-[3px_3px_0_0_currentColor] dark:border-white dark:bg-slate-950/70">
            <FileText className="size-6" />
          </span>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em]">Profile workshop</p>
            <h2 className="text-3xl font-black tracking-tight">README studio</h2>
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-sm font-medium opacity-75">
          Build a profile README from portfolio-level signals and selected public projects
        </p>
      </div>
      <div className="grid gap-6 p-4 md:p-6 lg:grid-cols-[18rem_1fr]">
        <div className="space-y-5">
          <fieldset>
            <legend className="mb-3 text-sm font-black">Featured project count</legend>
            <div className="grid grid-cols-3 gap-2">
              {[3, 5, 8].map((count) => (
                <label key={count} className="cursor-pointer">
                  <input
                    className="peer sr-only"
                    type="radio"
                    name="featured-count"
                    checked={featured === count}
                    onChange={() => setFeatured(count)}
                  />
                  <span className="grid h-14 place-items-center rounded-xl border-2 bg-background text-lg font-black peer-checked:-rotate-2 peer-checked:border-violet-500 peer-checked:bg-violet-100 peer-checked:shadow-[3px_3px_0_0_currentColor] dark:peer-checked:bg-violet-950">
                    {count}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-3">
            <Button
              className="h-11 rounded-xl border-2 text-sm shadow-[3px_3px_0_0_currentColor]"
              onClick={() => void copy()}
            >
              {copyState === "copied" ? <Check /> : <Clipboard />}
              {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy Markdown"}
            </Button>
            <Button
              variant="outline"
              className="h-11 rounded-xl border-2 bg-background text-sm shadow-[3px_3px_0_0_currentColor]"
              onClick={download}
            >
              <Download /> Download README
            </Button>
          </div>
        </div>
        <div className="min-w-0 overflow-hidden rounded-[1.5rem] border-2 border-slate-700 bg-slate-950 text-slate-100 shadow-[5px_5px_0_0_#a78bfa]">
          <div className="flex items-center gap-2 border-b border-slate-700 bg-slate-900 px-4 py-3">
            <span className="size-2.5 rounded-full bg-rose-400" />
            <span className="size-2.5 rounded-full bg-amber-300" />
            <span className="size-2.5 rounded-full bg-emerald-400" />
            <span className="ms-2 text-xs font-bold text-slate-400">PROFILE README.md · live preview</span>
          </div>
          <pre className="max-h-[38rem] overflow-auto whitespace-pre-wrap p-5 text-xs leading-6">{markdown}</pre>
        </div>
      </div>
    </section>
  );
}
