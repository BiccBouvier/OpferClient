import { ToggleSwitch } from "../ui/ToggleSwitch";
import { OPFER_MODS, modAvailable, type OpferMod } from "./opferclient-config";

interface Props {
  gameVersion: string;
  prefs: Record<string, boolean>;
  onToggle: (modId: string, enabled: boolean) => void;
}

const GROUPS: { id: OpferMod["group"]; title: string }[] = [
  { id: "cheats", title: "Opfercheats" },
  { id: "leistung", title: "Leistung" },
  { id: "extras", title: "Extras" },
];

/** Mod-Liste auf der Startseite: alles einzeln an/aus. Opfercheats ist standardmäßig aus. */
export function ModsPanel({ gameVersion, prefs, onToggle }: Props) {
  return (
    <div className="h-full flex flex-col">
      <h2 className="text-lg font-bold mb-1" style={{ color: "#E9E9F7" }}>Mods</h2>
      <p className="text-xs mb-4" style={{ color: "#8B8DB0" }}>
        Gilt für alle Versionen. Mods, die es für Minecraft {gameVersion} nicht gibt, werden übersprungen.
      </p>
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-5">
        {GROUPS.map((g) => (
          <div key={g.id}>
            <div className="text-[11px] uppercase tracking-wider mb-2" style={{ color: "#8B8DB0" }}>{g.title}</div>
            <div className="space-y-2">
              {OPFER_MODS.filter((m) => m.group === g.id).map((m) => {
                const available = modAvailable(m, gameVersion);
                const on = (prefs[m.id] ?? m.defaultOn) && available;
                return (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-2xl"
                    style={{
                      background: m.group === "cheats" ? "rgba(254,225,77,0.08)" : "rgba(29,35,64,0.7)",
                      border: `1px solid ${m.group === "cheats" ? "rgba(254,225,77,0.25)" : "rgba(255,255,255,0.08)"}`,
                      opacity: available ? 1 : 0.5,
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate" style={{ color: "#E9E9F7" }}>{m.name}</div>
                      <div className="text-xs truncate" style={{ color: "#8B8DB0" }}>
                        {available ? m.description : `Nur für Minecraft ${m.onlyVersion}`}
                      </div>
                    </div>
                    <ToggleSwitch checked={on} disabled={!available} onChange={(v) => onToggle(m.id, v)} size="sm" />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
