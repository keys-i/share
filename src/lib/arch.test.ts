import { describe, expect, it } from "vitest";
import { buildSystemMap } from "./arch";
import type { TreeNode } from "./types/github";

const file = (path: string): TreeNode => ({ name: path.split("/").at(-1) ?? path, path, type: "blob", sha: path });
const folder = (path: string, children: TreeNode[] = []): TreeNode => ({
  name: path.split("/").at(-1) ?? path,
  path,
  type: "tree",
  sha: path,
  children,
});

describe("buildSystemMap", () => {
  it("maps concrete repository neighbourhoods into a change flow", () => {
    const map = buildSystemMap([
      folder("src", [
        folder("src/routes", [file("src/routes/login.ts")]),
        folder("src/lib", [file("src/lib/token.ts")]),
        folder("src/domain", [file("src/domain/account.ts")]),
        folder("src/integrations", [file("src/integrations/events.ts")]),
        folder("src/db", [file("src/db/schema.ts")]),
        file("src/main.ts"),
      ]),
      folder("tests", [file("tests/login.test.ts")]),
      folder(".github", [folder(".github/workflows", [file(".github/workflows/release.yml")])]),
    ]);

    expect(map.zones.map(({ id }) => id)).toEqual([
      "entry",
      "transport",
      "core",
      "domain",
      "integration",
      "data",
      "quality",
      "delivery",
    ]);
    expect(map.zones.find(({ id }) => id === "entry")?.items.map(({ path }) => path)).toEqual(["src/main.ts"]);
    expect(map.zones.find(({ id }) => id === "transport")?.items.map(({ path }) => path)).toEqual(["src/routes"]);
    expect(map.entryPoints.map(({ path }) => path)).toEqual(["src/main.ts"]);
    expect(map.boundaries.map(({ path }) => path)).toContain("src/routes/login.ts");
  });

  it("keeps an unconventional top-level module visible as product logic", () => {
    const map = buildSystemMap([folder("engine", [file("engine/run.rs")])]);
    expect(map.zones).toEqual([
      expect.objectContaining({ id: "core", items: [expect.objectContaining({ path: "engine" })] }),
    ]);
  });
});
