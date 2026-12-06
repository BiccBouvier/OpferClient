import { useCallback, useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useProfileStore } from "../../store/profile-store";
import * as ProfileService from "../../services/profile-service";
import type { Profile } from "../../types/profile";
import {
  OPFER_DEFAULT_VERSION,
  OPFER_MODS,
  OPFER_PACK_ID,
  OPFER_PROFILE_NAME,
  loadModPrefs,
  loadProfileId,
  modAvailable,
  saveModPrefs,
  saveProfileId,
} from "./opferclient-config";

/**
 * Sorgt dafür, dass es genau ein (unsichtbares) Opferclient-Profil gibt, und überträgt die
 * Mod-Schalter auf die gewählte Minecraft-Version.
 */
export function useOpferProfile() {
  const { profiles, fetchProfiles, setSelectedProfile } = useProfileStore();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() => loadModPrefs());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const creating = useRef(false);

  const applyPrefs = useCallback(async (p: Profile, current: Record<string, boolean>) => {
    for (const mod of OPFER_MODS) {
      const enabled = (current[mod.id] ?? mod.defaultOn) && modAvailable(mod, p.game_version);
      try {
        await ProfileService.setNoriskModStatus(p.id, OPFER_PACK_ID, mod.id, p.game_version, "fabric", !enabled);
      } catch (e) {
        console.warn("[Opferclient] Mod-Schalter konnte nicht gesetzt werden:", mod.id, e);
      }
    }
  }, []);

  // Profil finden oder anlegen
  useEffect(() => {
    const savedId = loadProfileId();
    const found =
      profiles.find((p) => p.id === savedId) ||
      profiles.find((p) => p.name === OPFER_PROFILE_NAME && p.selected_norisk_pack_id === OPFER_PACK_ID);
    if (found) {
      if (found.id !== savedId) saveProfileId(found.id);
      setProfile(found);
      setSelectedProfile(found);
      return;
    }
    if (creating.current) return;
    creating.current = true;
    (async () => {
      try {
        const id = await ProfileService.createProfile({
          name: OPFER_PROFILE_NAME,
          game_version: OPFER_DEFAULT_VERSION,
          loader: "fabric",
          selected_norisk_pack_id: OPFER_PACK_ID,
        });
        saveProfileId(id);
        await fetchProfiles();
        const created = await ProfileService.getProfile(id);
        await applyPrefs(created, loadModPrefs());
      } catch (e) {
        console.error("[Opferclient] Profil konnte nicht angelegt werden:", e);
        setError(String(e));
      } finally {
        creating.current = false;
      }
    })();
  }, [profiles, fetchProfiles, setSelectedProfile, applyPrefs]);

  /** Minecraft-Version wechseln (Fabric bleibt). */
  const setVersion = useCallback(
    async (version: string) => {
      if (!profile || version === profile.game_version) return;
      setBusy(true);
      try {
        await ProfileService.updateProfile(profile.id, { game_version: version, loader: "fabric" });
        await fetchProfiles();
        const updated = await ProfileService.getProfile(profile.id);
        await applyPrefs(updated, prefs);
        setProfile(updated);
      } catch (e) {
        setError(String(e));
      } finally {
        setBusy(false);
      }
    },
    [profile, fetchProfiles, applyPrefs, prefs],
  );

  /** Einen Mod an- oder ausschalten (gilt für alle Versionen). */
  const setModEnabled = useCallback(
    async (modId: string, enabled: boolean) => {
      const next = { ...prefs, [modId]: enabled };
      setPrefs(next);
      saveModPrefs(next);
      if (!profile) return;
      try {
        await ProfileService.setNoriskModStatus(profile.id, OPFER_PACK_ID, modId, profile.game_version, "fabric", !enabled);
      } catch (e) {
        setError(String(e));
      }
    },
    [prefs, profile],
  );

  return { profile, prefs, busy, error, setVersion, setModEnabled };
}

/** Alle normalen Minecraft-Versionen (neueste zuerst). */
export async function loadReleaseVersions(): Promise<string[]> {
  try {
    const manifest = await invoke<{ versions: { id: string; type: string }[] }>("get_minecraft_versions");
    return manifest.versions.filter((v) => v.type === "release").map((v) => v.id);
  } catch (e) {
    console.error("[Opferclient] Versionsliste nicht ladbar:", e);
    return [OPFER_DEFAULT_VERSION];
  }
}
