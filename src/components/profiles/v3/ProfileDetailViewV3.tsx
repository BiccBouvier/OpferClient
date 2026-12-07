"use client";

/**
 * ProfileDetailViewV3 — Redesign des Profile-Detail-Views.
 *
 * Struktur: Top-Bar (Breadcrumb + 4 Icon-Actions) · Hero (Icon + Chips + Play)
 * · Stats-Strip · Left-Rail Navigation · Main-Content (V3 Content-Tabs +
 * noch-V2 Worlds/Screenshots/Logs bis zur Migration).
 *
 * Wrapper-Toggle in `ProfileDetailViewV2Wrapper.tsx` (USE_V3) schaltet
 * zwischen altem V2 und V3 um.
 */

import { useEffect, useState, useCallback, useRef } from "react";
import type React from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { preloadIcons } from "../../../lib/icon-utils";

preloadIcons([
  "solar:gamepad-bold", "solar:box-bold", "solar:folder-bold",
  "solar:widget-bold", "solar:user-bold", "solar:pen-linear",
  "solar:lock-keyhole-minimalistic-bold",
  "solar:play-bold", "solar:stop-bold", "solar:settings-bold",
  "solar:refresh-bold",
  "solar:arrow-left-linear", "solar:folder-linear", "solar:copy-linear",
  "solar:upload-linear", "solar:menu-dots-bold", "solar:refresh-circle-bold",
  "solar:clock-circle-bold", "solar:hourglass-bold", "solar:ssd-round-bold",
  "solar:copy-bold", "solar:download-bold", "solar:archive-bold",
  "solar:trash-bin-trash-bold",
]);

import type { Profile } from "../../../types/profile";
import { setDiscordState } from "../../../utils/discordRpc";
import { formatRelativeTime, formatPlaytime, formatBytes } from "../../../utils/format-relative-time";
import { parseMotdToHtml } from "../../../utils/motd-utils";
import { useThemeStore } from "../../../store/useThemeStore";
import { useProfileStore } from "../../../store/profile-store";
import { useGlobalModal } from "../../../hooks/useGlobalModal";
import * as ProfileService from "../../../services/profile-service";
import UnifiedService from "../../../services/unified-service";
import type { UnifiedModpackVersionsResponse } from "../../../types/unified";
import { useProfileDuplicateStore } from "../../../store/profile-duplicate-store";
import { useProfileLaunch } from "../../../hooks/useProfileLaunch.tsx";
import { useAppDragDropStore } from "../../../store/appStore";
import { useMinecraftAuthStore } from "../../../store/minecraft-auth-store";
import { usePlayerAvatar } from "../../../hooks/usePlayerAvatar";
import { useResolvedLoaderVersion } from "../../../hooks/useResolvedLoaderVersion";

import { Button } from "../../ui/buttons/Button";
import { ProfileIconV2 } from "../ProfileIconV2";
import { ExportProfileModal } from "../ExportProfileModal";
import { ModpackVersionsModal } from "../../modals/ModpackVersionsModal";
import { useDeleteProfile } from "../../../hooks/useDeleteProfile";
import { SettingsContextMenu, type ContextMenuItem } from "../../ui/SettingsContextMenu";
import { Tooltip } from "../../ui/Tooltip";

import { ProfileLeftRailV3, type NavKey, contentTabOf } from "./ProfileLeftRailV3";
import { OcIcon } from "../../opferclient/OcIcon";
import { ProfileTile } from "../../opferclient/ProfileBits";
import { loadStandardId } from "../../opferclient/opferclient-config";
import { EditableChipV3 } from "./chips/EditableChipV3";
import { GameVersionPickerV3 } from "./chips/GameVersionPickerV3";
import { LoaderBadgeV3 } from "./chips/LoaderBadgeV3";
import { LoaderVersionPickerV3 } from "./chips/LoaderVersionPickerV3";
import { useHeroChipEditors } from "./chips/useHeroChipEditors";
import { LocalContentTabV3 } from "./tabs/LocalContentTabV3";
import { WorldsTabV3 } from "./tabs/WorldsTabV3";
import { ScreenshotsTabV3 } from "./tabs/ScreenshotsTabV3";
import { LogsTabV3 } from "./tabs/LogsTabV3";
import type { LocalContentItem } from "../../../hooks/useLocalContentManager";
import { parseErrorMessage } from "../../../utils/error-utils";
import { useContentCacheStore } from "../../../store/content-cache-store";

