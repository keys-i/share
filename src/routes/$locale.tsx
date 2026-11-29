import { createFileRoute, notFound } from "@tanstack/react-router";
import { LandingPage } from "@/components/landing-page";
import { ProfileView } from "@/components/profile";
import { loadLocale, localeForPath } from "@/lib/localization";
import { parseProfilePath } from "@/lib/route-utils";

export const Route = createFileRoute("/$locale")({
  wrapInSuspense: true,
  pendingMs: Infinity,
  loader: async ({ params }) => {
    const locale = localeForPath(`/${params.locale}/`);
    if (locale) return { kind: "locale" as const, content: await loadLocale(locale.locale) };
    const profile = parseProfilePath(params.locale);
    if (!profile) throw notFound({ routeId: "/$locale" });
    return { kind: "profile" as const, profile };
  },
  component: () => {
    const data = Route.useLoaderData();
    if (data.kind === "profile") return <ProfileView username={data.profile} />;
    return <LandingPage key={data.content.locale} content={data.content} />;
  },
});
