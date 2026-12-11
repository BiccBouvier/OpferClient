"use client";

import { Children, isValidElement, type ReactNode } from "react";
import { Icon } from "@iconify/react";
import { cn } from "../../../lib/utils";
import { useThemeStore } from "../../../store/useThemeStore";
import { fuzzyMatch, useSettingsSearch } from "./SettingsSearchContext";

interface SettingsSectionProps {
  id?: string;
  title: string;
  description?: ReactNode;
  icon?: string;
  headerActions?: ReactNode;
  keywords?: string[];
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function SettingsSection({
  id,
  title,
  description,
  icon,
  headerActions,
  keywords,
  children,
  className,
  bodyClassName,
}: SettingsSectionProps) {
  const accentColor = useThemeStore((s) => s.accentColor);
  const query = useSettingsSearch();

  let body: ReactNode = children;

  if (query) {
    const sectionHay = [title, ...(keywords ?? [])].join(" ");
    const sectionMatch = fuzzyMatch(sectionHay, query);

    if (!sectionMatch) {
      const kept = Children.toArray(children).filter((child) => {
        if (!isValidElement(child)) return false;
        const p = child.props as { label?: unknown; searchKeywords?: string[] };
        if (typeof p.label !== "string" && !p.searchKeywords) return false;
        const hay = [
          typeof p.label === "string" ? p.label : "",
          ...(p.searchKeywords ?? []),
        ].join(" ");
        return fuzzyMatch(hay, query);
      });
      if (kept.length === 0) return null;
      body = kept;
    }
  }

  // Opferclient: Unterkachel wie in den OpferChat-Einstellungen (zum Aufklappen)
  void accentColor;
  return (
    <details id={id} className={cn("oc-tile oc-sub scroll-mt-4", className)} open={query ? true : undefined}>
      <summary>
        {icon && (
          <span className="oc-sub-ic">
            <Icon icon={icon} className="w-[18px] h-[18px]" />
          </span>
        )}
        <span className="oc-tile-t">
          <span className="block">{title}</span>
        </span>
        {headerActions && (
          <span className="flex-shrink-0" onClick={(e) => e.preventDefault()}>
            {headerActions}
          </span>
        )}
        <span className="oc-tile-chev">
          <Icon icon="solar:alt-arrow-right-linear" className="w-[18px] h-[18px]" />
        </span>
      </summary>
      <div className={cn("oc-sub-in", bodyClassName)}>
        {description && (
          <p className="text-[12.5px] mb-2" style={{ color: "var(--oc-ink2)" }}>{description}</p>
        )}
        <div className="px-4 py-1" style={{ background: "var(--oc-paper)", border: "1px solid var(--oc-line)", borderRadius: 14 }}>{body}</div>
      </div>
    </details>
  );
}
