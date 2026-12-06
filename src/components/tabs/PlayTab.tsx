"use client";

import { useEffect } from "react";
import { ErrorMessage } from "../ui/ErrorMessage";
import { useMinecraftAuthStore } from "../../store/minecraft-auth-store";
import { useProfileStore } from "../../store/profile-store";
import { PlayerActionsDisplay } from "../launcher/PlayerActionsDisplay";
import { VersionPicker } from "../opferclient/VersionPicker";
import { ModsPanel } from "../opferclient/ModsPanel";
import { useOpferProfile } from "../opferclient/useOpferProfile";
import { OPFER_DEFAULT_VERSION } from "../opferclient/opferclient-config";

/**
 * Opferclient-Startseite: Spieler-Vorschau mit Start-Knopf, darüber der Versions-Button,
 * rechts die Mod-Schalter. Es gibt nur ein (unsichtbares) Profil.
 */
export function PlayTab() {
  const { loading, error: profilesError } = useProfileStore();
  const { activeAccount } = useMinecraftAuthStore();
  const { profile, prefs, busy, error, setVersion, setModEnabled } = useOpferProfile();

  useEffect(() => {
    document.title = "Opferclient";
  }, []);

  const gameVersion = profile?.game_version || OPFER_DEFAULT_VERSION;
  const versions = profile
    ? [{ id: profile.id, label: `Minecraft ${gameVersion}`, icon: "fabric", isCustom: true, profileId: profile.id }]
    : [];

  return (
    <div className="flex h-full relative">
      <div className="flex-grow flex flex-col items-center justify-center p-8 relative z-15">
        <div className="absolute top-6 left-6 z-20">
          <VersionPicker version={gameVersion} busy={busy} onChange={setVersion} />
        </div>

        <div className="relative z-10">
          {(profilesError || error) && !loading && (
            <ErrorMessage message={error || profilesError || "Unbekannter Fehler"} />
          )}

          <PlayerActionsDisplay
            displayMode="playerName"
            playerName={activeAccount?.minecraft_username || activeAccount?.username}
            launchButtonDefaultVersion={profile?.id || ""}
            onLaunchVersionChange={() => {}}
            launchButtonVersions={versions}
            className=""
            outline={{ strength: 4, thickness: 3, sensitivity: 0.1 }}
          />
        </div>
      </div>

      <div
        className="w-[340px] p-5 overflow-hidden flex flex-col relative z-10 backdrop-blur-lg"
        style={{ background: "rgba(20,22,30,0.55)", borderLeft: "1px solid rgba(255,255,255,0.08)" }}
      >
        <ModsPanel gameVersion={gameVersion} prefs={prefs} onToggle={setModEnabled} />
      </div>
    </div>
  );
}
