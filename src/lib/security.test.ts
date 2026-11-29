import { describe, expect, it } from "vitest";
import { analyseSecurity } from "./security";
import type { TreeNode } from "./types/github";

const node = (path: string): TreeNode => ({ name: path.split("/").at(-1) ?? path, path, type: "blob", sha: path });

describe("analyseSecurity", () => {
  it("surfaces risky tracked secrets and concrete control evidence", () => {
    const analysis = analyseSecurity([
      node(".env"),
      node("package-lock.json"),
      node(".github/dependabot.yml"),
      node(".github/workflows/check.yml"),
      node("SECURITY.md"),
      node("CODEOWNERS"),
      node("src/app.test.ts"),
    ]);

    expect(analysis.riskyPaths).toEqual([".env"]);
    expect(analysis.findings.find(({ id }) => id === "dependencies")?.status).toBe("strong");
    expect(analysis.findings.find(({ id }) => id === "response")?.evidence).toEqual(["SECURITY.md"]);
    expect(analysis.cardPower).toBeLessThan(100);
  });

  it("does not mistake environment templates or public keys for live secrets", () => {
    const analysis = analyseSecurity([node(".env.example"), node("deploy/id_ed25519.pub")]);
    expect(analysis.riskyPaths).toEqual([]);
    expect(analysis.findings.find(({ id }) => id === "secrets")?.status).toBe("strong");
  });
});
