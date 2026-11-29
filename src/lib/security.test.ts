import { describe, expect, it } from "vitest";
import { analyseSecurity, selectSecurityFiles } from "./security";
import type { TreeNode } from "./types/github";

const node = (path: string, size = 100): TreeNode => ({
  name: path.split("/").at(-1) ?? path,
  path,
  type: "blob",
  sha: path,
  size,
});

describe("analyseSecurity", () => {
  it("reports source-level sinks, workflow risks and dependency hooks with exact evidence", () => {
    const analysis = analyseSecurity(
      [node("src/page.tsx"), node(".github/workflows/check.yml"), node("package.json"), node("package-lock.json")],
      [
        { path: "src/page.tsx", content: "return <div dangerouslySetInnerHTML={{ __html: input }} />" },
        { path: ".github/workflows/check.yml", content: "steps:\n  - uses: actions/checkout@v4" },
        { path: "package.json", content: '{"scripts":{"postinstall":"node setup.js"}}' },
      ],
    );

    expect(analysis.scanCount).toBe(3);
    expect(analysis.findings.find(({ id }) => id === "injection")).toMatchObject({
      status: "watch",
      evidence: [{ path: "src/page.tsx", line: 1 }],
    });
    expect(analysis.findings.find(({ id }) => id === "automation")?.status).toBe("risk");
    expect(analysis.findings.find(({ id }) => id === "dependencies")?.status).toBe("watch");
  });

  it("does not mistake environment templates or public keys for live secrets", () => {
    const analysis = analyseSecurity([node(".env.example"), node("deploy/id_ed25519.pub")]);
    expect(analysis.riskyPaths).toEqual([]);
    expect(analysis.findings.find(({ id }) => id === "secrets")?.status).toBe("watch");
  });
});

describe("selectSecurityFiles", () => {
  it("selects high-signal text files and excludes large or binary files", () => {
    const selected = selectSecurityFiles([
      node("src/page.tsx"),
      node(".github/workflows/check.yml"),
      node("package.json"),
      node("src/photo.png"),
      node("src/server.ts", 300_000),
    ]);

    expect(selected.map(({ path }) => path)).toEqual([".github/workflows/check.yml", "package.json", "src/page.tsx"]);
  });
});
