import { describe, expect, it, vi, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

vi.mock("@termix-ssh/plugin-sdk/ui", () => ({
  isElectron: () => true,
  SettingRow: ({
    label,
    children,
  }: {
    label: string;
    children: React.ReactNode;
  }) => (
    <label>
      {label}
      {children}
    </label>
  ),
  FakeSwitch: ({
    checked,
    onChange,
  }: {
    checked: boolean;
    onChange: (next: boolean) => void;
  }) => (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
  ),
}));
vi.mock("@termix-ssh/plugin-sdk/frontend", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

import { DesktopAppSettings } from "../../../src/frontend/sidebar/DesktopAppSettings";

afterEach(() => {
  delete (window as { electronAPI?: unknown }).electronAPI;
});

describe("DesktopAppSettings", () => {
  it("saves the hardware acceleration switch", async () => {
    const invoke = vi.fn(async (channel: string) =>
      channel === "get-desktop-settings"
        ? { closeToTray: true, hardwareAcceleration: true }
        : { success: true },
    );
    (window as { electronAPI?: unknown }).electronAPI = { invoke };
    render(<DesktopAppSettings />);
    const gpu = await screen.findByLabelText(
      "newUi.sidebar.userProfile.hardwareAcceleration",
    );
    expect((gpu as HTMLInputElement).checked).toBe(true);
    fireEvent.click(gpu);
    await waitFor(() =>
      expect(invoke).toHaveBeenCalledWith("save-desktop-settings", {
        hardwareAcceleration: false,
      }),
    );
  });
});
