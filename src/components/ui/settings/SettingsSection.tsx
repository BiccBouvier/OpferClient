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

  return (
    <section id={id} className={cn("scroll-mt-4", className)}>
      <div className="flex items-center justify-between gap-3 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          {icon && (
            <Icon
              icon={icon}
              className="w-5 h-5 flex-shrink-0"
              style={{ color: "var(--oc-ink2)" }}
            />
          )}
          <h3
            className="font-smallcaps text-[12px] uppercase leading-none"
            style={{ color: "var(--oc-ink2)", letterSpacing: "0.06em", fontWeight: 700 }}
          >
            {title}
          </h3>
        </div>
        {headerActions && <div className="flex-shrink-0">{headerActions}</div>}
      </div>

      {description && (
        <p className="font-minecraft text-[12.5px] mt-1" style={{ color: "var(--oc-ink2)" }}>{description}</p>
      )}

      <div className={cn("mt-2 px-4 py-1", bodyClassName)} style={{ background: "var(--oc-sheet)", border: "1px solid var(--oc-line)", borderRadius: 18 }}>{body}</div>
    </section>
  );
}