const mainTabFor = (k: NavKey): string =>
  contentTabOf(k) ? "content" : k;

interface ProfileDetailViewV3Props {
  profile: Profile;
  onClose: () => void;
  onEdit: () => void;
  initialNav?: NavKey;
}

// ─── Atoms ─────────────────────────────────────────────────────────────────
const Chip: React.FC<{ icon?: string; children: React.ReactNode }> = ({ icon, children }) => (
  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/30 border border-white/10 text-sm text-white/75 font-minecraft">
    {icon && <Icon icon={icon} className="w-4 h-4 flex-shrink-0" />}
    {children}
  </span>
);

const Stat: React.FC<{ icon: string; label: string; value: string; muted?: boolean }> = ({ icon, label, value, muted }) => (
  <div
    className="flex items-center gap-3 px-3.5 py-2 min-w-[150px] max-w-[240px]"
    style={{ background: "var(--oc-paper)", border: "1px solid var(--oc-line)", borderRadius: 12 }}
  >
    <Icon icon={icon} className="w-[18px] h-[18px] flex-shrink-0" style={{ color: "var(--oc-ink2)" }} />
    <div className="flex flex-col leading-tight min-w-0">
      <span className="text-[11.5px]" style={{ color: "var(--oc-ink2)", fontWeight: 600 }}>{label}</span>
      <span className="text-[13.5px] truncate" style={{ color: muted ? "var(--oc-ink2)" : "var(--oc-ink)", fontWeight: 650 }} title={value}>{value}</span>
    </div>
  </div>
);

