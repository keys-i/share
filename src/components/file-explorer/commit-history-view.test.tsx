import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CommitHistoryView } from "./commit-history-view";

describe("CommitHistoryView", () => {
  it("opens the repository snapshot for a selected commit", () => {
    const onOpenCommit = vi.fn();

    render(
      <CommitHistoryView
        history={{
          commits: [
            {
              sha: "1234567890abcdef",
              message: "Add architecture map",
              author: "Test User",
              date: "2024-06-15T10:00:00Z",
            },
          ],
          totalCount: 1,
          hasMore: false,
        }}
        path="src/app.tsx"
        branch="main"
        repoName="share"
        onOpenCommit={onOpenCommit}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "View code at this commit" }));

    expect(onOpenCommit).toHaveBeenCalledOnce();
    expect(onOpenCommit).toHaveBeenCalledWith("1234567890abcdef");
  });
});
