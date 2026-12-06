"use client";

import type React from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/utils";
import {
  getAccessibilityProps,
  type ComponentSize,
  type ComponentVariant,
} from "../design-system";
import { ocButtonColors } from "./Button";

/*
 * Opferclient: Symbol-Knöpfe wie in OpferChat (.ib): meist ohne Rahmen, beim Drüberfahren leicht hinterlegt.
 * Gleiche Props wie vorher.
 */

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ComponentVariant;
  displayVariant?: "button" | "ghost" | "themed-surface";
  size?: ComponentSize;
  icon: React.ReactNode;
  shadowDepth?: "default" | "short" | "none";
  label?: string;
  description?: string;
}

const SIZE: Record<ComponentSize, { box: string; icon: string }> = {
  xs: { box: "h-[30px] w-[30px]", icon: "w-4 h-4" },
  sm: { box: "h-[36px] w-[36px]", icon: "w-[18px] h-[18px]" },
  md: { box: "h-[42px] w-[42px]", icon: "w-5 h-5" },
  lg: { box: "h-[50px] w-[50px]", icon: "w-6 h-6" },
  xl: { box: "h-[58px] w-[58px]", icon: "w-7 h-7" },
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      variant = "default",
      displayVariant = "button",
      size = "md",
      disabled = false,
      icon,
      shadowDepth: _shadowDepth,
      onClick,
      label,
      description,
      style,
      ...props
    },
    ref,
  ) => {
    const accessibilityProps = getAccessibilityProps({ label, description, disabled });
    const s = SIZE[size] ?? SIZE.md;

    // Ghost-Anzeige und "default" sehen wie die OpferChat-Kopfzeilen-Knöpfe aus
    const plain =
      displayVariant === "ghost" ||
      variant === "ghost" ||
      ((variant === "default" || variant === "3d" || variant === "elevated") && displayVariant !== "themed-surface");

    let colors: React.CSSProperties;
    if (displayVariant === "themed-surface") {
      colors = { background: "var(--oc-sheet)", color: "var(--oc-ink)", border: "1px solid var(--oc-line)" };
    } else if (plain) {
      colors = { background: "transparent", color: "var(--oc-ink)", border: "1.5px solid transparent" };
    } else {
      colors = ocButtonColors(variant);
    }

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        className={cn(
          "relative inline-flex items-center justify-center flex-shrink-0 select-none transition-[background-color,filter] duration-150",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--oc-blue)] active:translate-y-px",
          plain || displayVariant === "themed-surface" ? "hover:bg-[var(--oc-hover)]" : "hover:brightness-[1.07]",
          disabled && "opacity-50 cursor-not-allowed active:translate-y-0",
          s.box,
          className,
        )}
        style={{ borderRadius: 12, ...colors, ...style }}
        onClick={(e) => {
          if (disabled) return;
          onClick?.(e);
        }}
        {...accessibilityProps}
        {...props}
      >
        <span className={cn("relative flex items-center justify-center", s.icon)} aria-hidden="true">
          {icon}
        </span>
      </button>
    );
  },
);

IconButton.displayName = "IconButton";
