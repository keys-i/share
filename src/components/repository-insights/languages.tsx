import { Code2 } from "lucide-react";

const dateFormatter = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" });

export interface LanguageRow {
  name: string;
  bytes: number;
  percentage: number;
}

export function LanguagePanel({ languages, lastCommit }: { languages: LanguageRow[]; lastCommit?: string }) {
  return (
    <div className="rounded-2xl border bg-background p-4 shadow-sm md:p-6">
      <div className="mb-5 flex items-center gap-2">
        <Code2 className="size-5" />
        <h2 className="text-xl font-bold">Language mix</h2>
      </div>
      <div className="space-y-4">
        {languages.length ? (
          languages.map((language) => (
            <div key={language.name}>
              <div className="mb-1 flex justify-between gap-3 text-sm">
                <span className="font-medium">{language.name}</span>
                <span className="tabular-nums text-muted-foreground">{language.percentage.toFixed(1)}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${language.percentage}%` }} />
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">GitHub did not report language data</p>
        )}
      </div>
      {lastCommit && (
        <p className="mt-6 border-t pt-4 text-xs text-muted-foreground">
          Latest sampled commit: {dateFormatter.format(new Date(lastCommit))}
        </p>
      )}
    </div>
  );
}
