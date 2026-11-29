import { Dna, Network, WandSparkles } from "lucide-react";
import { useId } from "react";
import type { LocaleContent } from "@/lib/localization";

export function InsightPreview({ text }: { text: LocaleContent["text"] }) {
  const titleId = useId();
  const signals = [
    {
      title: text.architecture,
      description: text.architectureDescription,
      code: "MAP",
      icon: Network,
    },
    {
      title: text.repositoryDna,
      description: text.repositoryDnaDescription,
      code: "P-Q-D-K-F-B",
      icon: Dna,
    },
    {
      title: text.readmeStudio,
      description: text.readmeStudioDescription,
      code: "README",
      icon: WandSparkles,
    },
  ];

  return (
    <aside className="share-insight-preview" aria-labelledby={titleId}>
      <div className="share-preview-heading">
        <span className="share-preview-spark" aria-hidden="true">
          <WandSparkles />
        </span>
        <div>
          <h3 id={titleId}>{text.previewTitle}</h3>
          <p>{text.previewIntro}</p>
        </div>
      </div>
      <div className="share-preview-list">
        {signals.map(({ title, description, code, icon: Icon }) => (
          <article key={code}>
            <span className="share-preview-icon" aria-hidden="true">
              <Icon />
            </span>
            <div>
              <h4>{title}</h4>
              <p>{description}</p>
            </div>
            <code dir="ltr">{code}</code>
          </article>
        ))}
      </div>
    </aside>
  );
}
