"use client";

import type React from "react";

import { cn } from "../../../lib/utils";
import { useThemeStore } from "../../../store/useThemeStore";

interface DropdownItemProps {
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  isActive?: boolean;
  icon?: React.ReactNode;
  disabled?: boolean;
  shortcut?: React.ReactNode;
  role?: string;
}

export function DropdownItem({
  className,
  children,
  onClick,
  isActive = false,
  icon,
  disabled = false,
  shortcut,
  role,
}: DropdownItemProps) {
  const accentColor = useThemeStore((state) => state.accentColor);

  return (    <button
      type="button"
      role={role}
      disabled={disabled}
      className={cn(
        "w-full px-3.5 py-2.5 text-left font-smallcaps text-[13.5px] font-medium transition-colors duration-150",
        "flex items-center gap-3",
        disabled ? "cursor-not-allowed opacity-40" : "hover:bg-[var(--oc-hover)] active:bg-[var(--oc-press)]",
        isActive && "bg-[var(--oc-sel)]",
        className,
      )}
      onClick={onClick}
      style={{
        color: "var(--oc-ink)",
        borderRadius: 0,
      }}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {shortcut && <span className="shrink-0 tabular-nums text-white/50">{shortcut}</span>}
    </button>
  );
}
