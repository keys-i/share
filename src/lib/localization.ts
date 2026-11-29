import { defaultLocale, type LocaleContent, locales } from "virtual:share-locales";
export { defaultLocale, locales };
export type { LocaleContent } from "virtual:share-locales";

const localeLoaders = import.meta.glob<LocaleContent["text"]>("../../tools/config/locales/*.json", {
  import: "ui",
});

export function localeForPath(path: string) {
  return locales.find((locale) => locale.path.replace(/\/$/, "") === path.replace(/\/$/, ""));
}

export function loadLocale(locale: string): Promise<LocaleContent> {
  const entry = locales.find((candidate) => candidate.locale === locale);
  if (!entry) throw new Error(`Unknown locale: ${locale}`);
  const loader = localeLoaders[`../../tools/config/locales/${entry.locale}.json`];
  if (!loader) throw new Error(`Missing locale catalog: ${entry.locale}`);
  return loader().then((text) => ({ locale: entry.locale, text }));
}

export function languageHref(path: string, repository: string, shareLink: string) {
  const fragment = new URLSearchParams();
  if (shareLink) fragment.set("share", new URL(shareLink).pathname);
  else if (repository) fragment.set("repo", repository);
  return `${path}${fragment.size ? `#${fragment}` : ""}`;
}
