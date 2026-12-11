import { useEffect, useState } from "react";
import type { Profile } from "../../types/profile";
import { ToggleSwitch } from "../ui/ToggleSwitch";
import { OcIcon } from "./OcIcon";
import { OPFER_MODS, hasOpferMods, isModOn, modAvailable, type OpferMod } from "./opferclient-config";

interface Props {
  profile: Profile | null;
  onToggle: (modId: string, enabled: boolean) => void;
}

// Opferclient: auf der Startseite nur noch die eigenen Mods. Leistungs-Mods, Iris usw. laufen im Hintergrund mit
// und lassen sich beim Profil unter "Inhalte" ein- und ausschalten.
const GROUPS: { id: OpferMod["group"]; title: string }[] = [{ id: "cheats", title: "Opfercheats" }];

/** Mod-Schalter für das gewählte Profil, aufgebaut wie die Einstellungs-Listen in OpferChat. */
export function ModsPanel({ profile, onToggle }: Props) {
  const version = profile?.game_version ?? "";
  const withMods = hasOpferMods(profile);
  // Schalter springen sofort um, auch wenn das Speichern einen Moment dauert
  const [pending, setPending] = useState<Record<string, boolean>>({});
  useEffect(() => setPending({}), [profile?.id, profile?.game_version, profile?.disabled_opfer_mods_detailed]);

  return (
    <div className="h-full flex flex-col min-h-0">
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-[19px]" style={{ fontWeight: 750 }}>
            Mods
          </h2>
          {profile && (
            <span className="oc-chip" style={{ padding: "3px 9px", fontSize: 12 }}>
              {profile.name}
            </span>
          )}
        </div>
        <p className="text-[12.5px] mt-1" style={{ color: "var(--oc-ink2)" }}>
          {withMods
            ? "Gilt nur für dieses Profil. FPS-Mods, Shader und Co. laufen automatisch mit."
            : "Dieses Profil ist Vanilla, also ganz ohne Mods."}
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-5 pb-5">
        {!withMods ? (
          <div
            className="mt-2 p-4 text-[13.5px] flex gap-3 items-start"
            style={{ background: "var(--oc-paper)", border: "1px dashed var(--oc-line)", borderRadius: 14, color: "var(--oc-ink2)" }}
          >
            <OcIcon name="puzzle" size={20} />
            <span>Leg unter „Profile“ ein Fabric-Profil an, wenn du Mods willst.</span>
          </div>
        ) : (
          GROUPS.map((g) => (
            <div key={g.id} className="mt-3 first:mt-0">
              <div className="oc-label mb-1">{g.title}</div>
              <div>
                {OPFER_MODS.filter((m) => m.group === g.id).map((m) => {
                  const available = !!profile && modAvailable(m, version);
                  const on = available && (pending[m.id] ?? (!!profile && isModOn(profile, m)));
                  const isCheat = m.group === "cheats";
                  return (
                    <div
                      key={m.id}
                      className="oc-row"
                      style={{
                        opacity: available ? 1 : 0.5,
                        ...(isCheat
                          ? {
                              background: on ? "var(--oc-sel)" : "transparent",
                              border: "1.5px solid color-mix(in srgb, var(--oc-hl) 35%, transparent)",
                              borderRadius: 14,
                              padding: "10px 12px",
                              marginTop: 4,
                            }
                          : {}),
                      }}
                    >
                      {isCheat && (
                        <span
                          className="flex items-center justify-center flex-shrink-0"
                          style={{ width: 36, height: 36, borderRadius: 11, background: "var(--oc-hl)", color: "var(--oc-on-hl)" }}
                        >
                          <OcIcon name="zap" size={19} />
                        </span>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-[14.5px] truncate" style={{ fontWeight: 650 }}>
                          {m.name}
                        </div>
                        <div className="text-[12.5px] truncate" style={{ color: "var(--oc-ink2)" }}>
                          {available ? m.description : `Gibt es nur für Minecraft ${m.onlyVersion}`}
                        </div>
                      </div>
                      <ToggleSwitch checked={on} disabled={!available} onChange={(v) => {
                          setPending((p) => ({ ...p, [m.id]: v }));
                          onToggle(m.id, v);
                        }} size="md" />
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
        {withMods && (
          <div className="mt-4">
            <div className="oc-label mb-1">OpferChat</div>
            <div
              className="oc-row"
              style={{ border: "1.5px dashed var(--oc-line)", borderRadius: 14, padding: "10px 12px", marginTop: 4, opacity: 0.75 }}
            >
              <span
                className="flex items-center justify-center flex-shrink-0"
                style={{ width: 36, height: 36, borderRadius: 11, background: "var(--oc-paper)", color: "var(--oc-ink)" }}
              >
                <OcIcon name="bubble" size={19} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-[14.5px] truncate" style={{ fontWeight: 650 }}>
                  OpferChat im Spiel
                </div>
                <div className="text-[12.5px] truncate" style={{ color: "var(--oc-ink2)" }}>
                  Kommt bald: deine Chats direkt in Minecraft
                </div>
              </div>
              <ToggleSwitch checked={false} disabled onChange={() => undefined} size="md" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
