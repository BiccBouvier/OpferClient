"use client";

import React, { useState } from "react";
import { cn } from "../../lib/utils";
import { getAccessibilityProps } from "./design-system";

/*
 * Opferclient: Flächen wie eine OpferChat-Zeile/Karte. Beim Drüberfahren leicht heller,
 * "alwaysActive" bekommt den gelben Textmarker-Hauch (wie ein ausgewählter Chat).
 */

interface ThemedSurfaceProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  onContextMenu?: (event: React.MouseEvent<HTMLDivElement>) => void;
  surfaceRef?: React.Ref<HTMLDivElement>;
  alwaysActive?: boolean;
  baseColorHex?: string;
  borderVisibility?: {
    top?: boolean;
    bottom?: boolean;
    left?: boolean;
    right?: boolean;
  };
  style?: React.CSSProperties;
  role?: string;
  ariaLabel?: string;
}

const isValidHex = (hex: string | undefined): hex is string =>
  !!hex && (/^#[0-9A-F]{6}$/i.test(hex) || /^#[0-9A-F]{8}$/i.test(hex));

export function ThemedSurface({
  children,
  className,
  onClick,
  onContextMenu,
  surfaceRef,
  alwaysActive = false,
  baseColorHex,
  borderVisibility,
  style: incomingStyle,
  role,
  ariaLabel,
}: ThemedSurfaceProps) {
  const [hovered, setHovered] = useState(false);
  const accessibilityProps = getAccessibilityProps({ label: ariaLabel });

  const { top = true, bottom = true, left = true, right = true } = borderVisibility || {};
  const custom = isValidHex(baseColorHex) ? baseColorHex.substring(0, 7) : null;

  const lineColor = alwaysActive
    ? custom
      ? `${custom}99`
      : "color-mix(in srgb, var(--oc-hl) 45%, transparent)"
    : "var(--oc-line)";

  const background = alwaysActive
    ? custom
      ? `${custom}1f`
      : "var(--oc-sel)"
    : hovered && onClick
      ? "var(--oc-sheet2)"
      : "var(--oc-sheet)";

  return (
    <div
      ref={surfaceRef}
      role={role || (onClick ? "button" : undefined)}
      tabIndex={onClick ? 0 : undefined}
      className={cn(
        "relative p-3 transition-colors duration-150 w-full select-none border",
        onClick && "cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--oc-blue)]",
        className,
      )}
      style={{
        borderRadius: 14,
        background,
        borderTopColor: top ? lineColor : "transparent",
        borderBottomColor: bottom ? lineColor : "transparent",
        borderLeftColor: left ? lineColor : "transparent",
        borderRightColor: right ? lineColor : "transparent",
        ...incomingStyle,
      }}
      onClick={onClick}
      onContextMenu={onContextMenu}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      {...accessibilityProps}
    >
      {children}
    </div>
  );
}
