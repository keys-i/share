import Markdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { decodeContent, resolveRelativeUrl } from "@/lib/file-utils";
import { extractMarkdownHeadings, rehypeHeadingIds } from "@/lib/markdown";
import type { FileContent } from "@/lib/types/github";

interface MarkdownViewerProps {
  file: FileContent;
  owner: string;
  repo: string;
  branch: string;
}

function resolveMarkdownLink(href: string, filePath: string, owner: string, repo: string, branch: string) {
  if (!href || href.startsWith("#") || /^(?:https?:|mailto:|tel:)/i.test(href)) return href;
  const base = new URL(filePath, "https://share.invalid/");
  const resolved = new URL(href, base);
  const path = resolved.pathname.split("/").filter(Boolean).map(encodeURIComponent).join("/");
  return `/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/blob/${encodeURIComponent(branch)}/${path}${resolved.search}${resolved.hash}`;
}

export function MarkdownViewer({ file, owner, repo, branch }: MarkdownViewerProps) {
  const decodedContent = decodeContent(file.content, file.encoding);
  const headings = file.name.toLowerCase() === "readme.md" ? extractMarkdownHeadings(decodedContent) : [];

  return (
    <div className="mx-auto grid max-w-[1280px] gap-8 p-5 md:p-8 xl:grid-cols-[minmax(0,1fr)_15rem]">
      <article className="markdown-body min-w-0 max-w-none">
        <Markdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[
            [rehypeRaw],
            [rehypeHeadingIds],
            [
              rehypeSanitize,
              {
                ...defaultSchema,
                attributes: {
                  ...defaultSchema.attributes,
                  a: [...(defaultSchema.attributes?.a || []), "href", "title", "target", "rel"],
                  img: [...(defaultSchema.attributes?.img || []), "src", "alt", "title", "width", "height"],
                  code: [...(defaultSchema.attributes?.code || []), "className"],
                  span: [...(defaultSchema.attributes?.span || []), "className"],
                  div: [...(defaultSchema.attributes?.div || []), "className"],
                  h1: [...(defaultSchema.attributes?.h1 || []), "id"],
                  h2: [...(defaultSchema.attributes?.h2 || []), "id"],
                  h3: [...(defaultSchema.attributes?.h3 || []), "id"],
                  h4: [...(defaultSchema.attributes?.h4 || []), "id"],
                  h5: [...(defaultSchema.attributes?.h5 || []), "id"],
                  h6: [...(defaultSchema.attributes?.h6 || []), "id"],
                },
                tagNames: [...(defaultSchema.tagNames || []), "img", "details", "summary"],
              },
            ],
          ]}
          components={{
            a({ node, href = "", ...props }) {
              const resolvedHref = resolveMarkdownLink(href, file.path, owner, repo, branch);
              const external = /^(?:https?:|mailto:|tel:)/i.test(resolvedHref);
              return <a {...props} href={resolvedHref} rel={external ? "noopener noreferrer" : undefined} />;
            },
            img({ node, src, alt, ...props }) {
              const resolvedSrc = src ? resolveRelativeUrl(src, file.path, owner, repo, branch, file.download_url) : "";
              return <img src={resolvedSrc} alt={alt || ""} {...props} />;
            },
            table({ node, ...props }) {
              return (
                <div className="markdown-table">
                  <table {...props} />
                </div>
              );
            },
            input({ node, type, ...props }) {
              return <input {...props} type={type} disabled={type === "checkbox" || props.disabled} />;
            },
          }}
        >
          {decodedContent}
        </Markdown>
      </article>
      {headings.length > 1 && (
        <aside className="hidden xl:block">
          <nav className="sticky top-6 border-l pl-4" aria-label="README outline">
            <strong className="text-xs font-semibold">On this page</strong>
            <ol className="mt-3 space-y-2 text-xs text-muted-foreground">
              {headings.map((heading) => (
                <li key={heading.id} className={heading.depth === 3 ? "pl-3" : undefined}>
                  <a className="block hover:text-foreground hover:underline" href={`#user-content-${heading.id}`}>
                    {heading.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      )}
    </div>
  );
}
