"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@iconify/react";
import { Button } from ".././ui/buttons/Button";
import type { LauncherConfig } from "../../types/launcherConfig";
import * as ConfigService from "../../services/launcher-config-service";
import { useThemeStore } from "../../store/useThemeStore";
import { useSettingsModalStore } from "../../store/settings-modal-store";
import { cn } from "../../lib/utils";
import { toast } from "react-hot-toast";
import { ActionButton } from ".././ui/ActionButton";
import { Modal } from ".././ui/Modal";
import { SearchWithFilters } from ".././ui/SearchWithFilters";
import { SettingsSearchContext } from ".././ui/settings/SettingsSearchContext";
import { openLauncherDirectory } from "../../services/tauri-service";
import { DebugSection, getDebugTabs } from "./DebugSection";
import { GeneralTab } from "./settings/GeneralTab";
import { AppearanceTab } from "./settings/AppearanceTab";
import { AdvancedTab } from "./settings/AdvancedTab";
import { ClipsTab } from "./settings/ClipsTab";
import { SettingsConfigProvider } from "./settings/settings-context";
import { useTranslation } from "react-i18next";
import { setDiscordState } from "../../utils/discordRpc";
import { parseErrorMessage } from "../../utils/error-utils";
import { useClipSettingsSync } from "../../hooks/useClipSettingsSync";
import { isMacOS, supportsClips } from "../../utils/platform";

type SettingsTabId = "general" | "appearance" | "clips" | "advanced" | "debug";

const SETTINGS_TAB_IDS: SettingsTabId[] = [
  "general",
  "appearance",
  "clips",
  "advanced",
  "debug",
];

interface SettingsTabProps {
  onClose: () => void;
}

