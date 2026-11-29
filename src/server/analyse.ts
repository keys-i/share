import type { ArchitectureFile } from "../lib/arch.ts";
import { createReport, type ReportInput } from "../lib/report.ts";
import type { SecurityFile } from "../lib/security.ts";
import type { CommitHistoryEntry, TreeNode } from "../lib/types/github.ts";

const maxBodyBytes = 4_000_000;
const responseHeaders = {
  "Cache-Control": "no-store",
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};

function reject(status: number, message: string): never {
  throw Response.json({ message }, { status, headers: responseHeaders });
}

function text(value: unknown, maximum: number): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= maximum;
}

async function readBody(request: Request) {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBodyBytes) reject(413, "Analysis input is too large");
  if (!request.body) reject(400, "Analysis input is required");

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  const chunks: string[] = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBodyBytes) {
      await reader.cancel();
      reject(413, "Analysis input is too large");
    }
    chunks.push(decoder.decode(value, { stream: true }));
  }
  chunks.push(decoder.decode());
  try {
    return JSON.parse(chunks.join("")) as unknown;
  } catch {
    reject(400, "Analysis input must be valid JSON");
  }
}

function validateTree(value: unknown): asserts value is TreeNode[] {
  if (!Array.isArray(value)) reject(400, "Repository tree is invalid");
  const pending: unknown[] = [...value];
  let count = 0;
  while (pending.length) {
    const candidate = pending.pop();
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
      reject(400, "Repository tree is invalid");
    const node = candidate as Record<string, unknown>;
    count += 1;
    if (count > 5_000) reject(413, "Repository tree is too large");
    if (!text(node.path, 500) || !text(node.name, 200) || !text(node.sha, 100))
      reject(400, "Repository tree is invalid");
    if (node.type !== "blob" && node.type !== "tree") reject(400, "Repository tree is invalid");
    if (node.size !== undefined && (!Number.isSafeInteger(node.size) || Number(node.size) < 0))
      reject(400, "Repository tree is invalid");
    if (node.children !== undefined) {
      if (!Array.isArray(node.children)) reject(400, "Repository tree is invalid");
      pending.push(...node.children);
    }
  }
}

function validateLanguages(value: unknown): asserts value is Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) reject(400, "Languages are invalid");
  const entries = Object.entries(value);
  if (entries.length > 100) reject(413, "Too many languages");
  for (const [name, bytes] of entries)
    if (!text(name, 100) || !Number.isFinite(bytes) || bytes < 0) reject(400, "Languages are invalid");
}

function validateCommits(value: unknown): asserts value is CommitHistoryEntry[] {
  if (!Array.isArray(value) || value.length > 100) reject(400, "Commit sample is invalid");
  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
      reject(400, "Commit sample is invalid");
    const commit = candidate as Record<string, unknown>;
    if (
      !text(commit.sha, 100) ||
      !text(commit.message, 10_000) ||
      !text(commit.author, 300) ||
      !text(commit.date, 100) ||
      !Number.isFinite(Date.parse(String(commit.date)))
    )
      reject(400, "Commit sample is invalid");
  }
}

function validateSecurityFiles(value: unknown): asserts value is SecurityFile[] {
  if (!Array.isArray(value) || value.length > 16) reject(400, "Security files are invalid");
  let total = 0;
  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
      reject(400, "Security files are invalid");
    const file = candidate as Record<string, unknown>;
    if (!text(file.path, 500) || typeof file.content !== "string" || file.content.length > 200_000)
      reject(400, "Security files are invalid");
    total += file.content.length;
  }
  if (total > 1_500_000) reject(413, "Security files are too large");
}

function validateArchitectureFiles(value: unknown): asserts value is ArchitectureFile[] {
  if (!Array.isArray(value) || value.length > 12) reject(400, "Architecture files are invalid");
  let total = 0;
  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
      reject(400, "Architecture files are invalid");
    const file = candidate as Record<string, unknown>;
    if (!text(file.path, 500) || typeof file.content !== "string" || file.content.length > 100_000)
      reject(400, "Architecture files are invalid");
    total += file.content.length;
  }
  if (total > 1_200_000) reject(413, "Architecture files are too large");
}

async function parseInput(request: Request): Promise<ReportInput> {
  const value = await readBody(request);
  if (!value || typeof value !== "object" || Array.isArray(value)) reject(400, "Analysis input is invalid");
  const input = value as Record<string, unknown>;
  if (
    !text(input.repository, 140) ||
    !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?\/(?!\.{1,2}$)[\w.-]{1,100}$/i.test(input.repository)
  )
    reject(400, "Repository name is invalid");
  validateTree(input.tree);
  validateLanguages(input.languages);
  validateCommits(input.commits);
  validateSecurityFiles(input.securityFiles);
  validateArchitectureFiles(input.architectureFiles);
  return {
    repository: input.repository,
    tree: input.tree,
    languages: input.languages,
    commits: input.commits,
    securityFiles: input.securityFiles,
    architectureFiles: input.architectureFiles,
  };
}

export async function analyseRequest(request: Request) {
  const input = await parseInput(request);
  return Response.json(createReport(input), { headers: responseHeaders });
}
