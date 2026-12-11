import { useCallback, useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useProfileStore } from "../../store/profile-store";
import * as ProfileService from "../../services/profile-service";
import type { Profile } from "../../types/profile";
import {
  OPFER_DEFAULT_VERSION,
  OPFER_LEGACY_NAME,
  OPFER_MODS,
  OPFER_PACK_ID,
  OPFER_STANDARD_NAME,
  hasOpferMods,
  isModOn,
  loadStandardId,
  modAvailable,
  saveStandardId,
} from "./opferclient-config";

/** Welches Profil auf der Startseite gespielt wird (bleibt gespeichert). */
const useActiveStore = create<{ activeId: string | null; setActiveId: (id: string | null) => void }>()(
  persist(
    (set) => ({
      activeId: null,
      setActiveId: (id) => set({ activeId: id }),
    }),
    { name: "opferclient-active-profile" },
  ),
);

const ADOPTED_KEY = "opferclient-adopted-profiles";

// Nur einmal gleichzeitig das Standard-Profil prüfen/anlegen
let ensuring: Promise<void> | null = null;
let initialFetch: Promise<void> | null = null;

/** Schaltet alle Mods eines Profils so, wie es "states" sagt (für dessen aktuelle Version). */
async function applyModStates(profile: Profile, states: Record<string, boolean>) {
  if (!hasOpferMods(profile)) return;
  for (const mod of OPFER_MODS) {
    const on = (states[mod.id] ?? mod.defaultOn) && modAvailable(mod, profile.game_version);
    try {
      await ProfileService.setOpferModStatus(profile.id, OPFER_PACK_ID, mod.id, profile.game_version, "fabric", !on);
    } catch (e) {
      console.warn("[Opferclient] Mod-Schalter konnte nicht gesetzt werden:", mod.id, e);
    }
  }
}

function defaultStates(): Record<string, boolean> {
  const s: Record<string, boolean> = {};
  for (const m of OPFER_MODS) s[m.id] = m.defaultOn;
  return s;
}

function currentStates(profile: Profile): Record<string, boolean> {
  const s: Record<string, boolean> = {};
  for (const m of OPFER_MODS) s[m.id] = modAvailable(m, profile.game_version) ? isModOn(profile, m) : m.defaultOn;
  return s;
}

/**
 * Alle Profile für den Opferclient:
 * - Es gibt immer ein "Standard"-Profil (Minecraft 1.21.11, Fabric, unsere Mods). Das kann man nicht löschen.
 * - Weitere Profile legt man selbst mit "Hinzufügen" an. Vorgefertigte gibt es keine.
 */
