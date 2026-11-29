import type { RepoReport, ReportInput } from "./report";
import { SHARE_API_ORIGIN } from "./shares";

export async function getReport(input: ReportInput): Promise<RepoReport> {
  const response = await fetch(`${SHARE_API_ORIGIN}/api/analyse`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(input),
    credentials: "omit",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(error?.message || "Repository analysis is unavailable");
  }
  return (await response.json()) as RepoReport;
}
