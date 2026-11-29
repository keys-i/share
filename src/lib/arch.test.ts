import { describe, expect, it } from "vitest";
import { buildSystemMap, selectArchitectureFiles } from "./arch";
import type { TreeNode } from "./types/github";

const file = (path: string, size = 100): TreeNode => ({
  name: path.split("/").at(-1) ?? path,
  path,
  type: "blob",
  sha: path,
  size,
});
const folder = (path: string, children: TreeNode[] = []): TreeNode => ({
  name: path.split("/").at(-1) ?? path,
  path,
  type: "tree",
  sha: path,
  children,
});

const tree = [
  folder("src", [
    folder("src/routes", [file("src/routes/login.ts")]),
    folder("src/lib", [file("src/lib/token.ts")]),
    folder("src/domain", [file("src/domain/account.ts")]),
    folder("src/db", [file("src/db/schema.ts")]),
    file("src/main.ts"),
  ]),
  folder("tests", [file("tests/login.test.ts")]),
  folder(".github", [folder(".github/workflows", [file(".github/workflows/release.yml")])]),
];

describe("buildSystemMap", () => {
  it("builds nested components and evidence-backed import edges", () => {
    const map = buildSystemMap(tree, [
      { path: "src/main.ts", content: 'import "./routes/login";' },
      { path: "src/routes/login.ts", content: 'import { token } from "../lib/token";' },
      { path: "src/lib/token.ts", content: 'import type { Account } from "../domain/account";' },
      { path: "src/domain/account.ts", content: "export type Account = { id: string };" },
    ]);

    expect(map.graph.containers.map(({ id }) => id)).toContain("src");
    expect(map.graph.components.map(({ id }) => id)).toEqual(
      expect.arrayContaining(["src/routes", "src/lib", "src/domain", "src/main.ts"]),
    );
    expect(map.graph.modules).toHaveLength(4);
    expect(map.graph.componentEdges).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ from: "src/routes", to: "src/lib", count: 1 }),
        expect.objectContaining({ from: "src/lib", to: "src/domain", count: 1 }),
      ]),
    );
    expect(map.entryPoints.map(({ path }) => path)).toContain("src/main.ts");
    expect(map.boundaries.map(({ path }) => path)).toContain("src/routes/login.ts");
  });

  it("selects bounded production source instead of generated and test files", () => {
    const selected = selectArchitectureFiles([
      folder("src", [file("src/main.ts"), file("src/feature.ts"), file("src/feature.test.ts")]),
      folder("dist", [file("dist/bundle.js")]),
    ]);
    expect(selected.map(({ path }) => path)).toEqual(["src/main.ts", "src/feature.ts"]);
  });

  it("keeps an unconventional top-level module visible", () => {
    const map = buildSystemMap([folder("engine", [file("engine/run.rs")])]);
    expect(map.graph.containers).toEqual([expect.objectContaining({ id: "engine" })]);
  });
});
