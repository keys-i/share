type MarkdownHeading = { depth: 2 | 3; text: string; id: string };
type HastNode = {
  type?: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

export function markdownSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function uniqueSlug(value: string, counts: Map<string, number>) {
  const base = markdownSlug(value) || "section";
  const count = counts.get(base) ?? 0;
  counts.set(base, count + 1);
  return count ? `${base}-${count}` : base;
}

export function extractMarkdownHeadings(source: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  const counts = new Map<string, number>();
  let fenced = false;
  for (const line of source.split(/\r?\n/)) {
    if (/^\s*```/.test(line) || /^\s*~~~/.test(line)) {
      fenced = !fenced;
      continue;
    }
    if (fenced) continue;
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const text = match[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_`~]/g, "")
      .trim();
    if (text) headings.push({ depth: match[1].length as 2 | 3, text, id: uniqueSlug(text, counts) });
  }
  return headings;
}

function nodeText(node: HastNode): string {
  if (node.type === "text") return node.value ?? "";
  return node.children?.map(nodeText).join("") ?? "";
}

/** Add GitHub-compatible, duplicate-safe heading IDs before sanitisation */
export function rehypeHeadingIds() {
  return (tree: HastNode) => {
    const counts = new Map<string, number>();
    const pending = [...(tree.children ?? [])];
    for (let index = 0; index < pending.length; index += 1) {
      const node = pending[index];
      if (/^h[1-6]$/.test(node.tagName ?? "")) {
        node.properties ??= {};
        node.properties.id = uniqueSlug(nodeText(node), counts);
      }
      if (node.children) pending.push(...node.children);
    }
  };
}
