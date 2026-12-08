"use client";

import { Icon } from "@iconify/react";
import { useMinecraftAuthStore } from "../../store/minecraft-auth-store";
import { useWelcomeStore } from "../../store/welcome-store";
import { useAddMinecraftAccount } from "../../hooks/useAddMinecraftAccount";
import { OcIcon, OcWordmark } from "../opferclient/OcIcon";

/**
 * Opferclient: Begrüßung beim ersten Start (noch kein Konto), im OpferChat-Stil.
 * Links kariertes Papier mit Schriftzug und kurzen Punkten, rechts ein Blatt mit der Anmeldung.
 * Liegt über der ganzen App und hat deshalb eigene Fenster-Knöpfe und einen Zieh-Bereich.
 */

const POINTS = [
  { icon: "zap", text: "Opfercheats mit einem Schalter (standardmäßig aus)" },
  { icon: "rocket", text: "Mehr FPS mit Sodium, Lithium & Co." },
  { icon: "layers", text: "Eigene Profile für jede Version" },
  { icon: "puzzle", text: "Mods direkt von Modrinth" },
];

export function WelcomeScreen() {
  const isLoading = useMinecraftAuthStore((s) => s.isLoading);
  const skip = useWelcomeStore((s) => s.skip);
  const { startLogin } = useAddMinecraftAccount();

  const handleWindow = async (action: "minimize" | "toggleMaximize" | "close") => {
    const mod = await import("@tauri-apps/api/window").catch(() => null);
    if (!mod) return;
    const win = mod.getCurrentWindow();
    if (action === "minimize") await win.minimize();
    else if (action === "toggleMaximize") await win.toggleMaximize();
    else await win.close();
  };

  return (
    <div className="fixed inset-0 z-[900] flex select-none oc-grid" style={{ color: "var(--oc-ink)" }}>
      {/* Zieh-Bereich und Fenster-Knöpfe */}
      <div data-tauri-drag-region className="absolute top-0 inset-x-0 h-12 z-30 flex items-center justify-end px-2 gap-0.5">
        <button className="oc-ib" title="Minimieren" onClick={() => handleWindow("minimize")}>
          <OcIcon name="minimize" size={18} />
        </button>
        <button className="oc-ib" title="Maximieren" onClick={() => handleWindow("toggleMaximize")}>
          <OcIcon name="maximize" size={16} />
        </button>
        <button className="oc-ib hover:!bg-[var(--oc-red)] hover:!text-white" title="Schließen" onClick={() => handleWindow("close")}>
          <OcIcon name="close" size={18} />
        </button>
      </div>

      {/* Linke Hälfte: Schriftzug und was der Launcher kann */}
      <div className="relative hidden md:flex flex-col justify-center flex-1 min-w-0 px-14 py-12" data-tauri-drag-region>
        <div className="flex items-center gap-4 oc-pop">
          <img src="/logo.png" alt="" className="w-16 h-16" style={{ borderRadius: 20 }} />
          <OcWordmark size={46} />
        </div>
        <h1 className="mt-8 text-[34px] leading-[1.15] max-w-[17ch] oc-pop" style={{ fontWeight: 800 }}>
          Dein Minecraft-Launcher von OpferChat.
        </h1>
        <div className="mt-8 flex flex-col gap-2.5 max-w-[30rem]">
          {POINTS.map((p, i) => (
            <div
              key={p.text}
              className="flex items-center gap-3 px-3 py-2.5 oc-pop"
              style={{
                background: "var(--oc-sheet)",
                border: "1px solid var(--oc-line)",
                borderRadius: 14,
                animationDelay: `${80 + i * 60}ms`,
              }}
            >
              <span
                className="flex items-center justify-center flex-shrink-0"
                style={{ width: 34, height: 34, borderRadius: 11, background: "var(--oc-hl)", color: "var(--oc-on-hl)" }}
              >
                <OcIcon name={p.icon} size={18} />
              </span>
              <span className="text-[14.5px]" style={{ fontWeight: 600 }}>
                {p.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Rechte Hälfte: Anmeldung */}
      <div
        className="relative w-full md:w-[clamp(24rem,36%,30rem)] flex-shrink-0 flex flex-col justify-center px-10 py-12"
        style={{ background: "var(--oc-sheet)", borderLeft: "1px solid var(--oc-line)" }}
      >
        <div className="flex flex-col items-center text-center oc-pop">
          <span
            className="flex items-center justify-center mb-6"
            style={{ width: 64, height: 64, borderRadius: 20, background: "var(--oc-paper)", border: "1px solid var(--oc-line)" }}
          >
            <OcIcon name="user" size={30} />
          </span>
          <h2 className="text-[28px]" style={{ fontWeight: 800 }}>
            Willkommen
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--oc-ink2)" }}>
            Melde dich mit deinem Microsoft-Konto an, auf dem du Minecraft gekauft hast. Danach kannst du direkt spielen.
          </p>

          <button
            onClick={startLogin}
            disabled={isLoading}
            className="oc-btn hl w-full mt-8"
            style={{ height: 56, fontSize: 16, fontWeight: 750 }}
          >
            <Icon icon={isLoading ? "svg-spinners:ring-resize" : "simple-icons:microsoft"} className="w-5 h-5" />
            {isLoading ? "Anmeldung läuft …" : "Mit Microsoft anmelden"}
          </button>

          <button onClick={skip} className="oc-btn ghost w-full mt-2.5" style={{ border: 0, color: "var(--oc-ink2)" }}>
            Erst mal ohne Konto umsehen
          </button>

          <p className="mt-8 pt-5 w-full text-[12px] leading-relaxed" style={{ borderTop: "1px solid var(--oc-line)", color: "var(--oc-ink2)" }}>
            Die Anmeldung läuft direkt über Microsoft. Dein Passwort sieht der Launcher nie, die Anmeldung bleibt nur auf
            deinem PC gespeichert.
          </p>
        </div>
      </div>
    </div>
  );
}
