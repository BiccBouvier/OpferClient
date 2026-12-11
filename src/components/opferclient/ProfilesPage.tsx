"use client";

import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import type { Profile } from "../../types/profile";
import * as ProfileService from "../../services/profile-service";
import { useProfileSettingsStore } from "../../store/profile-settings-store";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { Modal } from "../ui/Modal";
import { OcIcon } from "./OcIcon";
import { AddProfileModal } from "./AddProfileModal";
import { ProfileTile, profileSubtitle } from "./ProfileBits";
import { useOpferProfiles } from "./useOpferProfiles";

/**
 * Profile-Seite: oben das Standard-Profil (1.21.11), darunter deine eigenen.
 * Keine vorgefertigten Profile, nur "Hinzufügen".
 */
export function ProfilesPage() {
  const navigate = useNavigate();
  const opfer = useOpferProfiles();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Profile | null>(null);
  const [deleting, setDeleting] = useState<Profile | null>(null);

  const play = (p: Profile) => {
    opfer.setActive(p.id);
    navigate("/play");
  };

  return (
    <div className="h-full overflow-y-auto custom-scrollbar px-4 pb-6">
      <div className="max-w-[880px] mx-auto oc-pop">
        <div className="flex items-end justify-between gap-4 pt-1 pb-4">
          <div>
            <div className="oc-label">Profile</div>
            <h1 className="text-[26px] leading-tight mt-1" style={{ fontWeight: 750 }}>
              Deine Profile
            </h1>
            <p className="text-[13.5px] mt-1" style={{ color: "var(--oc-ink2)" }}>
              Jedes Profil hat seine eigene Version, eigene Welten und eigene Mod-Schalter.
            </p>
          </div>
          <button className="oc-btn hl" onClick={() => setAdding(true)}>
            <OcIcon name="plus" size={18} /> Hinzufügen
          </button>
        </div>

        <div className="oc-card overflow-hidden">
          {opfer.all.length === 0 && (
            <div className="p-8 text-center text-[14px]" style={{ color: "var(--oc-ink2)" }}>
              {opfer.error ? `Fehler: ${opfer.error}` : "Profile werden geladen …"}
            </div>
          )}
          {opfer.all.map((p, i) => {
            const isStandard = p.id === opfer.standardId;
            const isActive = opfer.active?.id === p.id;
            return (
              <div
                key={p.id}
                className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-[var(--oc-hover)] cursor-pointer"
                style={{
                  borderTop: i === 0 ? "0" : "1px solid var(--oc-line)",
                  background: isActive ? "var(--oc-sel)" : undefined,
                }}
                onClick={() => {
                  // Antippen öffnet das Profil (Inhalte, Welten, Einstellungen) und wählt es gleichzeitig aus
                  opfer.setActive(p.id);
                  navigate(`/profiles/${p.id}`);
                }}
              >
                <ProfileTile profile={p} isStandard={isStandard} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="truncate text-[15.5px]" style={{ fontWeight: 700 }}>
                      {p.name}
                    </span>
                    {isStandard && <span className="oc-chip hl" style={{ padding: "1px 8px", fontSize: 11.5 }}>Standard</span>}
                    {isActive && !isStandard && (
                      <span className="oc-chip" style={{ padding: "1px 8px", fontSize: 11.5 }}>
                        Ausgewählt
                      </span>
                    )}
                  </div>
                  <div className="text-[13px] truncate mt-0.5" style={{ color: "var(--oc-ink2)" }}>
                    {profileSubtitle(p)}
                    {isStandard && " · lässt sich nicht löschen"}
                  </div>
                </div>
                <button
                  className="oc-btn sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    play(p);
                  }}
                >
                  <OcIcon name="play" size={16} /> Spielen
                </button>
                <RowMenu
                  profile={p}
                  isStandard={isStandard}
                  onEdit={() => setEditing(p)}
                  onDelete={() => setDeleting(p)}
                  onContent={() => navigate(`/profiles/${p.id}`)}
                />
              </div>
            );
          })}
          <button
            className="w-full flex items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-[var(--oc-hover)]"
            style={{ borderTop: opfer.all.length ? "1px solid var(--oc-line)" : "0", borderRadius: 0 }}
            onClick={() => setAdding(true)}
          >
            <span
              className="flex items-center justify-center flex-shrink-0"
              style={{ width: 46, height: 46, borderRadius: 14, border: "1.5px dashed var(--oc-ink2)", color: "var(--oc-ink2)" }}
            >
              <OcIcon name="plus" size={22} />
            </span>
            <span className="text-[15px]" style={{ fontWeight: 650, color: "var(--oc-ink2)" }}>
              Profil hinzufügen
            </span>
          </button>
        </div>
      </div>

      {adding && <AddProfileModal onClose={() => setAdding(false)} onCreate={opfer.createProfile} />}
      {editing && (
        <AddProfileModal
          profile={editing}
          onClose={() => setEditing(null)}
          onSave={async (p, name, version) => {
            if (name.trim() && name.trim() !== p.name) await opfer.renameProfile(p, name);
            if (version !== p.game_version) await opfer.setVersion(p, version);
          }}
        />
      )}
      {deleting && (
        <Modal
          title="Profil löschen?"
          onClose={() => setDeleting(null)}
          width="sm"
          footer={
            <div className="flex justify-end gap-2">
              <button className="oc-btn ghost" onClick={() => setDeleting(null)}>
                Abbrechen
              </button>
              <button
                className="oc-btn red"
                disabled={opfer.busy}
                onClick={async () => {
                  try {
                    await opfer.deleteProfile(deleting.id);
                    toast.success(`„${deleting.name}“ gelöscht`);
                  } catch (e) {
                    toast.error(`Löschen ging nicht: ${String(e)}`);
                  }
                  setDeleting(null);
                }}
              >
                <OcIcon name="trash" size={17} /> Löschen
              </button>
            </div>
          }
        >
          <p className="px-6 pt-5 text-[14px]" style={{ color: "var(--oc-ink2)" }}>
            „<b style={{ color: "var(--oc-ink)" }}>{deleting.name}</b>“ wird mit allen Welten, Screenshots und Einstellungen
            dieses Profils gelöscht. Das kann man nicht rückgängig machen.
          </p>
        </Modal>
      )}
    </div>
  );
}

