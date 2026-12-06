import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { loadReleaseVersions } from "./useOpferProfile";
import { OPFERCHEATS_VERSION } from "./opferclient-config";

interface Props {
  version: string;
  busy?: boolean;
  onChange: (version: string) => void;
}

/** Versions-Button auf der Startseite (Standard 1.21.11). */
export function VersionPicker({ version, busy, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [versions, setVersions] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && versions.length === 0) loadReleaseVersions().then(setVersions);
  }, [open, versions.length]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const shown = useMemo(
    () => versions.filter((v) => v.toLowerCase().includes(filter.trim().toLowerCase())),
    [versions, filter],
  );

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={busy}
        className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors"
        style={{ background: "rgba(29,35,64,0.85)", border: "1px solid rgba(255,255,255,0.12)", color: "#E9E9F7" }}
      >
        <Icon icon="solar:box-bold" className="w-4 h-4" style={{ color: "#FEE14D" }} />
        <span>Minecraft {version}</span>
        <Icon icon={busy ? "svg-spinners:180-ring" : "solar:alt-arrow-down-linear"} className="w-4 h-4 opacity-70" />
      </button>
      {open && (
        <div
          className="absolute z-50 mt-2 w-56 rounded-2xl p-2 shadow-2xl"
          style={{ background: "#14161E", border: "1px solid rgba(255,255,255,0.1)" }}
        >
          <input
            autoFocus
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Version suchen …"
            className="w-full mb-2 px-3 py-1.5 rounded-xl text-sm outline-none"
            style={{ background: "#1D2340", color: "#E9E9F7", border: "1px solid rgba(255,255,255,0.08)" }}
          />
          <div className="max-h-72 overflow-y-auto custom-scrollbar">
            {shown.length === 0 && <div className="px-3 py-2 text-sm text-white/50">Lade …</div>}
            {shown.map((v) => (
              <button
                key={v}
                onClick={() => {
                  setOpen(false);
                  onChange(v);
                }}
                className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-sm text-left hover:bg-white/10"
                style={{ color: v === version ? "#FEE14D" : "#E9E9F7" }}
              >
                <span>{v}</span>
                {v === OPFERCHEATS_VERSION && <span className="text-[10px] text-white/50">Opfercheats</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