export function SettingsTab({ onClose }: SettingsTabProps) {
  const { t } = useTranslation();
  const [config, setConfig] = useState<LauncherConfig | null>(null);
  const [tempConfig, setTempConfig] = useState<LauncherConfig | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  useClipSettingsSync(config, saving);
  const requested = useSettingsModalStore.getState().tab;
  const [activeTab, setActiveTab] = useState<SettingsTabId>(() =>
    SETTINGS_TAB_IDS.includes(requested as SettingsTabId)
      ? (requested as SettingsTabId)
      : "general",
  );

  const onlyTab = useSettingsModalStore.getState().only
    ? (SETTINGS_TAB_IDS.includes(requested as SettingsTabId)
        ? (requested as SettingsTabId)
        : null)
    : null;

  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [openGroups, setOpenGroups] = useState<string[]>(() => (requested ? [requested] : ["general"]));
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(sidebarSearch), 150);
    return () => clearTimeout(id);
  }, [sidebarSearch]);
  const sidebarQuery = debouncedSearch.trim().toLowerCase();

  useEffect(() => { setDiscordState("Configuring Settings"); }, []);

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, [activeTab, sidebarQuery]);


  const sectionDefs: Record<SettingsTabId, { id: string; label: string }[]> = {
    general: [
      { id: "language", label: t("settings.language") },
      { id: "accent", label: t("settings.accent_color.title") },
      { id: "behaviour", label: t("settings.sections.behaviour") },
      { id: "interface", label: t("settings.sections.interface") },
    ],
    appearance: [
      { id: "font", label: t("settings.font.title") },
      { id: "background", label: "Startseite" },
      { id: "custom-background", label: t("settings.custom_background.title") },
    ],
    clips: supportsClips()
      ? [
          ...(isMacOS() ? [{ id: "clips-permissions", label: t("settings.clips.permissions.title") }] : []),
          { id: "clips-general", label: t("settings.clips.title") },
          { id: "clips-hotkeys", label: t("settings.clips.hotkeys.title") },
          { id: "clips-buffer", label: t("settings.clips.buffer.title") },
          { id: "clips-quality", label: t("settings.clips.quality.title") },
          { id: "clips-audio", label: t("settings.clips.audio.title") },
          { id: "clips-storage", label: t("settings.clips.storage.title") },
        ]
      : [],
    advanced: [
      { id: "login_cache", label: t("settings.sections.login_cache") },
      { id: "gamedir", label: t("settings.game_data_dir.title") },
      { id: "hooks", label: t("settings.hooks.title") },
      { id: "licenses", label: t("settings.licenses.title") },
    ],
    debug: getDebugTabs(t),
  };

  const allTabs: {
    id: SettingsTabId;
    label: string;
    icon: string;
    children?: { id: string; label: string }[];
  }[] = [
    { id: "general", label: "Allgemein", icon: "solar:settings-linear", children: sectionDefs.general },
    { id: "appearance", label: "Aussehen", icon: "solar:palette-linear", children: sectionDefs.appearance },
    // Opferclient: Clips (Aufnahme-Funktion von Opfer) sind entfernt
    { id: "advanced", label: "Erweitert", icon: "solar:tuning-linear", children: sectionDefs.advanced },
    { id: "debug", label: "Fehlersuche", icon: "solar:bug-linear", children: sectionDefs.debug },
  ];

  const tabConfig = onlyTab ? allTabs.filter((tab) => tab.id === onlyTab) : allTabs;

  const selectTab = (id: SettingsTabId) => {
    setSidebarSearch("");
    setActiveTab(id);
  };
  const contentRef = useRef<HTMLDivElement>(null);
  const sidebarListRef = useRef<HTMLDivElement>(null);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!activeSection) return;
    const el = sidebarListRef.current?.querySelector(`[data-section-id="${activeSection}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [activeSection]);

  const spySuppressRef = useRef(false);
  const spyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(`settings-section-${id}`);
    if (!el) return;
    spySuppressRef.current = true;
    setActiveSection(id);
    if (spyTimeoutRef.current) clearTimeout(spyTimeoutRef.current);
    spyTimeoutRef.current = setTimeout(() => {
      spySuppressRef.current = false;
    }, 500);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    if (sidebarQuery) return;
    const root = contentRef.current;
    const defs = sectionDefs[activeTab];
    if (!root || !defs?.length) {
      setActiveSection(null);
      return;
    }
    const onScroll = () => {
      if (spySuppressRef.current) return;
      const rootTop = root.getBoundingClientRect().top;
      const line = 80;
      let current = defs[0].id;
      for (const d of defs) {
        const el = document.getElementById(`settings-section-${d.id}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top - rootTop <= line) current = d.id;
      }
      setActiveSection(current);
    };
    onScroll();
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => root.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, sidebarQuery, config, tempConfig]);

  const isResettingRef = useRef<boolean>(false);
  const { accentColor } = useThemeStore();

  const loadConfig = useCallback(async () => {
    setLoading(true);
    setError(null); try {
      const loadedConfig = await ConfigService.getLauncherConfig();
      const configWithHooks = {
        ...loadedConfig,
        hooks: loadedConfig.hooks || {
          pre_launch: null,
          wrapper: null,
          post_exit: null,
        },
      };
      setConfig(configWithHooks);
      setTempConfig({ ...configWithHooks });
    } catch (err) {
      console.error("Failed to load launcher config:", err);
      setError(parseErrorMessage(err));
      setConfig(null);
      setTempConfig(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const autoSaveConfig = useCallback(async (configToSave: LauncherConfig) => {
    if (isResettingRef.current) {
      return;
    }

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(async () => {
      setSaving(true);
      try {
        const updatedConfig =
          await ConfigService.setLauncherConfig(configToSave);
        setConfig(updatedConfig);
        toast.success(t("settings.toast.auto_saved"), {
          duration: 2000,
          position: "bottom-right",
        });
      } catch (err) {
        console.error("Failed to auto-save configuration:", err);
        const errorMessage = parseErrorMessage(err);
        toast.error(t("settings.toast.auto_save_failed", { error: errorMessage }));
      } finally {
        setSaving(false);
      }
    }, 500);
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  useEffect(() => {
    if (
      tempConfig &&
      config &&
      JSON.stringify(config) !== JSON.stringify(tempConfig)
    ) {
      autoSaveConfig(tempConfig);
    }
  }, [tempConfig, config, autoSaveConfig]);

  const renderTabContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Icon icon="svg-spinners:ring-resize" className="w-10 h-10 mx-auto mb-4" style={{ color: "var(--oc-ink2)" }} />
            <p className="text-[14px]" style={{ color: "var(--oc-ink2)" }}>{t("settings.loading")}</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="oc-card p-5 my-4" style={{ borderColor: "color-mix(in srgb, var(--oc-red) 45%, transparent)" }}>
          <h3 className="text-[15px] mb-1" style={{ color: "var(--oc-red)" }}>{t("settings.error.title")}</h3>
          <p className="text-[13.5px] mb-4" style={{ color: "var(--oc-ink2)" }}>{error}</p>
          <Button onClick={loadConfig} variant="secondary" size="sm">{t("common.try_again")}</Button>
        </div>
      );
    }

    if (!config || !tempConfig) {
      return <p className="text-center p-8 text-[14px]" style={{ color: "var(--oc-ink2)" }}>{t("settings.error.no_config")}</p>;
    }

    const bodyOf: Partial<Record<SettingsTabId, ReactNode>> = {
      general: <GeneralTab />,
      appearance: <AppearanceTab />,
      advanced: <AdvancedTab />,
      debug: <DebugSection />,
    };

    // Opferclient: wie die Einstellungen in OpferChat – Überkacheln zum Aufklappen, darin die einzelnen Bereiche
    return (
      <div className="flex flex-col gap-3">
        {tabConfig.map((tab) => {
          const body = bodyOf[tab.id];
          if (!body) return null;
          const sub = (tab.children ?? []).map((c) => c.label).join(" · ");
          return (
            <details
              key={tab.id}
              className="oc-tile oc-tgrp"
              open={sidebarQuery || onlyTab || openGroups.includes(tab.id) ? true : undefined}
              onToggle={(e) => {
                const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                if (sidebarQuery) return;
                setOpenGroups((prev) => (isOpen ? Array.from(new Set([...prev, tab.id])) : prev.filter((x) => x !== tab.id)));
              }}
            >
              <summary>
                <span className="oc-tile-ic">
                  <Icon icon={tab.icon} className="w-[19px] h-[19px]" />
                </span>
                <span className="oc-tile-t">
                  <span className="block">{tab.label}</span>
                  {sub && <small className="oc-tile-s">{sub}</small>}
                </span>
                <span className="oc-tile-chev">
                  <Icon icon="solar:alt-arrow-right-linear" className="w-5 h-5" />
                </span>
              </summary>
              <div className="oc-tile-in">{body}</div>
            </details>
          );
        })}
      </div>
    );
  };

  return (
    <Modal
      title={onlyTab ? tabConfig[0]?.label ?? "Einstellungen" : "Einstellungen"}
      onClose={onClose}
      width="xl"
      className="!max-w-[880px] h-[85vh] min-h-[560px] flex flex-col"
      headerActions={
        <ActionButton
          id="open-directory"
          label="Ordner öffnen"
          icon="solar:folder-linear"
          variant="secondary"
          tooltip={t("settings.open_directory.tooltip")}
          size="sm"
          onClick={async () => {
            try {
              await openLauncherDirectory();
            } catch (err) {
              console.error("Failed to open launcher directory:", err);
              toast.error(t("settings.open_directory.error", { error: parseErrorMessage(err) }));
            }
          }}
        />
      }
    >
      <div className="flex flex-col h-full min-h-0">
        <div className="px-6 pt-4 pb-3 flex-shrink-0">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--oc-ink2)" }}>
              <Icon icon="solar:magnifer-linear" className="w-[18px] h-[18px]" />
            </span>
            <input
              className="oc-fld"
              style={{ paddingLeft: 38 }}
              placeholder="Einstellungen durchsuchen"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
            />
          </div>
        </div>
        <div ref={contentRef} className="flex-1 min-h-0 px-6 pb-6 overflow-y-auto overflow-x-hidden custom-scrollbar">
          <div className="max-w-[760px] mx-auto">
            <SettingsConfigProvider value={{ config, tempConfig, setTempConfig, saving }}>
              <SettingsSearchContext.Provider value={sidebarQuery}>
                {renderTabContent()}
              </SettingsSearchContext.Provider>
            </SettingsConfigProvider>
            <p className="text-center text-[12px] mt-6" style={{ color: "var(--oc-ink2)" }}>
              Änderungen werden automatisch gespeichert.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}