// ─── Main ──────────────────────────────────────────────────────────────────
export function ProfileDetailViewV3({
  profile,
  onClose,
  onEdit,
  initialNav,
}: ProfileDetailViewV3Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [currentProfile, setCurrentProfile] = useState<Profile>(profile);
  const [activeNavItem, setActiveNavItem] = useState<NavKey>(initialNav ?? "mods");

  // Inline-edit chip editors — owns fetchers + save + lock state
  const chipEditors = useHeroChipEditors(currentProfile, setCurrentProfile);

  // Group-chip draft input (persisted-on-Save via chipEditors.saveGroup)
  const [groupDraft, setGroupDraft] = useState<string>(profile.group ?? "");

  useEffect(() => { setDiscordState("Editing a Profile"); }, []);

  // Context menu state
  const [isContextMenuOpen, setIsContextMenuOpen] = useState(false);
  const contextMenuId = `profile-detail-v3-${profile.id}`;
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
  const moreButtonRef = useRef<HTMLButtonElement>(null);

  const { requestDelete, deleteDialog } = useDeleteProfile();

  const [modpackVersions, setModpackVersions] = useState<UnifiedModpackVersionsResponse | null>(() => {
    const source = profile.modpack_info?.source;
    if (!source) return null;
    return useContentCacheStore.getState().getModpackVersions(JSON.stringify(source)) ?? null;
  });

  const { showModal, hideModal } = useGlobalModal();
  const { openContextMenuId, setOpenContextMenuId } = useThemeStore();
  const { fetchProfiles } = useProfileStore();
  const { setActiveMainTab: setDragDropMainTab } = useAppDragDropStore();
  const { openModal: openDuplicateModal } = useProfileDuplicateStore();

  const accounts = useMinecraftAuthStore((state) => state.accounts);
  const preferredAccount = currentProfile.preferred_account_id
    ? accounts.find(acc => acc.id === currentProfile.preferred_account_id)
    : null;
  const preferredAccountAvatarUrl = usePlayerAvatar({
    uuid: preferredAccount?.id,
    overlay: true,
  });

  const { isLaunching, statusMessage, handleLaunch, handleQuickPlayLaunch } = useProfileLaunch({
    profileId: profile.id,
    onLaunchSuccess: () => {},
    onLaunchError: (error) => console.error("[V3] Profile launch error:", error),
  });

  // ── Handlers ──────────────────────────────────────────────────────────────
  const getGenericDisplayFileName = useCallback(
    (item: LocalContentItem) => item.modrinth_info?.name || item.curseforge_info?.name || item.filename,
    [],
  );

  // Stub — tabs handle their own refresh; mirrors V2's handleRefresh noop.
  const handleRefresh = useCallback(() => {}, []);

  const refreshNoRiskMods = useCallback(async () => {
    try {
      await fetchProfiles();
      setCurrentProfile((prev) => ({ ...prev }));
    } catch (err) {
      console.error("[V3] Failed to refresh profile data:", err);
    }
  }, [fetchProfiles]);

  const contentTab = contentTabOf(activeNavItem);

  const handleLaunchRequest = useCallback(async (params: {
    profileId: string;
    quickPlaySingleplayer?: string;
    quickPlayMultiplayer?: string;
  }) => {
    if (params.quickPlaySingleplayer) {
      toast.success(t('profiles.toast.launching_world', { name: params.quickPlaySingleplayer }));
      handleQuickPlayLaunch(params.quickPlaySingleplayer, undefined);
    } else if (params.quickPlayMultiplayer) {
      toast.success(t('profiles.toast.joining_server', { name: params.quickPlayMultiplayer }));
      handleQuickPlayLaunch(undefined, params.quickPlayMultiplayer);
    } else {
      handleQuickPlayLaunch(undefined, undefined);
    }
  }, [handleQuickPlayLaunch, t]);

  const handleDeleteProfile = useCallback(async () => {
    if (await requestDelete(currentProfile)) {
      navigate("/profiles");
    }
  }, [currentProfile, navigate, requestDelete]);

  const handleOpenExportModal = useCallback(() => {
    showModal(`export-profile-${currentProfile.id}`, (
      <ExportProfileModal
        profile={currentProfile}
        isOpen={true}
        onClose={() => hideModal(`export-profile-${currentProfile.id}`)}
      />
    ));
  }, [currentProfile, showModal, hideModal]);

  const handleOpenFolder = useCallback(async () => {
    const openPromise = ProfileService.openProfileFolder(currentProfile.id);
    toast.promise(openPromise, {
      loading: t('profiles.openingFolder', { name: currentProfile.name }),
      success: t('profiles.openFolderSuccess', { name: currentProfile.name }),
      error: (err) => {
        const message = parseErrorMessage(err);
        return t('profiles.openFolderError', { error: message });
      },
    });
  }, [currentProfile, t]);

  const handleDuplicateProfile = useCallback(() => {
    openDuplicateModal(currentProfile);
  }, [currentProfile, openDuplicateModal]);

  const handleOpenModpackVersionsModal = useCallback(() => {
    showModal(`modpack-versions-${currentProfile.id}`, (
      <ModpackVersionsModal
        isOpen={true}
        onClose={() => hideModal(`modpack-versions-${currentProfile.id}`)}
        versions={modpackVersions}
        modpackName={currentProfile.name}
        profileId={currentProfile.id}
        onSwitchComplete={async () => {
          try {
            await fetchProfiles();
            const updatedProfiles = useProfileStore.getState().profiles;
            const updatedProfile = updatedProfiles.find(p => p.id === currentProfile.id);
            if (updatedProfile) setCurrentProfile(updatedProfile);
          } catch (err) {
            console.error("[V3] Failed to refresh profile data after modpack switch:", err);
          }
        }}
      />
    ));
  }, [currentProfile, showModal, hideModal, modpackVersions, fetchProfiles]);

  // ── Context menu items ────────────────────────────────────────────────────
  const contextMenuItems: ContextMenuItem[] = [
    {
      id: "edit",
      label: t('profiles.editProfile'),
      icon: "solar:settings-bold",
      onClick: () => onEdit(),
    },
    {
      id: "duplicate",
      label: t('profiles.duplicate'),
      icon: "solar:copy-bold",
      onClick: () => handleDuplicateProfile(),
    },
    {
      id: "export",
      label: t('profiles.export'),
      icon: "solar:download-bold",
      onClick: () => handleOpenExportModal(),
    },
    ...(currentProfile.modpack_info && modpackVersions ? [{
      id: "modpack-versions",
      label: t('profiles.modpackVersions'),
      icon: "solar:archive-bold",
      onClick: () => handleOpenModpackVersionsModal(),
    }] : []),
    {
      id: "open-folder",
      label: t('profiles.openFolder'),
      icon: "solar:folder-bold",
      onClick: () => handleOpenFolder(),
    },
    {
      id: "delete",
      label: t('profiles.delete'),
      icon: "solar:trash-bin-trash-bold",
      destructive: true,
      separator: true,
      onClick: () => handleDeleteProfile(),
    },
  ];

  const toggleContextMenu = useCallback((event?: React.MouseEvent<HTMLButtonElement>) => {
    event?.preventDefault();
    event?.stopPropagation();

    if (openContextMenuId && openContextMenuId !== contextMenuId) {
      setOpenContextMenuId(null);
    }

    const newState = !isContextMenuOpen;
    setIsContextMenuOpen(newState);
    setOpenContextMenuId(newState ? contextMenuId : null);

    if (!isContextMenuOpen && event?.currentTarget) {
      const buttonRect = event.currentTarget.getBoundingClientRect();
      const containerRect = event.currentTarget.closest('.relative')?.getBoundingClientRect();
      if (containerRect) {
        setContextMenuPosition({
          x: buttonRect.right - containerRect.left - 200,
          y: buttonRect.bottom - containerRect.top + 4,
        });
      }
    }
  }, [openContextMenuId, contextMenuId, isContextMenuOpen, setOpenContextMenuId]);

  // ── Effects ───────────────────────────────────────────────────────────────
  useEffect(() => {
    setCurrentProfile(profile);
    setGroupDraft(profile.group ?? "");
  }, [profile]);

  useEffect(() => {
    setDragDropMainTab(mainTabFor(activeNavItem));
    return () => { setDragDropMainTab(null); };
  }, [activeNavItem, setDragDropMainTab]);

  // Modpack-Versions beim Mount laden bzw. wenn sich die Modpack-Quelle aendert.
  // Deps sind serialisiert statt Objekt-Identitaet, damit der Effect nicht bei
  // jedem `setCurrentProfile(profile)` aus dem Store erneut feuert.
  const modpackSource = currentProfile.modpack_info?.source;
  const modpackSourceKey = modpackSource ? JSON.stringify(modpackSource) : null;
  useEffect(() => {
    if (!modpackSource) {
      setModpackVersions(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const versions = await UnifiedService.getModpackVersions(modpackSource);
        if (modpackSourceKey) useContentCacheStore.getState().setModpackVersions(modpackSourceKey, versions);
        if (!cancelled) setModpackVersions(versions);
      } catch (err) {
        console.error("[V3] Failed to refresh modpack versions:", err);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modpackSourceKey]);

  useEffect(() => {
    if (openContextMenuId && openContextMenuId !== contextMenuId && isContextMenuOpen) {
      setIsContextMenuOpen(false);
    }
  }, [openContextMenuId, contextMenuId, isContextMenuOpen]);

  // Disk usage: fetch once per profile, also refetch when a session ends
  // (Playtime-Wert hat sich dann geändert, plausibel dass sich auch Dateien änderten).
  const [diskSize, setDiskSize] = useState<number | null>(
    () => useContentCacheStore.getState().getDiskSize(profile.id) ?? null,
  );
  useEffect(() => {
    let cancelled = false;
    ProfileService.getProfileDiskSize(currentProfile.id)
      .then((size) => {
        useContentCacheStore.getState().setDiskSize(currentProfile.id, size);
        if (!cancelled) setDiskSize(size);
      })
      .catch((err) => {
        console.warn("[V3] Failed to fetch disk size:", err);
      });
    return () => { cancelled = true; };
  }, [currentProfile.id, currentProfile.playtime_seconds]);

  const resolvedLoaderVersion = useResolvedLoaderVersion(currentProfile);

  // ── Render ────────────────────────────────────────────────────────────────
  const hasModpack = !!currentProfile.modpack_info;
  const isVanillaLoader = !currentProfile.loader || currentProfile.loader === "vanilla";
  const modpackLabel = modpackVersions?.installed_version
    ? `${modpackVersions.installed_version.name ?? t("profiles.v3.stats.modpack")}`
    : hasModpack ? t("profiles.v3.stats.modpack") : t("profiles.v3.time.placeholder");
  const modpackVersionNumber = modpackVersions?.installed_version?.version_number ?? null;

  const isStandardProfile = loadStandardId() === currentProfile.id;

  return (
    <div className="h-full flex flex-col overflow-hidden relative">
      {/* Opferclient: Kopf im OpferChat-Stil (Zurück, Aktionen, Karte mit Kachel, Name, Version und Spielen) */}
      <div className="px-4 pt-1 pb-3 flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <button onClick={onClose} className="oc-chip hover:bg-[var(--oc-hover)]" style={{ padding: "7px 12px" }}>
            <OcIcon name="back" size={16} /> Profile
          </button>
          <div className="flex items-center gap-0.5 relative">
            <button className="oc-ib" title={t('profiles.openFolder')} onClick={handleOpenFolder}>
              <OcIcon name="folder" size={19} />
            </button>
            <button className="oc-ib" title={t('profiles.duplicate')} onClick={handleDuplicateProfile}>
              <Icon icon="solar:copy-linear" className="w-[19px] h-[19px]" />
            </button>
            <button className="oc-ib" title={t('profiles.export')} onClick={handleOpenExportModal}>
              <Icon icon="solar:upload-linear" className="w-[19px] h-[19px]" />
            </button>
            <button ref={moreButtonRef} className="oc-ib" title={t('profiles.moreOptions')} onClick={toggleContextMenu}>
              <OcIcon name="more" size={19} />
            </button>
            <SettingsContextMenu
              target={currentProfile}
              isOpen={isContextMenuOpen}
              position={contextMenuPosition}
              items={contextMenuItems}
              onClose={() => {
                setIsContextMenuOpen(false);
                setOpenContextMenuId(null);
              }}
              triggerButtonRef={moreButtonRef}
            />
          </div>
        </div>

        <div className="oc-card p-5">
          <div className="flex items-center gap-4">
            <ProfileTile profile={currentProfile} isStandard={isStandardProfile} size={64} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <h1
                  className="text-[24px] leading-tight truncate"
                  style={{ fontWeight: 750 }}
                  dangerouslySetInnerHTML={{ __html: parseMotdToHtml(currentProfile.name || currentProfile.id) }}
                />
                {isStandardProfile && <span className="oc-chip hl" style={{ padding: "1px 8px", fontSize: 11.5 }}>Standard</span>}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <EditableChipV3
                icon="solar:gamepad-bold"
                withSaveCancel={false}
                width="w-64"
                disabled={chipEditors.isLocked || isStandardProfile}
                disabledReason={isStandardProfile ? "Das Standard-Profil bleibt immer auf 1.21.11" : chipEditors.lockReason}
                onOpen={() => { void chipEditors.loadMinecraftVersions(); }}
                renderEditor={({ close }) => (
                  <GameVersionPickerV3
                    currentVersion={currentProfile.game_version}
                    versions={chipEditors.mcVersions}
                    isLoading={chipEditors.mcLoading}
                    onSelect={(v) => {
                      void chipEditors.saveGameVersion(v);
                      close();
                    }}
                  />
                )}
              >
                {currentProfile.game_version}
              </EditableChipV3>
              {!isVanillaLoader && currentProfile.loader && (() => {
                // Resolve priority (matches Rust `ModloaderFactory::resolve_loader_version`):
                //   1. settings.use_overwrite_loader_version + overwrite_loader_version
                //   2. selected_norisk_pack policy
                //   3. profile.loader_version (stored)
                //   4. auto-fetch latest from loader API
                // `resolvedLoaderVersion` already encapsulates this, so it's the
                // only source of truth for display + picker-highlight. Stored
                // is just a last-resort fallback if resolve hasn't answered yet
                // (network failure, vanilla check races, …).
                const resolved = resolvedLoaderVersion?.version ?? null;
                const stored = currentProfile.loader_version ?? null;
                const effectiveVersion = resolved || stored;
                // `reason: "not_resolved"` with no effective version means the
                // loader's API has no releases for this MC (e.g. Quilt for
                // 26.x today) — surface it explicitly instead of the useless
                // "latest" placeholder.
                const notSupported =
                  resolvedLoaderVersion?.reason === "not_resolved" && !effectiveVersion;
                const stripped = effectiveVersion?.replace(/\s*\(stable\)\s*$/i, "") ?? null;
                const displayVersion = notSupported
                  ? t("profiles.v3.chips.loaderVersion.notSupported")
                  : stripped || t("profiles.v3.chips.loaderVersion.latest");
                return (
                  <EditableChipV3
                    icon="solar:box-bold"
                    withSaveCancel={false}
                    width="w-48"
                    disabled={chipEditors.isLocked || isStandardProfile}
                    disabledReason={isStandardProfile ? "Das Standard-Profil bleibt immer auf 1.21.11" : chipEditors.lockReason}
                    onOpen={() => { void chipEditors.loadLoaderVersions(currentProfile.loader!, currentProfile.game_version); }}
                    renderEditor={({ close }) => (
                      <LoaderVersionPickerV3
                        loader={currentProfile.loader!}
                        currentVersion={effectiveVersion}
                        resolvedSource={resolvedLoaderVersion?.reason}
                        versions={chipEditors.loaderVersions}
                        isLoading={chipEditors.loaderLoading}
                        onSelect={(v) => {
                          void chipEditors.saveLoaderVersion(v);
                          close();
                        }}
                      />
                    )}
                  >
                    <span className={notSupported ? "italic text-white/50" : undefined}>
                      {displayVersion}
                    </span>
                  </EditableChipV3>
                );
              })()}
              {hasModpack && (() => {
                const versionsReady = !!modpackVersions;
                const tooltip = !versionsReady
                  ? t("profiles.v3.chips.modpack.loading")
                  : modpackVersionNumber ? `${modpackLabel} · ${modpackVersionNumber}` : modpackLabel;
                return (
                  <Tooltip content={tooltip}>
                    <button
                      type="button"
                      disabled={!versionsReady}
                      onClick={() => versionsReady && handleOpenModpackVersionsModal()}
                      className={`group inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-minecraft transition-colors max-w-[280px] ${
                        !versionsReady
                          ? "bg-black/20 border-white/5 text-white/30 cursor-wait"
                          : "bg-black/30 border-white/10 text-white/75 hover:bg-black/40 hover:border-white/20 hover:text-white cursor-pointer"
                      }`}
                    >
                      <Icon icon="solar:widget-bold" className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{modpackLabel}</span>
                      {modpackVersionNumber && <span className="text-white/40 flex-shrink-0">· {modpackVersionNumber}</span>}
                      {versionsReady && (
                        <Icon
                          icon="solar:pen-linear"
                          className="w-3.5 h-3.5 ml-0.5 flex-shrink-0 opacity-40 group-hover:opacity-80 transition-opacity"
                        />
                      )}
                    </button>
                  </Tooltip>
                );
              })()}
              {preferredAccount && (
                <Tooltip content={t('profiles.launchWith', { account: preferredAccount.username })}>
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/30 border border-white/10 text-sm text-white/75 font-minecraft">
                    {preferredAccountAvatarUrl ? (
                      <img
                        src={preferredAccountAvatarUrl}
                        alt={preferredAccount.username}
                        className="w-4 h-4 rounded-sm flex-shrink-0"
                        style={{ imageRendering: 'pixelated' }}
                      />
                    ) : (
                      <Icon icon="solar:user-bold" className="w-4 h-4 flex-shrink-0" />
                    )}
                    {preferredAccount.username}
                  </span>
                </Tooltip>
              )}
              </div>
            </div>
            <button
              onClick={handleLaunch}
              className="oc-btn"
              style={{
                height: 56,
                minWidth: 180,
                fontSize: 17,
                fontWeight: 800,
                background: isLaunching ? "var(--oc-red)" : "var(--oc-hl)",
                color: isLaunching ? "#fff" : "var(--oc-on-hl)",
              }}
            >
              <OcIcon name={isLaunching ? "stop" : "play"} size={20} />
              {isLaunching ? "Abbrechen" : "Spielen"}
            </button>
            <button className="oc-ib" style={{ height: 56, width: 48 }} title={t('profiles.editProfile')} onClick={onEdit}>
              <OcIcon name="sliders" size={20} />
            </button>
          </div>
        <div className="flex items-center gap-2 flex-wrap mt-4">
          {isLaunching && statusMessage ? (
            <div className="flex-1 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 min-w-[160px] animate-in fade-in duration-200">
              <Icon icon="svg-spinners:ring-resize" className="w-5 h-5 text-emerald-300 flex-shrink-0" />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs uppercase tracking-wider text-emerald-300/70 font-minecraft">
                  {t("profiles.card.starting")}
                </span>
                <span className="text-sm text-emerald-100/95 font-minecraft truncate" title={statusMessage}>
                  {statusMessage}
                </span>
              </div>
            </div>
          ) : (
            <>
              <Stat
                icon="solar:clock-circle-bold"
                label={t('profiles.sort.lastPlayed')}
                value={formatRelativeTime(currentProfile.last_played)}
              />
              <Stat
                icon="solar:hourglass-bold"
                label={t("profiles.v3.stats.playtime")}
                value={formatPlaytime(currentProfile.playtime_seconds)}
                muted={!currentProfile.playtime_seconds}
              />
              <Stat
                icon="solar:ssd-round-bold"
                label={t("profiles.v3.stats.disk")}
                value={diskSize == null ? "…" : formatBytes(diskSize)}
                muted={diskSize == null || diskSize === 0}
              />
            </>
          )}
        </div>
        </div>
      </div>

      {/* ── Body: Main + Right-Rail ─────────────────────────────────────── */}
      <div className={`flex-1 min-h-0 flex mx-4 mb-4 oc-card ${activeNavItem === "logs" ? "" : "overflow-hidden"}`}>
        <main className="flex-1 min-w-0 flex flex-col min-h-0">
          {contentTab && (
            <LocalContentTabV3<LocalContentItem>
              key={contentTab.key}
              profile={currentProfile}
              contentType={contentTab.contentType}
              getDisplayFileName={getGenericDisplayFileName}
              itemTypeName={t(contentTab.nameKey)}
              itemTypeNamePlural={t(contentTab.pluralKey)}
              addContentButtonText={t(contentTab.addKey)}
              emptyStateIconOverride={contentTab.icon}
              onRefreshRequired={contentTab.contentType === "NoRiskMod" ? refreshNoRiskMods : handleRefresh}
            />
          )}


          {activeNavItem === "worlds" && (
            <WorldsTabV3
              profile={currentProfile}
              isActive={true}
              onRefresh={handleRefresh}
              onLaunchRequest={handleLaunchRequest}
            />
          )}

          {activeNavItem === "screenshots" && (
            <ScreenshotsTabV3 profile={currentProfile} isActive={true} />
          )}

          {activeNavItem === "logs" && (
            <LogsTabV3 profile={currentProfile} isActive={true} onRefresh={handleRefresh} />
          )}
        </main>

        <ProfileLeftRailV3
          profile={currentProfile}
          activeNavItem={activeNavItem}
          onNavChange={setActiveNavItem}
        />
      </div>

      {/* ── Modals ──────────────────────────────────────────────────────── */}
      {deleteDialog}

    </div>
  );
}
