import { useRef, useState } from "react";
import type { Profile } from "../../types/profile";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { OcIcon } from "./OcIcon";
import { hasOpferMods } from "./opferclient-config";

/** Kachel für ein Profil, wie die Avatare in der OpferChat-Chatliste (Gruppen = abgerundetes Quadrat). */
export function ProfileTile({ profile, isStandard, size = 46 }: { profile: Profile; isStandard: boolean; size?: number }) {
  const letter = (profile.name.trim()[0] || "?").toUpperCase();
  return (
    <span
      className="flex items-center justify-center flex-shrink-0 select-none"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.3),
        background: isStandard ? "var(--oc-hl)" : "var(--oc-paper)",
        color: isStandard ? "var(--oc-on-hl)" : "var(--oc-ink)",
        border: isStandard ? "0" : "1px solid var(--oc-line)",
        fontWeight: 750,
        fontSize: Math.round(size * 0.4),
      }}
    >
      {isStandard ? <OcIcon name="play" size={Math.round(size * 0.48)} /> : letter}
    </span>
  );
}

export function profileSubtitle(profile: Profile): string {
  const kind = hasOpferMods(profile) ? "Fabric mit Mods" : profile.loader === "vanilla" ? "Vanilla" : profile.loader;
  return `Minecraft ${profile.game_version} · ${kind}`;
}

interface SwitcherProps {
  profiles: Profile[];
  active: Profile | null;
  standardId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onManage: () => void;
}

/** Profil-Auswahl auf der Startseite. */
export function ProfileSwitcher({ profiles, active, standardId, onSelect, onAdd, onManage }: SwitcherProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        ref={ref}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-3 pl-2 pr-3 py-2 transition-colors hover:bg-[var(--oc-hover)]"
        style={{ border: "1.5px solid var(--oc-line)", borderRadius: 14, background: "var(--oc-paper)", minWidth: 230 }}
      >
        {active ? <ProfileTile profile={active} isStandard={active.id === standardId} size={36} /> : <span style={{ width: 36, height: 36 }} />}
        <span className="flex-1 min-w-0 text-left">
          <span className="block text-[11.5px]" style={{ color: "var(--oc-ink2)", fontWeight: 600 }}>
            Profil
          </span>
          <span className="block truncate text-[14.5px]" style={{ fontWeight: 700 }}>
            {active ? active.name : "Lädt …"}
          </span>
        </span>
        <OcIcon name="down" size={17} style={{ color: "var(--oc-ink2)" }} />
      </button>

      <Dropdown isOpen={open} onClose={() => setOpen(false)} triggerRef={ref} width={300} align="start">
        <div className="py-1.5 max-h-[340px] overflow-y-auto custom-scrollbar">
          {profiles.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                onSelect(p.id);
                setOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-[var(--oc-hover)]"
              style={{ borderRadius: 0, background: active?.id === p.id ? "var(--oc-sel)" : undefined }}
            >
              <ProfileTile profile={p} isStandard={p.id === standardId} size={34} />
              <span className="flex-1 min-w-0">
                <span className="block truncate text-[14px]" style={{ fontWeight: 650 }}>
                  {p.name}
                </span>
                <span className="block truncate text-[12px]" style={{ color: "var(--oc-ink2)" }}>
                  {profileSubtitle(p)}
                </span>
              </span>
              {active?.id === p.id && <OcIcon name="check" size={17} />}
            </button>
          ))}
        </div>
        <div className="h-px" style={{ background: "var(--oc-line)" }} />
        <div className="p-1.5 flex flex-col">
          <button
            onClick={() => {
              setOpen(false);
              onAdd();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 text-left text-[14px] hover:bg-[var(--oc-hover)]"
            style={{ borderRadius: 10, fontWeight: 650 }}
          >
            <OcIcon name="plus" size={18} /> Profil hinzufügen
          </button>
          <button
            onClick={() => {
              setOpen(false);
              onManage();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 text-left text-[14px] hover:bg-[var(--oc-hover)]"
            style={{ borderRadius: 10, fontWeight: 650, color: "var(--oc-ink2)" }}
          >
            <OcIcon name="layers" size={18} /> Profile verwalten
          </button>
        </div>
      </Dropdown>
    </>
  );
}
