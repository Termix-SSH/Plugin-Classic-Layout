import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminUsersSection } from "../../../src/frontend/sidebar/AdminManagementSections";

vi.mock("@termix-ssh/plugin-sdk/frontend", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

afterEach(cleanup);

function renderUsers(onStatusChange?: () => void) {
  const onSearchChange = vi.fn();
  render(
    <AdminUsersSection
      open
      onToggle={vi.fn()}
      users={[]}
      setUsers={vi.fn()}
      loadUsers={vi.fn()}
      setCreateUserOpen={vi.fn()}
      setEditUserTarget={vi.fn()}
      setEditUserOpen={vi.fn()}
      setLinkAccountTarget={vi.fn()}
      setLinkAccountOpen={vi.fn()}
      setUnlinkAccountTarget={vi.fn()}
      setUnlinkAccountOpen={vi.fn()}
      onManageUser={vi.fn()}
      search=""
      onSearchChange={onSearchChange}
      page={0}
      pageSize={25}
      total={0}
      onPageChange={vi.fn()}
      onStatusChange={onStatusChange}
    />,
  );
  return onSearchChange;
}

describe("user filters", () => {
  it("lets the account filter wrap instead of taking the search field's width", () => {
    renderUsers(vi.fn());
    const filter = screen.getByRole("button", {
      name: "admin.userStatusFilter",
    });
    expect(filter.classList).not.toContain("w-full");
    expect(filter.parentElement?.classList).toContain("flex-wrap");
    expect(
      filter.parentElement?.contains(
        screen.getByPlaceholderText("admin.searchUsers"),
      ),
    ).toBe(true);
  });

  it("still searches on cores without a status filter", () => {
    const onSearchChange = renderUsers();
    expect(screen.queryByLabelText("admin.userStatusFilter")).toBeNull();
    fireEvent.change(screen.getByPlaceholderText("admin.searchUsers"), {
      target: { value: "bob" },
    });
    expect(onSearchChange).toHaveBeenCalledWith("bob");
  });
});
