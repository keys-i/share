import { useId } from "react";
import type { LocaleContent } from "@/lib/localization";

export function InsightPreview({ text }: { text: LocaleContent["text"] }) {
  const titleId = useId();
  const rows = [
    { key: "map", title: text.architecture, description: text.architectureDescription },
    { key: "P-Q-D-K-F-B", title: text.repositoryDna, description: text.repositoryDnaDescription },
    { key: "README.md", title: text.readmeStudio, description: text.readmeStudioDescription },
  ];

  return (
    <aside className="share-repo-preview" aria-labelledby={titleId}>
      <header className="share-repo-bar">
        <span className="share-repo-status" aria-hidden="true" />
        <code dir="ltr">owner/repository</code>
        <span className="share-repo-origin">public API</span>
      </header>
      <div className="share-repo-body">
        <h3 id={titleId}>{text.previewTitle}</h3>
        <p>{text.previewIntro}</p>
        <ol className="share-repo-tree">
          {rows.map(({ key, title, description }) => (
            <li key={key}>
              <code className="share-tree-key" dir="ltr">
                {key}
              </code>
              <div>
                <h4>{title}</h4>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
