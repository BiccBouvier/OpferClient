"use client";

import { Icon } from "@iconify/react";

import { launcherIcon } from "../../lib/launcher-meta";
import { useThemeStore } from "../../store/useThemeStore";
import type { ExternalLauncherId } from "../../types/launcherImport";

interface LauncherLogoProps {
  launcher: ExternalLauncherId;
  size?: "sm" | "md";
  className?: string;
}

export function LauncherLogo({ launcher, size = "md", className = "" }: LauncherLogoProps) {
  const accentColor = useThemeStore((state) => state.accentColor);
  const box = size === "sm" ? "h-8 w-8" : "h-11 w-11";

  return (
    <div
      className={`${box} flex flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border ${className}`}
      style={{
        backgroundColor: `color-mix(in srgb, var(--oc-ink) 6%, transparent)`,
        borderColor: `color-mix(in srgb, var(--oc-hl) 21%, transparent)`,
      }}
    >
      <Icon
        icon={launcherIcon(launcher)}
        className="h-1/2 w-1/2"
        style={{ color: accentColor.value }}
      />
    </div>
  );
}
