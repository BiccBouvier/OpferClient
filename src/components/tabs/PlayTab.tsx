"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMinecraftAuthStore } from "../../store/minecraft-auth-store";
import { useProfileLaunch } from "../../hooks/useProfileLaunch";
import { PlayerRig, PLAYER_RIG_HEIGHT, PLAYER_RIG_WIDTH } from "../launcher/PlayerRig";
import { ModsPanel } from "../opferclient/ModsPanel";
import { useOpferProfiles } from "../opferclient/useOpferProfiles";
import { ProfileSwitcher, profileSubtitle } from "../opferclient/ProfileBits";
import { AddProfileModal } from "../opferclient/AddProfileModal";
import { OcIcon } from "../opferclient/OcIcon";

/**
 * Opferclient-Startseite im OpferChat-Stil:
 * links eine Karte mit deiner Figur, Profil-Auswahl und dem großen gelben Spielen-Knopf,
 * rechts die Mod-Schalter für das gewählte Profil.
 */
export function PlayTab() {
  const navigate = useNavigate();
  const { activeAccount } = useMinecraftAuthStore();
  const opfer = useOpferProfiles();
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    document.title = "Opferclient";
  }, []);

  const name = activeAccount?.minecraft_username || activeAccount?.username;

  return (
    <div className="h-full flex gap-4 px-4 pb-4 overflow-hidden">
      <section className="oc-card flex-1 min-w-0 flex flex-col overflow-hidden oc-pop">
        <div className="flex items-start justify-between gap-4 px-6 pt-5">
          <div className="min-w-0">
            <div className="oc-label">Startseite</div>
            <h1 className="text-[26px] leading-tight mt-1 truncate" style={{ fontWeight: 750 }}>
              {name ? `Hey ${name}` : "Willkommen"}
            </h1>
          </div>
          <ProfileSwitcher
            profiles={opfer.all}
            active={opfer.active}
            standardId={opfer.standardId}
            onSelect={opfer.setActive}
            onAdd={() => setAdding(true)}
            onManage={() => navigate("/profiles")}
          />
        </div>

        <RigArea playerName={name} />

        <div className="px-6 pb-6">
          {opfer.active ? (
            <LaunchBar key={opfer.active.id} profileId={opfer.active.id} subtitle={`${opfer.active.name} · ${profileSubtitle(opfer.active)}`} />
          ) : (
            <div className="h-[64px] flex items-center justify-center text-[14px]" style={{ color: "var(--oc-ink2)" }}>
              {opfer.error ? `Fehler: ${opfer.error}` : "Profil wird vorbereitet …"}
            </div>
          )}
        </div>
      </section>

      <aside className="oc-card w-[340px] flex-shrink-0 overflow-hidden oc-pop">
        <ModsPanel
          profile={opfer.active}
          onToggle={(modId, enabled) => opfer.active && opfer.setModEnabled(opfer.active, modId, enabled)}
        />
      </aside>

      {adding && <AddProfileModal onClose={() => setAdding(false)} onCreate={opfer.createProfile} />}
    </div>
  );
}

/** Die Figur, passend verkleinert wenn das Fenster klein ist. Dahinter ein Textmarker-Kreis. */
function RigArea({ playerName }: { playerName?: string | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const h = el.clientHeight;
      const w = el.clientWidth;
      setScale(Math.max(0.5, Math.min(1, (h - 8) / PLAYER_RIG_HEIGHT, (w - 8) / PLAYER_RIG_WIDTH)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="flex-1 min-h-0 relative flex items-center justify-center overflow-hidden">
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: 300 * scale,
          height: 300 * scale,
          background: "radial-gradient(circle, color-mix(in srgb, var(--oc-hl) 16%, transparent) 0%, transparent 70%)",
        }}
      />
      <div style={{ transform: `scale(${scale})`, transformOrigin: "center" }}>
        <PlayerRig playerName={playerName} />
      </div>
    </div>
  );
}

/** Großer Spielen-Knopf. Während des Starts zeigt er den Fortschritt und wird zu "Abbrechen". */
function LaunchBar({ profileId, subtitle }: { profileId: string; subtitle: string }) {
  const { handleLaunch, isLaunching, statusMessage } = useProfileLaunch({ profileId });

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleLaunch}
        className="oc-btn flex-1"
        style={{
          height: 64,
          fontSize: 19,
          fontWeight: 800,
          background: isLaunching ? "var(--oc-paper)" : "var(--oc-hl)",
          color: isLaunching ? "var(--oc-ink)" : "var(--oc-on-hl)",
          border: isLaunching ? "1.5px solid var(--oc-line)" : "0",
          borderRadius: 16,
          justifyContent: "flex-start",
          paddingLeft: 20,
          gap: 14,
        }}
      >
        <span
          className="flex items-center justify-center flex-shrink-0"
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: isLaunching ? "var(--oc-sheet)" : "var(--oc-on-hl)",
            color: isLaunching ? "var(--oc-ink)" : "var(--oc-hl)",
          }}
        >
          <OcIcon name={isLaunching ? "stop" : "play"} size={22} />
        </span>
        <span className="flex flex-col items-start min-w-0 leading-tight">
          <span>{isLaunching ? "Abbrechen" : "Spielen"}</span>
          <span className="text-[12.5px] truncate max-w-full" style={{ fontWeight: 600, opacity: 0.75 }}>
            {isLaunching ? statusMessage || "Wird gestartet …" : subtitle}
          </span>
        </span>
      </button>
    </div>
  );
}
