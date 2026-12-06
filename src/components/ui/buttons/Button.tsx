"use client";

import type React from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/utils";
import {
  getAccessibilityProps,
  type ComponentSize,
  type ComponentVariant,
} from "../design-system";

/*
 * Opferclient: Knöpfe im OpferChat-Stil. Flach, runde Ecken, kräftige Schrift.
 * Die Props sind dieselben wie vorher, damit alle Seiten weiter funktionieren.
 */

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ComponentVariant;
  size?: ComponentSize;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  shadowDepth?: "default" | "short" | "none";
  widthClassName?: string;
  heightClassName?: string;
  label?: string;
  description?: string;
}

export function ocButtonColors(variant: ComponentVariant | undefined): React.CSSProperties {
  switch (variant) {
    case "secondary":
    case "flat-secondary":
      return {
        background: "transparent",
        color: "var(--oc-ink)",
        border: "1.5px solid var(--oc-line)",
      };
    case "flat":
      return {
        background: "var(--oc-sel)",
        color: "var(--oc-ink)",
        border: "1.5px solid color-mix(in srgb, var(--oc-hl) 35%, transparent)",
      };
    case "ghost":
      return { background: "transparent", color: "var(--oc-ink)", border: "1.5px solid transparent" };
    case "destructive":
      return { background: "var(--oc-red)", color: "#fff", border: "1.5px solid var(--oc-red)" };
    case "warning":
      return { background: "var(--oc-gold)", color: "#1d2340", border: "1.5px solid var(--oc-gold)" };
    case "success":
      return { background: "var(--oc-green)", color: "#0f2a1c", border: "1.5px solid var(--oc-green)" };
    case "info":
      return { background: "var(--oc-blue)", color: "#141a3a", border: "1.5px solid var(--oc-blue)" };
    case "default":
    case "3d":
    case "elevated":
    default:
      return { background: "var(--oc-hl)", color: "var(--oc-on-hl)", border: "1.5px solid var(--oc-hl)" };
  }
}

const SIZE_CLASSES: Record<ComponentSize, string> = {
  xs: "h-[32px] px-3 text-xs gap-1.5",
  sm: "h-[38px] px-4 text-[13.5px] gap-2",
  md: "h-[44px] px-5 text-[14.5px] gap-2",
  lg: "h-[52px] px-6 text-base gap-2.5",
  xl: "h-[60px] px-8 text-lg gap-3",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      variant = "default",
      size = "md",
      disabled = false,
      icon,
      iconPosition = "left",
      shadowDepth: _shadowDepth,
      onClick,
      widthClassName,
      heightClassName,
      label,
      description,
      style,
      ...props
    },
    ref,
  ) => {
    const accessibilityProps = getAccessibilityProps({ label, description, disabled });
    const isGhost = variant === "ghost";

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        className={cn(
          "relative inline-flex items-center justify-center whitespace-nowrap font-semibold select-none",
          "transition-[filter,background-color,transform] duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--oc-blue)]",
          "active:translate-y-px",
          isGhost ? "hover:bg-[var(--oc-hover)]" : "hover:brightness-[1.07]",
          disabled && "opacity-50 cursor-not-allowed active:translate-y-0 hover:brightness-100",
          SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
          widthClassName,
          heightClassName,
          className,
        )}
        style={{
          borderRadius: 12,
          ...ocButtonColors(variant),
          ...style,
        }}
        onClick={(e) => {
          if (disabled) return;
          onClick?.(e);
        }}
        {...accessibilityProps}
        {...props}
      >
        {icon && iconPosition === "left" && <span className="flex items-center">{icon}</span>}
        {children !== undefined && children !== null && children !== false && <span>{children}</span>}
        {icon && iconPosition === "right" && <span className="flex items-center">{icon}</span>}
      </button>
    );
  },
);

Button.displayName = "Button";
