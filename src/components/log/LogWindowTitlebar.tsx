import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useThemeStore } from "../../store/useThemeStore";

const appWindow = getCurrentWindow();

interface LogWindowTitlebarProps {
  title?: string;
}

export function LogWindowTitlebar({ title }: LogWindowTitlebarProps) {
  const { t } = useTranslation();
  const accentColor = useThemeStore((state) => state.accentColor);
  const displayTitle = title || t('logs.window_title');

  const handleMinimize = () => {
    appWindow.minimize();
  };

  const handleMaximize = () => {
    appWindow.toggleMaximize();
  };

  const handleClose = () => {
    appWindow.close();
  };

  return (
    <div
      className="flex items-center justify-between h-12 px-3 select-none"
      data-tauri-drag-region
    >
      {/* Left: Title */}
      <div className="flex items-center gap-2 flex-1 h-full pointer-events-none">
        <img src="/logo.png" alt="" className="w-6 h-6" style={{ borderRadius: 8 }} />
        <span className="text-[14px]" style={{ color: "var(--oc-ink)", fontWeight: 700 }}>
          {displayTitle}
        </span>
      </div>

      {/* Right: Window Controls */}
      <div className="flex items-center gap-1">
        {/* Minimize */}
        <button
          onClick={handleMinimize}
          className="oc-ib"
          title={t('window.minimize')}
        >
          <Icon icon="mdi:minus" className="w-4 h-4 text-white/70" />
        </button>

        {/* Maximize */}
        <button
          onClick={handleMaximize}
          className="oc-ib"
          title={t('window.maximize')}
        >
          <Icon icon="mdi:checkbox-blank-outline" className="w-3.5 h-3.5 text-white/70" />
        </button>

        {/* Close */}
        <button
          onClick={handleClose}
          className="oc-ib hover:!bg-[var(--oc-red)]"
          title={t('window.close')}
        >
          <Icon icon="mdi:close" className="w-4 h-4 text-white/70" />
        </button>
      </div>
    </div>
  );
}
