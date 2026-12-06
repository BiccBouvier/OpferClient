import { useState, memo } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";
import { FriendRequestWithUsers, useFriendsStore } from "../../store/friends-store";
import { useThemeStore } from "../../store/useThemeStore";
import { usePlayerAvatar } from "../../hooks/usePlayerAvatar";
import { cn } from "../../lib/utils";

interface FriendRequestItemProps {
  request: FriendRequestWithUsers;
  type: "incoming" | "outgoing";
}

export const FriendRequestItem = memo(function FriendRequestItem({ request, type }: FriendRequestItemProps) {
  const { t } = useTranslation();
  const { acceptRequest, denyRequest, currentUser } = useFriendsStore();
  const { accentColor } = useThemeStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const otherUser = request.users.find((u) => u.uuid !== currentUser?.uuid);
  const avatarUrl = usePlayerAvatar({ uuid: otherUser?.uuid, size: 48 });

  if (!otherUser) return null;

  const handleAccept = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await acceptRequest(otherUser.username);
    } catch (e) {
      console.error("Failed to accept request:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeny = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await denyRequest(otherUser.username);
    } catch (e) {
      console.error("Failed to deny request:", e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="flex items-center gap-3 p-3 rounded-xl transition-all duration-200"
      style={{
        backgroundColor: isHovered ? `color-mix(in srgb, var(--oc-ink) 9%, transparent)` : `color-mix(in srgb, var(--oc-ink) 5%, transparent)`,
        border: `1px solid ${isHovered ? `color-mix(in srgb, var(--oc-hl) 26%, transparent)` : `color-mix(in srgb, var(--oc-hl) 18%, transparent)`}`,
        transform: isHovered ? "translateX(-2px)" : "none",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex-shrink-0">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={otherUser.username}
            className="w-12 h-12 rounded-lg"
            style={{ border: `2px solid color-mix(in srgb, var(--oc-hl) 22%, transparent)` }}
          />
        ) : (
          <div
            className="w-12 h-12 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `color-mix(in srgb, var(--oc-ink) 8%, transparent)`, border: `2px solid color-mix(in srgb, var(--oc-hl) 22%, transparent)` }}
          >
            <Icon icon="solar:user-bold" className="w-6 h-6" style={{ color: `color-mix(in srgb, var(--oc-hl) 26%, transparent)` }} />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-base font-medium text-white truncate font-minecraft">
            {otherUser.username}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-white/50 font-smallcaps">
          <Icon
            icon={type === "incoming" ? "solar:inbox-in-bold" : "solar:inbox-out-bold"}
            className="w-4 h-4"
          />
          <span>{type === "incoming" ? t('friends.wants_to_be_friends') : t('friends.request_pending')}</span>
        </div>
      </div>

      {type === "incoming" ? (
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleAccept}
            disabled={isLoading}
            className={cn(
              "p-2 rounded-lg transition-all duration-200 hover:scale-110",
              isLoading && "opacity-50 cursor-not-allowed"
            )}
            style={{
              backgroundColor: "rgba(34, 197, 94, 0.2)",
              border: "1px solid rgba(34, 197, 94, 0.4)",
              color: "#22c55e",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(34, 197, 94, 0.35)";
              e.currentTarget.style.borderColor = "rgba(34, 197, 94, 0.6)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(34, 197, 94, 0.2)";
              e.currentTarget.style.borderColor = "rgba(34, 197, 94, 0.4)";
            }}
            title={t('common.accept')}
          >
            <Icon icon="solar:check-circle-bold" className="w-5 h-5" />
          </button>
          <button
            onClick={handleDeny}
            disabled={isLoading}
            className={cn(
              "p-2 rounded-lg transition-all duration-200 hover:scale-110",
              isLoading && "opacity-50 cursor-not-allowed"
            )}
            style={{
              backgroundColor: "rgba(239, 68, 68, 0.2)",
              border: "1px solid rgba(239, 68, 68, 0.4)",
              color: "#ef4444",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(239, 68, 68, 0.35)";
              e.currentTarget.style.borderColor = "rgba(239, 68, 68, 0.6)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(239, 68, 68, 0.2)";
              e.currentTarget.style.borderColor = "rgba(239, 68, 68, 0.4)";
            }}
            title={t('common.deny')}
          >
            <Icon icon="solar:close-circle-bold" className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <button
          onClick={handleDeny}
          disabled={isLoading}
          className={cn(
            "p-2 rounded-lg transition-all duration-200 hover:scale-110",
            isLoading && "opacity-50 cursor-not-allowed"
          )}
          style={{
            backgroundColor: `color-mix(in srgb, var(--oc-ink) 8%, transparent)`,
            border: `1px solid color-mix(in srgb, var(--oc-hl) 18%, transparent)`,
            color: accentColor.value,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = `color-mix(in srgb, var(--oc-hl) 18%, transparent)`;
            e.currentTarget.style.borderColor = `color-mix(in srgb, var(--oc-hl) 31%, transparent)`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = `color-mix(in srgb, var(--oc-ink) 8%, transparent)`;
            e.currentTarget.style.borderColor = `color-mix(in srgb, var(--oc-hl) 18%, transparent)`;
          }}
          title={t('friends.cancel_request')}
        >
          <Icon icon="solar:close-circle-bold" className="w-5 h-5" />
        </button>
      )}
    </div>
  );
});
