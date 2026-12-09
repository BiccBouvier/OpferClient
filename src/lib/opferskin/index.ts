/**
 * Opferclient: eigener, freier Ersatz für das Skin-Renderer-Paket von NoRisk.
 * - 3D-Ansicht über skinview3d (MIT-Lizenz), siehe ./react.tsx
 * - 2D-Vorderansicht wird hier selbst aus der Skin-Datei gezeichnet (Canvas)
 * Kosmetik (Capes, Hüte usw. von NoRisk) und Emote-Animationen gibt es nicht mehr.
 */

export interface NametagOptions {
  text: string;
  [key: string]: unknown;
}

/** Früher NoRisk-Kosmetik. Wird nur noch durchgereicht und ignoriert. */
export interface SnapshotCosmetic {
  id: string;
  urls: CosmeticAssetUrls;
  [key: string]: unknown;
}

export interface CosmeticAssetUrls {
  geo?: string;
  texture?: string;
  metadataJson?: unknown;
  [key: string]: unknown;
}

export interface ParticleAssetEntry {
  [key: string]: unknown;
}

export interface EmoteAssetUrls {
  animation?: string;
  [key: string]: unknown;
}

/** Früher ein Glüh-Umriss um die Figur. Wird ignoriert. */
export type PromoOutlineConfig = Record<string, unknown>;

export interface SkinSnapshotRequest {
  textureUrl: string;
  variant?: string;
  cosmetics?: SnapshotCosmetic[];
  nametag?: NametagOptions | null;
  emote?: EmoteAssetUrls | null;
  emoteTime?: number;
  fit?: boolean | number;
  crop?: boolean | number;
  dpr?: number;
  [key: string]: unknown;
}

let webglCache: { available: boolean; reason?: string } | null = null;

export function getWebGLSupport(): { available: boolean; reason?: string } {
  if (webglCache) return webglCache;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    webglCache = gl ? { available: true } : { available: false, reason: "WebGL nicht verfügbar" };
  } catch (e) {
    webglCache = { available: false, reason: String(e) };
  }
  return webglCache;
}

export function isWebGLAvailable(): boolean {
  return getWebGLSupport().available;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Skin konnte nicht geladen werden: ${url}`));
    img.src = url;
  });
}

const flatCache = new Map<string, Promise<string>>();

/**
 * Zeichnet die Vorderansicht einer Figur (Kopf, Körper, Arme, Beine, mit zweiter Ebene).
 * Gibt eine PNG-Data-URL zurück. Klappt auch ohne WebGL.
 */
export function renderFlatSkin(
  textureUrl: string,
  options: { variant?: string; scale?: number } = {},
): Promise<string> {
  const slim = options.variant === "slim";
  const scale = options.scale ?? 12;
  const key = `${textureUrl}|${slim}|${scale}`;
  const known = flatCache.get(key);
  if (known) return known;

  const task = (async () => {
    const img = await loadImage(textureUrl);
    const legacy = img.height === img.width / 2; // alte 64x32-Skins
    const u = img.width / 64; // Pixel pro Skin-Pixel (für HD-Skins)
    const armW = slim ? 3 : 4;

    // Platz: 16 breit (Arm + Körper + Arm), 32 hoch, plus Rand für die zweite Ebene
    const pad = 1;
    const canvas = document.createElement("canvas");
    canvas.width = (16 + pad * 2) * scale;
    canvas.height = (32 + pad * 2) * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas nicht verfügbar");
    ctx.imageSmoothingEnabled = false;

    const part = (sx: number, sy: number, w: number, h: number, dx: number, dy: number, mirror = false, grow = 0) => {
      const x = (dx + pad) * scale - grow;
      const y = (dy + pad) * scale - grow;
      const dw = w * scale + grow * 2;
      const dh = h * scale + grow * 2;
      if (mirror) {
        ctx.save();
        ctx.translate(x + dw, y);
        ctx.scale(-1, 1);
        ctx.drawImage(img, sx * u, sy * u, w * u, h * u, 0, 0, dw, dh);
        ctx.restore();
      } else {
        ctx.drawImage(img, sx * u, sy * u, w * u, h * u, x, y, dw, dh);
      }
    };
    const g = Math.round(scale * 0.5); // zweite Ebene etwas größer

    const armOff = 4 - armW; // schmale Arme rücken zum Körper
    // Grundebene
    part(8, 8, 8, 8, 4, 0); // Kopf
    part(20, 20, 8, 12, 4, 8); // Körper
    part(44, 20, armW, 12, armOff, 8); // rechter Arm (links im Bild)
    if (legacy) part(44, 20, armW, 12, 12, 8, true);
    else part(36, 52, armW, 12, 12, 8); // linker Arm
    part(4, 20, 4, 12, 4, 20); // rechtes Bein
    if (legacy) part(4, 20, 4, 12, 8, 20, true);
    else part(20, 52, 4, 12, 8, 20); // linkes Bein

    // Zweite Ebene
    part(40, 8, 8, 8, 4, 0, false, g); // Hut
    if (!legacy) {
      part(20, 36, 8, 12, 4, 8, false, g / 2); // Jacke
      part(44, 36, armW, 12, armOff, 8, false, g / 2);
      part(52, 52, armW, 12, 12, 8, false, g / 2);
      part(4, 36, 4, 12, 4, 20, false, g / 2);
      part(4, 52, 4, 12, 8, 20, false, g / 2);
    }

    return canvas.toDataURL("image/png");
  })();

  flatCache.set(key, task);
  task.catch(() => flatCache.delete(key));
  return task;
}
