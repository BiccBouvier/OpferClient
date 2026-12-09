"use client";

import React, { useEffect, useRef, useState } from "react";
import { isWebGLAvailable, renderFlatSkin, type NametagOptions } from "./index";

/**
 * Opferclient: 3D-Figur mit skinview3d (MIT-Lizenz, https://github.com/bs-community/skinview3d).
 * Nimmt die Props des alten NoRisk-Renderers an; was es hier nicht gibt (Kosmetik, Emotes,
 * Umriss, Skelett-Farbe) wird einfach ignoriert.
 */
export interface SkinRendererProps {
  textureUrl: string | null | undefined;
  variant?: string;
  nametag?: NametagOptions | null;
  zoom?: number;
  draggable?: boolean;
  dragAxis?: string;
  paused?: boolean;
  loading?: boolean;
  maxDpr?: number;
  className?: string;
  style?: React.CSSProperties;
  // alte Props, die nichts mehr tun
  cosmetics?: unknown;
  emote?: unknown;
  emoteLoop?: unknown;
  onEmoteEnd?: unknown;
  outline?: unknown;
  fps?: number;
  skeletonColor?: string;
  [key: string]: unknown;
}

export function SkinRenderer({
  textureUrl,
  variant,
  nametag,
  zoom,
  draggable = true,
  paused = false,
  maxDpr = 1.5,
  className,
  style,
}: SkinRendererProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<any>(null);
  const [failed, setFailed] = useState(false);

  // Viewer einmal anlegen
  useEffect(() => {
    let disposed = false;
    let ro: ResizeObserver | null = null;
    (async () => {
      try {
        const sv: any = await import("skinview3d");
        if (disposed || !canvasRef.current || !wrapRef.current) return;
        const box = wrapRef.current.getBoundingClientRect();
        const viewer = new sv.SkinViewer({
          canvas: canvasRef.current,
          width: Math.max(1, Math.round(box.width)),
          height: Math.max(1, Math.round(box.height)),
          pixelRatio: Math.min(window.devicePixelRatio || 1, maxDpr),
        });
        viewer.fov = 40;
        viewer.zoom = zoom ?? 0.85;
        try {
          viewer.animation = new sv.IdleAnimation();
        } catch {
          /* ältere Version ohne IdleAnimation */
        }
        if (viewer.controls) {
          viewer.controls.enableZoom = false;
          viewer.controls.enablePan = false;
          viewer.controls.enableRotate = draggable;
        }
        viewerRef.current = viewer;
        ro = new ResizeObserver(() => {
          const r = wrapRef.current?.getBoundingClientRect();
          if (r && viewerRef.current) viewerRef.current.setSize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)));
        });
        ro.observe(wrapRef.current);
        setFailed(false);
        applySkin(viewer, textureUrl, variant);
        applyNametag(viewer, nametag);
      } catch (e) {
        console.warn("[Opferskin] 3D-Ansicht nicht möglich:", e);
        setFailed(true);
      }
    })();
    return () => {
      disposed = true;
      ro?.disconnect();
      try {
        viewerRef.current?.dispose();
      } catch {
        /* egal */
      }
      viewerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (viewerRef.current) applySkin(viewerRef.current, textureUrl, variant);
  }, [textureUrl, variant]);

  useEffect(() => {
    if (viewerRef.current) applyNametag(viewerRef.current, nametag);
  }, [nametag?.text]);

  useEffect(() => {
    if (viewerRef.current) viewerRef.current.renderPaused = paused;
  }, [paused]);

  if (failed) {
    return <FlatSkin textureUrl={textureUrl} variant={variant} className={className} style={style} />;
  }

  return (
    <div ref={wrapRef} className={className} style={{ position: "relative", ...style }}>
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />
    </div>
  );
}

function applySkin(viewer: any, url: string | null | undefined, variant?: string) {
  if (!url) return;
  try {
    const res = viewer.loadSkin(url, { model: variant === "slim" ? "slim" : "default" });
    if (res && typeof res.catch === "function") res.catch((e: unknown) => console.warn("[Opferskin] Skin:", e));
  } catch (e) {
    console.warn("[Opferskin] Skin:", e);
  }
}

function applyNametag(viewer: any, nametag?: NametagOptions | null) {
  try {
    viewer.nameTag = nametag?.text ? nametag.text : null;
  } catch {
    /* Version ohne Namensschild */
  }
}

/** 2D-Vorderansicht (geht immer, auch ohne WebGL). */
export function FlatSkin({
  textureUrl,
  variant,
  className,
  style,
}: {
  textureUrl: string | null | undefined;
  variant?: string;
  className?: string;
  style?: React.CSSProperties;
  [key: string]: unknown;
}) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    if (!textureUrl) {
      setSrc(null);
      return;
    }
    renderFlatSkin(textureUrl, { variant })
      .then((u) => alive && setSrc(u))
      .catch(() => alive && setSrc(null));
    return () => {
      alive = false;
    };
  }, [textureUrl, variant]);
  if (!src) return <div className={className} style={style} />;
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      className={className}
      style={{ objectFit: "contain", imageRendering: "pixelated", width: "100%", height: "100%", ...style }}
    />
  );
}

export { isWebGLAvailable };
