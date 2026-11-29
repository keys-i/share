import Markdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { decodeContent, resolveRelativeUrl } from "@/lib/file-utils";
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

  return (
    <div className="markdown-body max-w-none p-6 md:p-8">
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          [rehypeRaw],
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
        }}
      >
        {decodedContent}
      </Markdown>
    </div>
  );
}
