// Opferclient: feste Einstellungen des Launchers (ein unsichtbares Profil, eigene Mod-Liste)

export const OPFER_PACK_ID = "opferclient";
export const OPFER_PROFILE_NAME = "Opferclient";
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
  { id: "opfercheats", name: "Opfercheats", description: "Unser Cheat-Client. Nur für 1.21.11. Nicht auf Servern benutzen, die das verbieten.", group: "cheats", defaultOn: false, onlyVersion: OPFERCHEATS_VERSION },
  { id: "sodium", name: "Sodium", description: "Deutlich mehr FPS", group: "leistung", defaultOn: true },
  { id: "lithium", name: "Lithium", description: "Schnellere Spiellogik", group: "leistung", defaultOn: true },
  { id: "ferrite-core", name: "FerriteCore", description: "Weniger Arbeitsspeicher", group: "leistung", defaultOn: true },
  { id: "entityculling", name: "Entity Culling", description: "Verdeckte Objekte werden nicht gezeichnet", group: "leistung", defaultOn: true },
  { id: "iris", name: "Iris", description: "Shaderpacks benutzen", group: "extras", defaultOn: true },
  { id: "modmenu", name: "Mod Menu", description: "Liste aller Mods im Spiel", group: "extras", defaultOn: true },
  { id: "simple-voice-chat", name: "Simple Voice Chat", description: "Sprachchat (der Server braucht ihn auch)", group: "extras", defaultOn: false },
  { id: "fabric-api", name: "Fabric API", description: "Wird von fast allen Mods gebraucht", group: "extras", defaultOn: true },
];

const PREFS_KEY = "opferclient-mods";
const PROFILE_KEY = "opferclient-profile-id";

export function loadModPrefs(): Record<string, boolean> {
  const prefs: Record<string, boolean> = {};
  for (const m of OPFER_MODS) prefs[m.id] = m.defaultOn;
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) Object.assign(prefs, JSON.parse(raw));
  } catch {
    /* Standardwerte */
  }
  return prefs;
}

export function saveModPrefs(prefs: Record<string, boolean>) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* egal */
  }
}

export function loadProfileId(): string | null {
  try {
    return localStorage.getItem(PROFILE_KEY);
  } catch {
    return null;
  }
}

export function saveProfileId(id: string) {
  try {
    localStorage.setItem(PROFILE_KEY, id);
  } catch {
    /* egal */
  }
}

export function modAvailable(mod: OpferMod, gameVersion: string): boolean {
  return !mod.onlyVersion || mod.onlyVersion === gameVersion;
}
