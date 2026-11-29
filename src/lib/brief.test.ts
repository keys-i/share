import { describe, expect, it } from "vitest";
import { buildRepositoryBrief } from "./brief";
import type { TreeNode } from "./types/github";

const file = (path: string): TreeNode => ({ name: path.split("/").at(-1) ?? path, path, type: "blob", sha: path });
const folder = (path: string, children: TreeNode[]): TreeNode => ({
  name: path.split("/").at(-1) ?? path,
  path,
  type: "tree",
  sha: path,
  children,
});

describe("buildRepositoryBrief", () => {
  it("builds an evidence-backed contributor route and action queue", () => {
    const brief = buildRepositoryBrief([
      file("README.md"),
      file("package.json"),
      file("SECURITY.md"),
      folder("src", [file("src/index.ts"), file("src/api/session.ts"), file("src/routes/login.ts")]),
      folder("tests", [file("tests/app.test.ts")]),
      folder(".github", [folder(".github/workflows", [file(".github/workflows/release.yml")])]),
    ]);

    expect(brief.route.map(({ path }) => path)).toEqual([
      "README.md",
      "package.json",
      "src/index.ts",
      "tests/app.test.ts",
      ".github/workflows/release.yml",
    ]);
    expect(brief.findings.find(({ id }) => id === "coverage")).toMatchObject({ priority: "act" });
    expect(brief.findings.find(({ id }) => id === "boundaries")?.evidence.map(({ path }) => path)).toEqual([
      "src/api/session.ts",
      "src/routes/login.ts",
    ]);
    expect(brief.findings.find(({ id }) => id === "delivery")?.action).toContain("least-privilege");
  });

  it("distinguishes nearby tests from external test paths without claiming coverage", () => {
    const brief = buildRepositoryBrief([
      folder("src", [file("src/index.ts"), file("src/index.test.ts")]),
      file("README.md"),
      file("CONTRIBUTING.md"),
      file("SECURITY.md"),
      file("CODEOWNERS"),
    ]);

    expect(brief.findings.find(({ id }) => id === "coverage")).toMatchObject({ priority: "ready" });
    expect(brief.findings.find(({ id }) => id === "handoff")).toMatchObject({ priority: "ready" });
  });
});
