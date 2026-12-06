"use client";

import { cn } from "../../lib/utils";

/*
 * Opferclient: Schalter wie in OpferChat (.sw2): grau aus, gelb an, weißer Knopf.
 * Gleiche Props wie vorher.
 */

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: { w: 38, h: 22, knob: 16 },
  md: { w: 46, h: 26, knob: 20 },
  lg: { w: 52, h: 30, knob: 24 },
};

export function ToggleSwitch({ checked, onChange, label, disabled = false, size = "md", className }: ToggleSwitchProps) {
  const s = SIZES[size] ?? SIZES.md;
  const travel = s.w - s.knob - 6;

  const toggle = () => {
    if (!disabled) onChange(!checked);
  };

  return (
    <label
      className={cn("inline-flex items-center gap-3", disabled ? "cursor-not-allowed" : "cursor-pointer", className)}
      onClick={(e) => {
        e.preventDefault();
        toggle();
      }}
    >
      <span
        role="switch"
        aria-checked={checked}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            toggle();
          }
        }}
        className={cn("oc-sw", checked && "on", disabled && "disabled")}
        style={{ width: s.w, height: s.h }}
      >
        <i
          style={{
            width: s.knob,
            height: s.knob,
            transform: `translateX(${checked ? travel : 0}px)`,
          }}
        />
      </span>
      {label && (
        <span className={cn("text-[var(--oc-ink)]", size === "sm" ? "text-xs" : size === "lg" ? "text-base" : "text-sm")}>
          {label}
        </span>
      )}
    </label>
  );
}
