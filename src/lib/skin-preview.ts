// Opferclient: Skin-Vorschaubilder als 2D-Vorderansicht (eigener Renderer, ohne NoRisk-Paket)
import { renderFlatSkin, type SkinSnapshotRequest } from "./opferskin";

export type SkinPreviewFormat = "png" | "webp";

export interface SkinPreviewOptions {
  width?: number;
  height?: number;
  format?: SkinPreviewFormat;
  quality?: number;
  cacheKey?: string;
}

export async function skinPreviewKey(request: SkinSnapshotRequest, options: SkinPreviewOptions = {}): Promise<string> {
  return options.cacheKey ?? `${request.textureUrl}|${request.variant ?? "classic"}`;
}

export async function getSkinPreview(request: SkinSnapshotRequest, _options: SkinPreviewOptions = {}): Promise<string> {
  return renderFlatSkin(request.textureUrl, { variant: request.variant });
}
