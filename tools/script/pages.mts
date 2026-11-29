import { createHash } from "node:crypto";
import { copyFileSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { robotsTxt, sitemapXml } from "@keys-i/seer";
import { JSDOM } from "jsdom";
import { loadEnv } from "vite";
import { domains } from "../config/domains.config.ts";
import { localeMetadata, seerProject } from "../config/seer.config.ts";

const env = loadEnv("production", fileURLToPath(new URL("../config", import.meta.url)), "VITE_");
const api = new URL(process.env.VITE_SHARE_API_ORIGIN || env.VITE_SHARE_API_ORIGIN || `https://${domains.api}`);
if (!["https:", "http:"].includes(api.protocol)) throw new Error("The share API must use HTTP or HTTPS");

for (const [input, output] of [
  ...localeMetadata.map(({ path }) => [`${path.slice(1)}index.html`, `${path.slice(1)}index.html`]),
  ["_shell.html", "404.html"],
]) {
  // Escape serialized route separators before HTML parsing can replace null bytes
  const html = readFileSync(`dist/client/${input}`, "utf8").replaceAll("\0", "\\u0000");
  const dom = new JSDOM(html);
  const { document } = dom.window;
  if (output === "404.html") {
    // Keep share and shortcut URLs out of search indexes before JavaScript runs
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) throw new Error("The app shell is missing its robots policy");
    robots.content = "noindex, nofollow";
    for (const canonical of document.querySelectorAll('link[rel="canonical"]')) canonical.remove();
  }
  const hashes = [...document.scripts].map(
    (script) =>
      `'sha256-${createHash("sha256")
        .update(script.textContent ?? "")
        .digest("base64")}'`,
  );
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${[...new Set(hashes)].join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    `connect-src 'self' https://api.github.com ${api.origin}`,
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `media-src 'self' blob: data: https://raw.githubusercontent.com ${api.origin}`,
    `frame-src blob: ${api.origin}`,
    "object-src 'none'",
    "base-uri 'none'",
    `form-action 'self' ${api.origin}`,
  ].join("; ");
  const charset = document.querySelector<HTMLMetaElement>("meta[charset]");
  if (!charset) throw new Error("The page is missing its character encoding");
  const csp = document.createElement("meta");
  csp.httpEquiv = "Content-Security-Policy";
  csp.content = policy;
  charset.after(csp);
  writeFileSync(`dist/client/${output}`, dom.serialize());
  dom.window.close();
}
unlinkSync("dist/client/_shell.html");
writeFileSync("dist/client/CNAME", `${domains.app}\n`);
writeFileSync("dist/client/.nojekyll", "");
writeFileSync(
  "dist/client/robots.txt",
  robotsTxt(seerProject).replace(
    "Disallow: /",
    `Disallow: /\n${localeMetadata.map(({ path }) => `Allow: ${path}$`).join("\n")}\nAllow: /api/$\nAllow: /assets/\nAllow: /favicon.svg`,
  ),
);
const sitemap = sitemapXml(seerProject);
if (!sitemap.includes("</urlset>")) throw new Error("The generated sitemap is missing its urlset root");
writeFileSync(
  "dist/client/sitemap.xml",
  sitemap.replace("</urlset>", `  <url>\n    <loc>https://${domains.api}/api/</loc>\n  </url>\n</urlset>`),
);
copyFileSync(".github/docs/SELF_HOSTING.md", "dist/client/self-hosting.md");
copyFileSync("LICENSE", "dist/client/LICENSE");
