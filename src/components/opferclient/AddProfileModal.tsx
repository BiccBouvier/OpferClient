import { useEffect, useMemo, useState } from "react";
import { Modal } from "../ui/Modal";
import { OcIcon } from "./OcIcon";
import { loadReleaseVersions } from "./useOpferProfiles";
import { OPFERCHEATS_VERSION, OPFER_DEFAULT_VERSION } from "./opferclient-config";
import type { Profile } from "../../types/profile";

interface Props {
  /** Ohne Profil: neues anlegen. Mit Profil: Name und Version ändern. */
  profile?: Profile | null;
  onClose: () => void;
  onCreate?: (name: string, version: string, loader: "fabric" | "vanilla") => Promise<unknown>;
  onSave?: (profile: Profile, name: string, version: string) => Promise<unknown>;
}

/** "Profil hinzufügen" im OpferChat-Stil: Name, Art (mit/ohne Mods), Version aus einer durchsuchbaren Liste. */
export function AddProfileModal({ profile, onClose, onCreate, onSave }: Props) {
  const editing = !!profile;
  const [name, setName] = useState(profile?.name ?? "");
  const [loader, setLoader] = useState<"fabric" | "vanilla">(profile?.loader === "vanilla" ? "vanilla" : "fabric");
  const [version, setVersion] = useState(profile?.game_version ?? OPFER_DEFAULT_VERSION);
  const [versions, setVersions] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    loadReleaseVersions().then(setVersions);
  }, []);

  const shown = useMemo(() => {
    const q = query.trim();
    return q ? versions.filter((v) => v.includes(q)) : versions;
  }, [versions, query]);

  const submit = async () => {
    setSaving(true);
    setErr(null);
    try {
      if (editing && profile && onSave) await onSave(profile, name, version);
      else if (onCreate) await onCreate(name, version, loader);
      onClose();
    } catch (e) {
      setErr(String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={editing ? "Profil bearbeiten" : "Profil hinzufügen"}
      onClose={onClose}
      width="sm"
      footer={
        <div className="flex items-center justify-end gap-2">
          <button className="oc-btn ghost" onClick={onClose}>
            Abbrechen
          </button>
          <button className="oc-btn hl" disabled={saving || !version} onClick={submit}>
            <OcIcon name={editing ? "check" : "plus"} size={18} />
            {editing ? "Speichern" : "Erstellen"}
          </button>
        </div>
      }
    >
      <div className="px-6 pt-5 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="oc-label">Name</span>
          <input
            className="oc-fld"
            value={name}
            placeholder={`Minecraft ${version}`}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            autoFocus
          />
        </label>

        {!editing && (
          <div className="flex flex-col gap-1.5">
            <span className="oc-label">Art</span>
            <div className="oc-seg">
              <button className={loader === "fabric" ? "on" : ""} onClick={() => setLoader("fabric")}>
                Mit Mods (Fabric)
              </button>
              <button className={loader === "vanilla" ? "on" : ""} onClick={() => setLoader("vanilla")}>
                Vanilla
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="oc-label">Version</span>
            <span className="text-[12.5px]" style={{ color: "var(--oc-ink2)" }}>
              Gewählt: <b style={{ color: "var(--oc-ink)" }}>{version}</b>
            </span>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--oc-ink2)" }}>
              <OcIcon name="search" size={17} />
            </span>
            <input
              className="oc-fld"
              style={{ paddingLeft: 36 }}
              value={query}
              placeholder="Version suchen, z. B. 1.20"
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div
            className="max-h-[220px] overflow-y-auto custom-scrollbar grid grid-cols-3 gap-1.5 p-1.5"
            style={{ background: "var(--oc-paper)", border: "1px solid var(--oc-line)", borderRadius: 14 }}
          >
            {shown.length === 0 && (
              <div className="col-span-3 text-center py-6 text-[13px]" style={{ color: "var(--oc-ink2)" }}>
                {versions.length === 0 ? "Lädt …" : "Keine Version gefunden"}
              </div>
            )}
            {shown.map((v) => (
              <button
                key={v}
                onClick={() => setVersion(v)}
                className="oc-r10 text-[13.5px] py-2 px-2 flex items-center justify-center gap-1"
                style={{
                  borderRadius: 10,
                  fontWeight: 650,
                  background: v === version ? "var(--oc-ink)" : "transparent",
                  color: v === version ? "var(--oc-sheet)" : "var(--oc-ink)",
                }}
              >
                {v}
                {v === OPFERCHEATS_VERSION && loader === "fabric" && (
                  <span title="Opfercheats gibt es für diese Version">
                    <OcIcon name="zap" size={13} />
                  </span>
                )}
              </button>
            ))}
          </div>
          {loader === "fabric" && version !== OPFERCHEATS_VERSION && (
            <p className="text-[12.5px]" style={{ color: "var(--oc-ink2)" }}>
              Opfercheats gibt es nur für {OPFERCHEATS_VERSION}. Die anderen Mods werden geladen, wenn es sie für {version} gibt.
            </p>
          )}
        </div>

        {err && (
          <p className="text-[13px]" style={{ color: "var(--oc-red)" }}>
            {err}
          </p>
        )}
      </div>
    </Modal>
  );
}