function RowMenu({
  profile,
  isStandard,
  onEdit,
  onDelete,
  onContent,
}: {
  profile: Profile;
  isStandard: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onContent: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const openSettings = useProfileSettingsStore((s) => s.openModal);

  const item = (icon: string, label: string, action: () => void, danger = false) => (
    <button
      onClick={(e) => {
        e.stopPropagation();
        setOpen(false);
        action();
      }}
      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-[14px] hover:bg-[var(--oc-hover)]"
      style={{ borderRadius: 0, fontWeight: 600, color: danger ? "var(--oc-red)" : "var(--oc-ink)" }}
    >
      <OcIcon name={icon} size={18} /> {label}
    </button>
  );

  return (
    <>
      <button
        ref={ref}
        className="oc-ib"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        title="Mehr"
      >
        <OcIcon name="more" size={20} />
      </button>
      <Dropdown isOpen={open} onClose={() => setOpen(false)} triggerRef={ref} width={230}>
        <div className="py-1">
          {!isStandard && item("pen", "Name und Version", onEdit)}
          {item("puzzle", "Inhalte (Mods, Welten …)", onContent)}
          {item("sliders", "Einstellungen (RAM, Java …)", () => openSettings(profile))}
          {item("folder", "Ordner öffnen", () => {
            ProfileService.openProfileFolder(profile.id).catch((e) => toast.error(String(e)));
          })}
          {!isStandard && (
            <>
              <div className="h-px my-1" style={{ background: "var(--oc-line)" }} />
              {item("trash", "Löschen", onDelete, true)}
            </>
          )}
        </div>
      </Dropdown>
    </>
  );
}
