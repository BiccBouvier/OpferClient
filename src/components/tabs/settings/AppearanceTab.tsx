"use client";

import { useTranslation } from "react-i18next";
import { ToggleSwitch } from "../../ui/ToggleSwitch";
import { SettingsSection } from "../../ui/settings/SettingsSection";
import { SettingRow } from "../../ui/settings/SettingRow";
import { FontSelector } from "../../FontSelector";
import { useBackgroundEffectStore } from "../../../store/background-effect-store";
import { useQualitySettingsStore } from "../../../store/quality-settings-store";
import { isWebGLAvailable } from "@noriskclient/nrc-skin-renderer";
import { useSettingsConfig, useSettingsKeywords } from "./settings-context";
import { open } from "@tauri-apps/plugin-dialog";
import { Button } from "../../ui/buttons/Button";
import { Icon } from "@iconify/react";

export function AppearanceTab() {
  const { t } = useTranslation();
  const kw = useSettingsKeywords();
  const { saving } = useSettingsConfig();
  const { 
    customMediaUrl, customMediaOpacity, customMediaBlur, customMediaQuality, customMediaOnlyOnPlay,
    setCustomMedia, setCustomMediaOpacity, setCustomMediaBlur, setCustomMediaQuality, setCustomMediaOnlyOnPlay
  } = useBackgroundEffectStore();
  const webglOk = isWebGLAvailable();
  const { cosmeticRenderer3d, setCosmeticRenderer3d } =
    useQualitySettingsStore();

  return (
    <div className="space-y-6">
      {/* Opferclient: keine NoRisk-Themes, keine Hintergrund-Effekte, kein Schnee */}
      <SettingsSection
        id="settings-section-font"
        title={t("settings.font.title")}
        icon="solar:text-bold"
        keywords={kw("settings.font.title", "font", "schrift", "schriftart", "typography", "typografie", "text")}
        description={t("settings.font.description")}
      >
        <div className="py-3">
          <FontSelector disabled={saving} />
        </div>
      </SettingsSection>

      <SettingsSection
        id="settings-section-background"
        title="Startseite"
        icon="solar:stars-bold"
        keywords={kw("settings.background.title", "skin", "3d", "startseite", "animation")}
        description="So sieht deine Figur auf der Startseite aus."
      >
        <SettingRow label={t("settings.background.skin_animation")} description={webglOk ? undefined : t("webgl.unavailable")} searchKeywords={kw("settings.background.skin_animation", "skin", "animation", "cape", "3d")} disabled={saving}>
          <ToggleSwitch
            checked={cosmeticRenderer3d && webglOk}
            onChange={() => setCosmeticRenderer3d(!cosmeticRenderer3d)}
            disabled={saving || !webglOk}
            size="md"
          />
        </SettingRow>
      </SettingsSection>

      <SettingsSection
        id="settings-section-custom-background"
        title={t("settings.custom_background.title")}
        icon="solar:gallery-bold"
        keywords={kw("settings.custom_background.title", "custom", "background", "video", "image", "bild", "hintergrund", "mp4", "gif")}
        description={t("settings.custom_background.description")}
      >
        <SettingRow label={t("settings.custom_background.select")} searchKeywords={kw("settings.custom_background.select", "select", "auswählen", "datei")}>
          <div className="flex items-center gap-2">
            {customMediaUrl && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCustomMedia(null, null)}
                icon={<Icon icon="solar:trash-bin-trash-bold" />}
              >
                {t("settings.custom_background.clear")}
              </Button>
            )}
            <Button
              variant="flat"
              size="sm"
              onClick={async () => {
                const selected = await open({
                  multiple: false,
                  filters: [{
                    name: 'Media',
                    extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'mp4', 'webm']
                  }]
                });
                if (selected && typeof selected === 'string') {
                  const ext = selected.split('.').pop()?.toLowerCase();
                  const type = ext === 'mp4' || ext === 'webm' ? 'video' : 'image';
                  setCustomMedia(selected, type);
                }
              }}
              icon={<Icon icon="solar:folder-open-bold" />}
            >
              {customMediaUrl ? t("settings.custom_background.change") : t("settings.custom_background.select")}
            </Button>
          </div>
        </SettingRow>
        
        {customMediaUrl && (
          <>
            <SettingRow label={t("settings.custom_background.opacity")} searchKeywords={kw("settings.custom_background.opacity", "opacity", "transparenz", "sichtbarkeit")}>
              <div className="flex items-center gap-3">
                <span className="text-xs text-white/60 font-minecraft-ten">0%</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={Math.round(customMediaOpacity * 100)}
                  onChange={(e) => setCustomMediaOpacity(parseInt(e.target.value) / 100)}
                  className="w-24 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white hover:accent-white/80 transition-colors"
                />
                <span className="text-xs text-white/60 font-minecraft-ten">100%</span>
              </div>
            </SettingRow>

            <SettingRow label={t("settings.custom_background.blur")} searchKeywords={kw("settings.custom_background.blur", "blur", "unscharf", "weichzeichnen")}>
              <div className="flex items-center gap-3">
                <span className="text-xs text-white/60 font-minecraft-ten">0</span>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={customMediaBlur}
                  onChange={(e) => setCustomMediaBlur(parseInt(e.target.value))}
                  className="w-24 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white hover:accent-white/80 transition-colors"
                />
                <span className="text-xs text-white/60 font-minecraft-ten">20</span>
              </div>
            </SettingRow>

            <SettingRow label={t("settings.background.quality")} searchKeywords={kw("settings.background.quality", "quality", "qualität", "performance", "leistung", "fps")}>
              <div className="flex items-center gap-3">
                <span className="text-xs text-white/60 font-minecraft-ten">{t("settings.background.quality_low")}</span>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="1"
                  value={customMediaQuality === "low" ? 0 : customMediaQuality === "medium" ? 1 : 2}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    const levels = ["low", "medium", "high"] as const;
                    setCustomMediaQuality(levels[value] || "medium");
                  }}
                  className="w-24 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white hover:accent-white/80 transition-colors"
                />
                <span className="text-xs text-white/60 font-minecraft-ten">{t("settings.background.quality_high")}</span>
              </div>
            </SettingRow>

            <SettingRow label={t("settings.custom_background.only_on_play")} searchKeywords={kw("settings.custom_background.only_on_play", "play", "tab", "only")}>
              <ToggleSwitch checked={customMediaOnlyOnPlay} onChange={() => setCustomMediaOnlyOnPlay(!customMediaOnlyOnPlay)} size="md" />
            </SettingRow>

          </>
        )}
      </SettingsSection>
    </div>
  );
}
