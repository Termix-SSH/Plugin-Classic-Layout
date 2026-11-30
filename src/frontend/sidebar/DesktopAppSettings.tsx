import { useEffect, useState } from "react";
import { FakeSwitch, SettingRow, isElectron } from "@termix-ssh/plugin-sdk/ui";
import { useTranslation } from "@termix-ssh/plugin-sdk/frontend";
import { toast } from "sonner";

type DesktopBridge = {
  invoke?: (channel: string, ...args: unknown[]) => Promise<unknown>;
};

type Settings = { closeToTray: boolean; hardwareAcceleration: boolean };
type Key = keyof Settings;

function bridge(): DesktopBridge | undefined {
  return (window as { electronAPI?: DesktopBridge }).electronAPI;
}

/** Desktop only: what closing the window does, and GPU use. */
export function DesktopAppSettings() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    if (!isElectron()) return;
    bridge()
      ?.invoke?.("get-desktop-settings")
      .then((saved) => {
        const value = (saved ?? {}) as Partial<Settings>;
        setSettings({
          closeToTray: value.closeToTray !== false,
          hardwareAcceleration: value.hardwareAcceleration !== false,
        });
      })
      .catch(() => setSettings(null));
  }, []);

  if (!isElectron() || settings === null) return null;

  const change = async (key: Key, next: boolean) => {
    setSettings((current) => (current ? { ...current, [key]: next } : current));
    try {
      await bridge()?.invoke?.("save-desktop-settings", { [key]: next });
    } catch {
      setSettings((current) =>
        current ? { ...current, [key]: !next } : current,
      );
      toast.error(t("newUi.sidebar.userProfile.closeToTraySaveFailed"));
    }
  };

  return (
    <>
      <SettingRow
        label={t("newUi.sidebar.userProfile.closeToTray")}
        description={t("newUi.sidebar.userProfile.closeToTrayDesc")}
      >
        <FakeSwitch
          checked={settings.closeToTray}
          onChange={(next) => void change("closeToTray", next)}
        />
      </SettingRow>
      <SettingRow
        label={t("newUi.sidebar.userProfile.hardwareAcceleration")}
        description={t("newUi.sidebar.userProfile.hardwareAccelerationDesc")}
      >
        <FakeSwitch
          checked={settings.hardwareAcceleration}
          onChange={(next) => void change("hardwareAcceleration", next)}
        />
      </SettingRow>
    </>
  );
}
