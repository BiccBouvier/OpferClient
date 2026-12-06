"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { exit } from "@tauri-apps/plugin-process";
import { useTranslation } from "react-i18next";

import { NavigationHistory } from "../ui/NavigationHistory";
import CustomMediaBackground from "../effects/CustomMediaBackground";
import * as ConfigService from "../../services/launcher-config-service";
import { closeClipEditorThen } from "../../services/clip-service";
import { ProfileWizardV2Modal } from "../modals/ProfileWizardV2Modal";
import { ProfileSettingsModal } from "../modals/ProfileSettingsModal";
import { SettingsModal } from "../modals/SettingsModal";
import { ProfileDuplicateModal } from "../modals/ProfileDuplicateModal";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { MinecraftAccountManager } from "../account/MinecraftAccountManager";
import { RunningInstancesIndicator } from "../process/RunningInstancesIndicator";
import { PlayerHead } from "../common/PlayerHead";
import { useMinecraftAuthStore } from "../../store/minecraft-auth-store";
import { useSettingsModalStore } from "../../store/settings-modal-store";
import { OcIcon, OcWordmark } from "../opferclient/OcIcon";

/*
 * Opferclient: Grundgerüst im OpferChat-Stil.
 * Links eine Seitenleiste wie die Chatliste (Schriftzug oben, Einträge mit Symbol-Kachel,
 * ausgewählt = gelber Textmarker-Hauch), rechts kariertes Papier.
 * Keine Hintergrund-Effekte, kein Schnee, keine Glüh-Ränder.
 */

interface AppLayoutProps {
  children: ReactNode;
  activeTab: string;
  onNavChange: (tabId: string) => void;
}

const NAV = [
  { id: "play", icon: "play", label: "Spielen" },
  { id: "profiles", icon: "layers", label: "Profile" },
  { id: "mods", icon: "puzzle", label: "Mods" },
  { id: "skins", icon: "shirt", label: "Skins" },
];

