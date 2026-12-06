"use client";

import { Icon } from "@iconify/react";
import { useThemeStore } from "../../store/useThemeStore";

export interface GroupTab {
  /** Unique identifier for the group */
  id: string;
  /** Display name of the group */
  name: string;
  /** Number of items in this group */
  count: number;
  /** Optional icon for the group */
  icon?: string;
}

export interface GroupTabsProps {
  /** Array of group tabs to display */
  groups: GroupTab[];
  /** Currently active group ID */
  activeGroup: string;
  /** Callback when a group is selected */
  onGroupChange: (groupId: string) => void;
  /** Whether to show the "Add Group" button */
  showAddButton?: boolean;
  /** Callback when the "Add Group" button is clicked */
  onAddGroup?: () => void;
  /** Additional CSS classes */
  className?: string;
  /** Custom add button text */
  addButtonText?: string;
  /** Custom add button icon */
  addButtonIcon?: string;
}

export function GroupTabs({
  groups,
  activeGroup,
  onGroupChange,
  showAddButton = true,
  onAddGroup,
  className = "",
  addButtonText = "ADD GROUP",
  addButtonIcon = "solar:add-circle-bold",
}: GroupTabsProps) {
  const accentColor = useThemeStore((state) => state.accentColor);

  const handleGroupClick = (groupId: string) => {
    onGroupChange(groupId);
  };

  const handleAddGroupClick = () => {
    onAddGroup?.();
  };

  return (
    <div className={`mb-4 ${className}`}>
      <div className="flex items-center gap-2 flex-wrap">
        {groups.map((group) => (
          <button
            key={group.id}
            onClick={() => handleGroupClick(group.id)}
                         className={`px-3 py-1.5 rounded-lg font-smallcaps text-[13.5px] font-semibold transition-colors duration-150 flex items-center gap-2 border-[1.5px] ${
              activeGroup === group.id
                ? ''
                : 'text-white hover:bg-[var(--oc-hover)]'
            }`}
            style={{
              backgroundColor: activeGroup === group.id ? 'var(--oc-ink)' : 'transparent',
              color: activeGroup === group.id ? 'var(--oc-sheet)' : undefined,
              borderColor: activeGroup === group.id ? 'var(--oc-ink)' : 'var(--oc-line)',
            }}
          >
            {group.icon && (
              <Icon icon={group.icon} className="w-4 h-4" />
            )}
            <span>{group.name}</span>
          </button>
        ))}
        
        {/* Add Group Button */}
        {showAddButton && (
          <button
            onClick={handleAddGroupClick}
            className="px-3 py-1 rounded-lg border border-dashed border-white/30 hover:border-white/50 text-white/50 hover:text-white/70 transition-all duration-200 flex items-center gap-2"
          >
            <Icon icon={addButtonIcon} className="w-4 h-4" />
            <span className="font-smallcaps text-[13.5px] font-semibold">{addButtonText}</span>
          </button>
        )}
      </div>
    </div>
  );
}
