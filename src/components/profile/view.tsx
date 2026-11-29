import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Boxes, Building2, ExternalLink, FileText, Images, Sparkles, Star, Trophy, UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import { getProfileRepos, getUser } from "@/lib/github";
import { ProfileDeck } from "./deck";
import { ProfileStudio } from "./studio";

type ProfileTab = "overview" | "deck" | "readme";

export function ProfileView({ username }: { username: string }) {
  const [tab, setTab] = useState<ProfileTab>("overview");
  const userQuery = useQuery({ queryKey: ["profile", username], queryFn: () => getUser(username), retry: false });
  const reposQuery = useQuery({
    queryKey: ["profileRepos", username, userQuery.data?.type],
    queryFn: () => getProfileRepos(username, userQuery.data?.type ?? "User"),
    enabled: Boolean(userQuery.data),
    retry: false,
  });
  const user = userQuery.data;
  const repos = reposQuery.data ?? [];
  const analysis = useMemo(() => {
    const originals = repos.filter(({ isFork, archived }) => !isFork && !archived);
    const languages = new Map<string, number>();
    for (const repo of originals)
      if (repo.language) languages.set(repo.language, (languages.get(repo.language) ?? 0) + 1);
    const active = originals.filter(
      ({ updatedAt }) => Date.now() - Date.parse(updatedAt) < 1000 * 60 * 60 * 24 * 90,
    ).length;
    const stars = originals.reduce((total, repo) => total + repo.stars, 0);
    return {
      originals,
      active,
      stars,
      languages: [...languages].sort((a, b) => b[1] - a[1]),
      originality: repos.length ? Math.round((originals.length / repos.length) * 100) : 0,
    };
  }, [repos]);

  if (userQuery.isLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-amber-50 text-sm font-black">
        Drawing profile cards…
      </main>
    );
  }
  if (!user) {
    return (
      <main className="mx-auto max-w-xl p-8 text-center">
        <h1 className="text-3xl font-black">Profile unavailable</h1>
        <p className="mt-3 text-muted-foreground">
          {userQuery.error instanceof Error ? userQuery.error.message : "GitHub profile not found"}
        </p>
        <Link to="/" className="mt-5 inline-block underline">
          Return home
        </Link>
      </main>
    );
  }

  const tabs = [
    {
      id: "overview",
      label: "Profile atlas",
      detail: "Portfolio signals and projects",
      icon: Boxes,
      colour: "border-sky-500 bg-sky-100",
    },
    {
      id: "deck",
      label: "Trading cards",
      detail: "Collectible profile deck",
      icon: Images,
      colour: "border-rose-500 bg-rose-100",
    },
    {
      id: "readme",
      label: "README studio",
      detail: "Build a profile README",
      icon: FileText,
      colour: "border-violet-500 bg-violet-100",
    },
  ] satisfies Array<{ id: ProfileTab; label: string; detail: string; icon: typeof Boxes; colour: string }>;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,var(--color-amber-100),transparent_36%),radial-gradient(circle_at_top_right,var(--color-violet-100),transparent_34%)] p-3 dark:bg-none md:p-6">
      <div className="mx-auto max-w-[1440px] space-y-6">
        <header className="relative overflow-hidden rounded-[2rem] border-2 bg-[linear-gradient(120deg,var(--color-sky-200),var(--color-violet-200),var(--color-amber-100))] p-5 text-slate-950 shadow-[8px_8px_0_0_currentColor] dark:bg-[linear-gradient(120deg,#193652,#39265d,#4a3718)] dark:text-white md:p-8">
          <Sparkles className="absolute right-8 top-7 size-10 rotate-12 text-violet-600 dark:text-violet-300" />
          <div className="flex flex-wrap items-center gap-5">
            <img
              src={user.avatar_url}
              alt=""
              className="size-24 -rotate-3 rounded-[1.75rem] border-4 border-slate-900 bg-white shadow-[5px_5px_0_0_currentColor] dark:border-white md:size-32"
            />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em]">
                {user.type === "Organization" ? <Building2 className="size-4" /> : <UserRound className="size-4" />}
                {user.type} field guide
              </p>
              <h1 className="mt-2 truncate text-4xl font-black tracking-tight md:text-6xl">
                {user.name ?? user.login}
              </h1>
              <p className="mt-2 text-sm font-bold opacity-65">@{user.login}</p>
              <p className="mt-3 max-w-3xl text-sm leading-6 opacity-75 md:text-base">
                {user.bio ?? "A public GitHub portfolio ready to explore"}
              </p>
            </div>
            <a
              href={user.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border-2 border-slate-900 bg-white/80 px-4 py-3 text-sm font-black shadow-[3px_3px_0_0_currentColor] dark:border-white dark:bg-slate-950/60"
            >
              GitHub <ExternalLink className="ms-1 inline size-4" />
            </a>
          </div>
        </header>

        <section className="rounded-[2rem] border-2 bg-amber-50 p-3 shadow-[6px_6px_0_0_currentColor] dark:bg-amber-950/20 md:p-4">
          <p className="mb-3 px-1 text-sm font-black">Choose a profile play mode</p>
          <div role="tablist" aria-label="Profile tools" className="grid gap-3 md:grid-cols-3">
            {tabs.map(({ id, label, detail, icon: Icon, colour }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`flex min-h-20 items-center gap-3 rounded-2xl border-2 p-3 text-left text-slate-950 transition hover:-translate-y-1 hover:rotate-1 ${colour} ${tab === id ? "-rotate-1 shadow-[5px_5px_0_0_currentColor] ring-2 ring-foreground" : ""}`}
              >
                <span className="grid size-11 place-items-center rounded-xl border-2 bg-white/80 shadow-[2px_2px_0_0_currentColor]">
                  <Icon className="size-5" />
                </span>
                <span>
                  <strong className="block text-sm font-black">{label}</strong>
                  <span className="mt-0.5 block text-xs opacity-70">{detail}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        {tab === "deck" && <ProfileDeck user={user} repos={repos} />}
        {tab === "readme" && <ProfileStudio user={user} repos={repos} />}
        {tab === "overview" && (
          <div className="space-y-6">
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Originality",
                  value: `${analysis.originality}%`,
                  detail: `${analysis.originals.length} original, active public projects`,
                  colour: "border-sky-500 bg-sky-100",
                },
                {
                  label: "Fresh projects",
                  value: String(analysis.active),
                  detail: "Updated in the last 90 days",
                  colour: "border-emerald-500 bg-emerald-100",
                },
                {
                  label: "Stack breadth",
                  value: String(analysis.languages.length),
                  detail:
                    analysis.languages
                      .slice(0, 3)
                      .map(([name]) => name)
                      .join(" · ") || "No language data",
                  colour: "border-violet-500 bg-violet-100",
                },
                {
                  label: "Project pull",
                  value: String(analysis.stars),
                  detail: "Stars earned by original active work",
                  colour: "border-amber-500 bg-amber-100",
                },
              ].map((card, index) => (
                <article
                  key={card.label}
                  className={`min-h-48 rounded-[1.75rem] border-2 p-5 text-slate-950 shadow-[6px_6px_0_0_currentColor] transition hover:-translate-y-1 hover:-rotate-1 ${card.colour}`}
                >
                  <span className="text-[10px] font-black uppercase tracking-widest">Signal #{index + 1}</span>
                  <h2 className="mt-4 text-sm font-black">{card.label}</h2>
                  <strong className="mt-1 block text-5xl font-black tracking-tighter">{card.value}</strong>
                  <p className="mt-3 text-xs opacity-70">{card.detail}</p>
                </article>
              ))}
            </section>

            <section className="grid gap-5 xl:grid-cols-[0.65fr_1.35fr]">
              <div className="rounded-[2rem] border-2 bg-violet-50 p-5 shadow-[6px_6px_0_0_currentColor] dark:bg-violet-950/20">
                <div className="flex items-center gap-3">
                  <Trophy className="size-6 text-amber-500" />
                  <h2 className="text-2xl font-black">Trophy cabinet</h2>
                </div>
                <div className="mt-5 space-y-3">
                  {[
                    {
                      name: "Original maker",
                      unlocked: analysis.originality >= 70,
                      detail: "At least 70% original active projects",
                    },
                    {
                      name: "Polyglot crafter",
                      unlocked: analysis.languages.length >= 4,
                      detail: "Four or more portfolio languages",
                    },
                    {
                      name: "Fresh shipper",
                      unlocked: analysis.active >= 3,
                      detail: "Three projects active in 90 days",
                    },
                    {
                      name: "Community magnet",
                      unlocked: analysis.stars >= 25,
                      detail: "25 stars across original work",
                    },
                  ].map((trophy) => (
                    <article
                      key={trophy.name}
                      className={`rounded-2xl border-2 p-4 ${trophy.unlocked ? "border-amber-500 bg-amber-100 text-amber-950" : "border-dashed bg-muted/30 opacity-55"}`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-full border-2 bg-white">
                          <Trophy className="size-5" />
                        </span>
                        <span>
                          <strong className="block text-sm">{trophy.name}</strong>
                          <span className="text-xs opacity-70">{trophy.detail}</span>
                        </span>
                      </span>
                    </article>
                  ))}
                </div>
              </div>
              <div className="rounded-[2rem] border-2 bg-background p-5 shadow-[6px_6px_0_0_currentColor]">
                <div className="flex items-center gap-3">
                  <Star className="size-6 text-rose-500" />
                  <h2 className="text-2xl font-black">Project constellation</h2>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">Original public work, ordered by recent activity</p>
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {analysis.originals.slice(0, 10).map((repo, index) => (
                    <Link
                      key={repo.fullName}
                      to="/$"
                      params={{ _splat: repo.fullName }}
                      className={`rounded-2xl border-2 p-4 transition hover:-translate-y-1 hover:shadow-[3px_3px_0_0_currentColor] ${index % 3 === 0 ? "bg-sky-50" : index % 3 === 1 ? "bg-rose-50" : "bg-amber-50"}`}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <strong className="truncate text-base">{repo.name}</strong>
                        <span className="rounded-full border px-2 py-0.5 text-[10px] font-black">★ {repo.stars}</span>
                      </span>
                      <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                        {repo.description ?? "No description"}
                      </p>
                      <span className="mt-3 block text-[10px] font-black uppercase tracking-wider">
                        {repo.language ?? "Mixed stack"}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