export function AppLayout({ children, activeTab, onNavChange }: AppLayoutProps) {
  const settingsOpen = useSettingsModalStore((s) => s.isOpen);
  const current = activeTab.split("/")[0];

  useEffect(() => {
    let stop: (() => void) | undefined;
    (async () => {
      try {
        const { listen } = await import("@tauri-apps/api/event");
        stop = await listen("quit_requested", () => {
          closeClipEditorThen(() => exit(0)).catch(() => exit(0));
        });
      } catch {
        /* Vorschau ohne Tauri */
      }
    })();
    return () => stop?.();
  }, []);

  return (
    <div className="h-screen w-full flex overflow-hidden relative oc-grid" style={{ color: "var(--oc-ink)" }}>
      <aside className="oc-side w-[248px] flex-shrink-0 h-full flex flex-col z-10">
        <div className="px-4 pt-4 pb-3 flex items-center gap-3" data-tauri-drag-region>
          <img src="/logo.png" alt="" className="w-11 h-11 flex-shrink-0" style={{ borderRadius: 14 }} data-tauri-drag-region />
          <div className="min-w-0" data-tauri-drag-region>
            <OcWordmark size={23} />
            <AppVersion />
          </div>
        </div>

        <nav className="px-3 pt-2 flex flex-col gap-1">
          {NAV.map((item) => (
            <button
              key={item.id}
              className={`oc-nav ${current === item.id && !settingsOpen ? "on" : ""}`}
              style={{ borderRadius: 12 }}
              onClick={() => onNavChange(item.id)}
            >
              <span className="oc-nav-ic">
                <OcIcon name={item.icon} size={19} />
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto px-3 pb-3 flex flex-col gap-1">
          <button
            className={`oc-nav ${settingsOpen ? "on" : ""}`}
            style={{ borderRadius: 12 }}
            onClick={() => onNavChange("settings")}
          >
            <span className="oc-nav-ic">
              <OcIcon name="sliders" size={19} />
            </span>
            <span>Einstellungen</span>
          </button>
          <div className="h-px my-2" style={{ background: "var(--oc-line)" }} />
          <AccountChip />
        </div>
      </aside>

      <main className="flex-1 min-w-0 flex flex-col h-full relative">
        <header className="h-[52px] flex-shrink-0 flex items-center gap-2 pl-3 pr-2 z-20" data-tauri-drag-region>
          <NavigationHistory />
          <div className="flex-1 h-full" data-tauri-drag-region />
          <RunningInstancesIndicator />
          <WindowControls />
        </header>

        <div className="flex-1 relative overflow-hidden">
          <CustomMediaBackground activeTab={activeTab} />
          <div className="relative z-10 h-full overflow-hidden custom-scrollbar">{children}</div>
        </div>
      </main>

      <ProfileWizardV2Modal />
      <ProfileSettingsModal />
      <SettingsModal />
      <ProfileDuplicateModal />
    </div>
  );
}

function AppVersion() {
  const [version, setVersion] = useState<string | null>(null);
  useEffect(() => {
    ConfigService.getAppVersion()
      .then(setVersion)
      .catch(() => setVersion(null));
  }, []);
  return (
    <div className="text-[11.5px] mt-1" style={{ color: "var(--oc-ink2)" }} data-tauri-drag-region>
      {version ? `Launcher ${version}` : "Launcher"}
    </div>
  );
}

/** Konto unten in der Seitenleiste, wie die eigene Zeile in OpferChat. Klick öffnet die Kontoverwaltung. */
function AccountChip() {
  const { t } = useTranslation();
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const { activeAccount, initializeAccounts } = useMinecraftAuthStore();
  const accountCount = useMinecraftAuthStore((s) => s.accounts.length);

  useEffect(() => {
    initializeAccounts();
  }, [initializeAccounts]);

  useEffect(() => {
    if (accountCount === 0) setOpen(false);
  }, [accountCount]);

  const name = activeAccount?.minecraft_username || activeAccount?.username;

  return (
    <>
      <button
        ref={ref}
        className="oc-nav"
        style={{ borderRadius: 12, padding: "8px 10px" }}
        onClick={() => setOpen((v) => !v)}
        title={t("header.account", { defaultValue: "Konto" }) as string}
      >
        <span
          className="flex-shrink-0 overflow-hidden flex items-center justify-center"
          style={{ width: 36, height: 36, borderRadius: 11, background: "var(--oc-paper)" }}
        >
          {activeAccount ? (
            <PlayerHead uuid={activeAccount.id} username={name} size={36} />
          ) : (
            <OcIcon name="user" size={19} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px]" style={{ fontWeight: 650 }}>
            {name || "Nicht angemeldet"}
          </span>
          <span className="block truncate text-[12px]" style={{ color: "var(--oc-ink2)", fontWeight: 500 }}>
            {activeAccount ? "Minecraft-Konto" : "Zum Anmelden tippen"}
          </span>
        </span>
        <OcIcon name="down" size={16} style={{ color: "var(--oc-ink2)" }} />
      </button>
      <Dropdown isOpen={open} onClose={() => setOpen(false)} triggerRef={ref} width={300} position="top">
        <MinecraftAccountManager onClose={() => setOpen(false)} isInDropdown />
      </Dropdown>
    </>
  );
}

function WindowControls() {
  const { t } = useTranslation();
  const call = async (action: "minimize" | "maximize" | "close") => {
    try {
      const { Window } = await import("@tauri-apps/api/window");
      const w = Window.getCurrent();
      if (action === "minimize") await w.minimize();
      else if (action === "maximize") await w.toggleMaximize();
      else await w.close();
    } catch (e) {
      console.error("Fenster-Knopf ging nicht:", e);
    }
  };
  return (
    <div className="flex items-center gap-0.5 ml-1">
      <button className="oc-ib" title={t("window.minimize") as string} onClick={() => call("minimize")}>
        <OcIcon name="minimize" size={18} />
      </button>
      <button className="oc-ib" title={t("window.maximize") as string} onClick={() => call("maximize")}>
        <OcIcon name="maximize" size={16} />
      </button>
      <button
        className="oc-ib hover:!bg-[var(--oc-red)] hover:!text-white"
        title={t("window.close") as string}
        onClick={() => call("close")}
      >
        <OcIcon name="close" size={18} />
      </button>
    </div>
  );
}
