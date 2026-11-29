import { describe, expect, it } from "vitest";
import { parseProfilePath, parseRepoPath } from "./route-utils";

describe("parseRepoPath", () => {
  it("leaves the branch unset so the repository default can be used", () => {
    const result = parseRepoPath("owner/repo");
    expect(result).not.toBeNull();
    expect(result?.owner).toBe("owner");
    expect(result?.repo).toBe("repo");
    expect(result?.viewType).toBe("tree");
    expect(result?.branch).toBe("");
    expect(result?.path).toBe("");
  });

  it("should parse with view type", () => {
    const result = parseRepoPath("owner/repo/tree");
    expect(result?.viewType).toBe("tree");

    const blobResult = parseRepoPath("owner/repo/blob");
    expect(blobResult?.viewType).toBe("blob");

    const commitsResult = parseRepoPath("owner/repo/commits");
    expect(commitsResult?.viewType).toBe("commits");

    const insightsResult = parseRepoPath("owner/repo/insights");
    expect(insightsResult?.viewType).toBe("insights");
  });

  it("should parse with branch", () => {
    const result = parseRepoPath("owner/repo/tree/develop");
    expect(result?.branch).toBe("develop");
    expect(result?.path).toBe("");
  });

  it("should parse with path", () => {
    const result = parseRepoPath("owner/repo/blob/main/src/index.ts");
    expect(result?.viewType).toBe("blob");
    expect(result?.branch).toBe("main");
    expect(result?.path).toBe("src/index.ts");
  });

  it("should parse nested paths", () => {
    const result = parseRepoPath("owner/repo/tree/main/src/components/ui");
    expect(result?.path).toBe("src/components/ui");
  });

  it("should handle leading slashes", () => {
    const result = parseRepoPath("/owner/repo/tree/main");
    expect(result?.owner).toBe("owner");
    expect(result?.repo).toBe("repo");
  });

  it("should return null for invalid paths", () => {
    expect(parseRepoPath("")).toBeNull();
    expect(parseRepoPath("owner")).toBeNull();
    expect(parseRepoPath("/")).toBeNull();
  });

  it("should return null for invalid view type", () => {
    expect(parseRepoPath("owner/repo/invalid")).toBeNull();
    expect(parseRepoPath("owner/repo/pull")).toBeNull();
  });

  it("should handle complex branch names", () => {
    const result = parseRepoPath("owner/repo/tree/feature/my-feature");
    // Note: branch name would be "feature" and path would be "my-feature"
    // This is a limitation of the current parsing logic
    expect(result?.branch).toBe("feature");
    expect(result?.path).toBe("my-feature");
  });

  it("should default to tree view type when not specified", () => {
    // When only owner/repo is provided, defaults are applied
    const result = parseRepoPath("owner/repo");
    expect(result?.viewType).toBe("tree");
  });
});

describe("parseProfilePath", () => {
  it("accepts one GitHub account segment", () => {
    expect(parseProfilePath("keys-i")).toBe("keys-i");
    expect(parseProfilePath("/github/")).toBe("github");
  });

  it("rejects repository and internal paths", () => {
    expect(parseProfilePath("keys-i/share")).toBeNull();
    expect(parseProfilePath("api")).toBeNull();
    expect(parseProfilePath("__shell")).toBeNull();
    expect(parseProfilePath("")).toBeNull();
  });
});