export function useOpferProfiles() {
  const { profiles, loading, fetchProfiles } = useProfileStore();
  const { activeId, setActiveId } = useActiveStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [standardId, setStandardId] = useState<string | null>(() => loadStandardId());

  // Profile einmal beim Start laden
  useEffect(() => {
    if (!initialFetch) initialFetch = fetchProfiles();
  }, [fetchProfiles]);

  // Standard-Profil finden, reparieren oder anlegen (erst wenn die Liste geladen ist)
  useEffect(() => {
    if (loading || ensuring) return;
    const own = profiles.filter((p) => !p.is_standard_version);
    const saved = loadStandardId();
    const found =
      own.find((p) => p.id === saved) ||
      own.find((p) => p.selected_opfer_pack_id === OPFER_PACK_ID && (p.name === OPFER_STANDARD_NAME || p.name === OPFER_LEGACY_NAME));

    ensuring = (async () => {
      try {
        if (found) {
          if (found.id !== saved) saveStandardId(found.id);
          setStandardId(found.id);
          // Standard bleibt immer 1.21.11 mit Fabric und heißt "Standard"
          if (
            found.game_version !== OPFER_DEFAULT_VERSION ||
            found.loader !== "fabric" ||
            found.name !== OPFER_STANDARD_NAME ||
            found.selected_opfer_pack_id !== OPFER_PACK_ID
          ) {
            const before = currentStates(found);
            await ProfileService.updateProfile(found.id, {
              name: OPFER_STANDARD_NAME,
              game_version: OPFER_DEFAULT_VERSION,
              loader: "fabric",
              selected_opfer_pack_id: OPFER_PACK_ID,
            } as any);
            const updated = await ProfileService.getProfile(found.id);
            await applyModStates(updated, before);
            await fetchProfiles();
          }
          return;
        }
        const id = await ProfileService.createProfile({
          name: OPFER_STANDARD_NAME,
          game_version: OPFER_DEFAULT_VERSION,
          loader: "fabric",
          selected_opfer_pack_id: OPFER_PACK_ID,
        });
        saveStandardId(id);
        setStandardId(id);
        const created = await ProfileService.getProfile(id);
        await applyModStates(created, defaultStates());
        await fetchProfiles();
      } catch (e) {
        console.error("[Opferclient] Standard-Profil:", e);
        setError(String(e));
      } finally {
        ensuring = null;
      }
    })();
  }, [profiles, loading, fetchProfiles]);

  // Importierte Fabric-Profile (z. B. von NoRisk) bekommen einmal unsere Mod-Liste, damit Opfercheats & Co. auch dort gehen
  useEffect(() => {
    if (loading || ensuring) return;
    let adopted: string[] = [];
    try {
      adopted = JSON.parse(localStorage.getItem(ADOPTED_KEY) || "[]");
    } catch {
      adopted = [];
    }
    const todo = profiles.filter(
      (p) =>
        !p.is_standard_version &&
        p.loader === "fabric" &&
        p.selected_opfer_pack_id !== OPFER_PACK_ID &&
        !adopted.includes(p.id),
    );
    if (todo.length === 0) return;
    (async () => {
      for (const p of todo) {
        try {
          await ProfileService.updateProfile(p.id, { selected_opfer_pack_id: OPFER_PACK_ID } as any);
          const updated = await ProfileService.getProfile(p.id);
          await applyModStates(updated, defaultStates());
          adopted.push(p.id);
        } catch (e) {
          console.warn("[Opferclient] Profil konnte nicht angepasst werden:", p.name, e);
          adopted.push(p.id); // nicht endlos wiederholen
        }
      }
      try {
        localStorage.setItem(ADOPTED_KEY, JSON.stringify(adopted));
      } catch {
        /* egal */
      }
      await fetchProfiles();
    })();
  }, [profiles, loading, fetchProfiles]);

  const list = useMemo(() => {
    const own = profiles.filter((p) => !p.is_standard_version);
    const std = own.find((p) => p.id === standardId) || null;
    const rest = own
      .filter((p) => p.id !== standardId)
      .sort((a, b) => a.name.localeCompare(b.name, "de"));
    return { standard: std, others: rest, all: std ? [std, ...rest] : rest };
  }, [profiles, standardId]);

  const active = list.all.find((p) => p.id === activeId) || list.standard || list.all[0] || null;

  // Sync mit dem alten Profil-Store (manche Opfer-Teile lesen "selectedProfile")
  useEffect(() => {
    if (active) useProfileStore.getState().setSelectedProfile(active);
  }, [active?.id]);

  const refresh = useCallback(async () => {
    await fetchProfiles();
  }, [fetchProfiles]);

  /** Neues Profil anlegen. Fabric bekommt unsere Mod-Liste, Vanilla ist ganz ohne Mods. */
  const createProfile = useCallback(
    async (name: string, version: string, loader: "fabric" | "vanilla") => {
      setBusy(true);
      setError(null);
      try {
        const id = await ProfileService.createProfile({
          name: name.trim() || `Minecraft ${version}`,
          game_version: version,
          loader,
          ...(loader === "fabric" ? { selected_opfer_pack_id: OPFER_PACK_ID } : {}),
        });
        if (loader === "fabric") {
          const created = await ProfileService.getProfile(id);
          await applyModStates(created, defaultStates());
        }
        await fetchProfiles();
        setActiveId(id);
        return id;
      } catch (e) {
        setError(String(e));
        throw e;
      } finally {
        setBusy(false);
      }
    },
    [fetchProfiles, setActiveId],
  );

  const deleteProfile = useCallback(
    async (id: string) => {
      if (id === standardId) return; // Standard bleibt
      setBusy(true);
      try {
        await ProfileService.deleteProfile(id);
        if (activeId === id) setActiveId(standardId);
        await fetchProfiles();
      } catch (e) {
        setError(String(e));
        throw e;
      } finally {
        setBusy(false);
      }
    },
    [standardId, activeId, setActiveId, fetchProfiles],
  );

  /** Version eines eigenen Profils ändern. Die Mod-Schalter wandern mit. */
  const setVersion = useCallback(
    async (profile: Profile, version: string) => {
      if (profile.id === standardId || version === profile.game_version) return;
      setBusy(true);
      try {
        const before = currentStates(profile);
        await ProfileService.updateProfile(profile.id, { game_version: version } as any);
        const updated = await ProfileService.getProfile(profile.id);
        await applyModStates(updated, before);
        await fetchProfiles();
      } catch (e) {
        setError(String(e));
      } finally {
        setBusy(false);
      }
    },
    [standardId, fetchProfiles],
  );

  const renameProfile = useCallback(
    async (profile: Profile, name: string) => {
      if (profile.id === standardId || !name.trim()) return;
      try {
        await ProfileService.updateProfile(profile.id, { name: name.trim() } as any);
        await fetchProfiles();
      } catch (e) {
        setError(String(e));
      }
    },
    [standardId, fetchProfiles],
  );

  /** Einen Mod im Profil an- oder ausschalten. */
  const setModEnabled = useCallback(
    async (profile: Profile, modId: string, enabled: boolean) => {
      if (!hasOpferMods(profile)) return;
      try {
        await ProfileService.setOpferModStatus(profile.id, OPFER_PACK_ID, modId, profile.game_version, "fabric", !enabled);
        const updated = await ProfileService.getProfile(profile.id);
        useProfileStore.getState().refreshSingleProfileInStore(updated);
      } catch (e) {
        setError(String(e));
      }
    },
    [],
  );

  return {
    standard: list.standard,
    others: list.others,
    all: list.all,
    active,
    standardId,
    loading: loading || !list.standard,
    busy,
    error,
    setActive: setActiveId,
    createProfile,
    deleteProfile,
    setVersion,
    renameProfile,
    setModEnabled,
    refresh,
  };
}

/** Alle normalen Minecraft-Versionen (neueste zuerst). */
let versionsCache: string[] | null = null;
export async function loadReleaseVersions(): Promise<string[]> {
  if (versionsCache) return versionsCache;
  try {
    const manifest = await invoke<{ versions: { id: string; type: string }[] }>("get_minecraft_versions");
    versionsCache = manifest.versions.filter((v) => v.type === "release").map((v) => v.id);
    return versionsCache;
  } catch (e) {
    console.error("[Opferclient] Versionsliste nicht ladbar:", e);
    return [OPFER_DEFAULT_VERSION];
  }
}
