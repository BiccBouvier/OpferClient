// Opferclient: feste Einstellungen des Launchers (Standard-Profil, eigene Mod-Liste)

import type { Profile } from "../../types/profile";

export const OPFER_PACK_ID = "opferclient";
/** So heißt das Standard-Profil. Ältere Versionen haben es "Opferclient" genannt. */
export const OPFER_STANDARD_NAME = "Standard";
export const OPFER_LEGACY_NAME = "Opferclient";
export const OPFER_DEFAULT_VERSION = "1.21.11";
/** Opfercheats gibt es nur für diese Version. */
export const OPFERCHEATS_VERSION = "1.21.11";

export interface OpferMod {
  id: string;
  name: string;
  description: string;
  group: "cheats" | "leistung" | "extras";
  defaultOn: boolean;
  /** Nur für bestimmte Minecraft-Versionen (sonst alle). */
  onlyVersion?: string;
}

// Muss zu src-tauri/opferclient_packs.json passen (gleiche IDs)
export const OPFER_MODS: OpferMod[] = [
  { id: "opfercheats", name: "Opfercheats", description: "Unser Cheat-Client. Nicht auf Servern benutzen, die das verbieten.", group: "cheats", defaultOn: false, onlyVersion: OPFERCHEATS_VERSION },
  { id: "sodium", name: "Sodium", description: "Deutlich mehr FPS", group: "leistung", defaultOn: true },
  { id: "lithium", name: "Lithium", description: "Schnellere Spiellogik", group: "leistung", defaultOn: true },
  { id: "ferrite-core", name: "FerriteCore", description: "Weniger Arbeitsspeicher", group: "leistung", defaultOn: true },
  { id: "entityculling", name: "Entity Culling", description: "Verdeckte Objekte werden nicht gezeichnet", group: "leistung", defaultOn: true },
  { id: "iris", name: "Iris", description: "Shaderpacks benutzen", group: "extras", defaultOn: true },
  { id: "modmenu", name: "Mod Menu", description: "Liste aller Mods im Spiel", group: "extras", defaultOn: true },
  { id: "simple-voice-chat", name: "Simple Voice Chat", description: "Sprachchat (der Server braucht ihn auch)", group: "extras", defaultOn: false },
  { id: "fabric-api", name: "Fabric API", description: "Wird von fast allen Mods gebraucht", group: "extras", defaultOn: true },
];

export const STANDARD_ID_KEY = "opferclient-profile-id";

export function loadStandardId(): string | null {
  try {
    return localStorage.getItem(STANDARD_ID_KEY);
  } catch {
    return null;
  }
}

export function saveStandardId(id: string) {
  try {
    localStorage.setItem(STANDARD_ID_KEY, id);
  } catch {
    /* egal */
  }
}

export function modAvailable(mod: OpferMod, gameVersion: string): boolean {
  return !mod.onlyVersion || mod.onlyVersion === gameVersion;
}

/** Hat das Profil unsere Mod-Liste (Fabric + Opferclient-Paket)? */
export function hasOpferMods(profile: Profile | null | undefined): boolean {
  return !!profile && profile.loader === "fabric" && profile.selected_norisk_pack_id === OPFER_PACK_ID;
}

/** Ist ein Mod in diesem Profil an? (Gespeichert wird im Profil selbst, pro Version.) */
export function isModOn(profile: Profile, mod: OpferMod): boolean {
  if (!hasOpferMods(profile) || !modAvailable(mod, profile.game_version)) return false;
  const off = (profile.disabled_norisk_mods_detailed || []).some(
    (d) =>
      d.pack_id === OPFER_PACK_ID &&
      d.mod_id === mod.id &&
      d.game_version === profile.game_version &&
      d.loader === profile.loader,
  );
  return !off;
}
