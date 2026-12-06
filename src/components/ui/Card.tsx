"use client";

import type React from "react";
import { forwardRef, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { getAccessibilityProps, type ComponentVariant } from "./design-system";

/*
 * Opferclient: Karten wie in OpferChat (.card): Blatt-Farbe, dünner Rand, runde Ecken. Kein Glas, kein 3D.
 */

interface CardProps {
  children: ReactNode;
  className?: string;
  variant?: ComponentVariant;
  withAnimation?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  onContextMenu?: (e: React.MouseEvent) => void;
  role?: string;
  ariaLabel?: string;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { children, className, variant = "default", withAnimation: _withAnimation, onClick, onContextMenu, role, ariaLabel },
  ref,
) {
  const accessibilityProps = getAccessibilityProps({ label: ariaLabel, disabled: false });

  const tone: React.CSSProperties =
    variant === "flat" || variant === "flat-secondary" || variant === "secondary"
      ? { background: "var(--oc-paper)", border: "1px solid var(--oc-line)" }
      : variant === "destructive"
        ? { background: "color-mix(in srgb, var(--oc-red) 10%, var(--oc-sheet))", border: "1px solid color-mix(in srgb, var(--oc-red) 45%, transparent)" }
        : variant === "warning"
          ? { background: "color-mix(in srgb, var(--oc-gold) 10%, var(--oc-sheet))", border: "1px solid color-mix(in srgb, var(--oc-gold) 45%, transparent)" }
          : variant === "success"
            ? { background: "color-mix(in srgb, var(--oc-green) 10%, var(--oc-sheet))", border: "1px solid color-mix(in srgb, var(--oc-green) 45%, transparent)" }
            : { background: "var(--oc-sheet)", border: "1px solid var(--oc-line)" };

  return (
    <div
      ref={ref}
      role={role || (onClick ? "button" : undefined)}
      tabIndex={onClick ? 0 : undefined}
      className={cn(
        "relative overflow-hidden",
        onClick && "cursor-pointer transition-colors hover:brightness-[1.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--oc-blue)]",
        className,
      )}
      style={{ borderRadius: 18, ...tone }}
      onClick={onClick}
      onContextMenu={onContextMenu}
      {...accessibilityProps}
    >
      {children}
    </div>
  );
});

Card.displayName = "Card";
