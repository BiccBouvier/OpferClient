"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";
import { cn } from "../../lib/utils";
import { useThemeStore } from "../../store/useThemeStore";
import { IconButton } from "./buttons/IconButton";
import { OcIcon } from "../opferclient/OcIcon";

interface ModalProps {
  title: string;
  titleIcon?: React.ReactNode;
  titleSubtitle?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: "sm" | "md" | "lg" | "xl" | "full";
  closeOnClickOutside?: boolean;
  hideCloseButton?: boolean;
  headerActions?: React.ReactNode;
  variant?: "default" | "flat" | "3d";
  className?: string;
  contentClassName?: string;
}

export function Modal({
  title,
  titleIcon,
  titleSubtitle,
  onClose,
  children,
  footer,
  width = "md",
  closeOnClickOutside = true,
  hideCloseButton = false,
  headerActions,
  variant = "default",
  className,
  contentClassName,
}: ModalProps) {
  const { t } = useTranslation();
  const modalRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const mouseDownTargetRef = useRef<EventTarget | null>(null);
  const accentColor = useThemeStore((state) => state.accentColor);
  const isBackgroundAnimationEnabled = useThemeStore(
    (state) => state.isBackgroundAnimationEnabled,
  );
  const [isClosing, setIsClosing] = useState(false);
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isClosing) {
        handleClose();
      }
    };
    
    if (closeOnClickOutside !== false) {
      window.addEventListener("keydown", handleEscape);
    }

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [closeOnClickOutside, isClosing]);

  useEffect(() => {
    const recordMouseDownTarget = (event: MouseEvent) => {
      mouseDownTargetRef.current = event.target;
    };

    document.addEventListener('mousedown', recordMouseDownTarget, true);

    return () => {
      document.removeEventListener('mousedown', recordMouseDownTarget, true);
      mouseDownTargetRef.current = null;
    };
  }, []);

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (
      closeOnClickOutside &&
      e.target === modalRef.current &&
      mouseDownTargetRef.current === modalRef.current &&
      !isClosing
    ) {
      e.stopPropagation();
      handleClose();
    }
  };

  const widthClasses = {
    sm: "max-w-lg",
    md: "max-w-2xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
    full: "max-w-[95vw] w-full",
  };

  const getBorderClasses = () => {
    if (variant === "3d") {
      return "border-2 border-b-4";
    }
    return "border border-b-2";
  };

  const getBoxShadow = () => {
    if (variant === "3d") {
      return `0 10px 0 rgba(0,0,0,0.3), 0 15px 25px rgba(0,0,0,0.5), inset 0 1px 0 color-mix(in srgb, var(--oc-hl) 18%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--oc-ink) 8%, transparent)`;
    }
    return "none";
  };
  // Opferclient: Fenster wie in OpferChat (.ov.c .sc): Blatt-Farbe, große Rundung, dunkler Schleier
  void getBorderClasses;
  void getBoxShadow;
  return (
    <div
      ref={modalRef}
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 glass-scrim"
      style={{ background: "var(--oc-veil)" }}
      onClick={handleBackdropClick}
    >
      <div
        className={cn(
          "glass-panel oc-pop relative flex flex-col w-full overflow-hidden max-h-[90vh]",
          widthClasses[width],
          className,
        )}
        style={{
          backgroundColor: "var(--oc-sheet)",
          border: "1px solid var(--oc-line)",
          borderRadius: 20,
          boxShadow: "0 24px 60px -20px rgba(0,0,0,0.8)",
        }}
      >
        <div
          ref={headerRef}
          className="flex items-center justify-between px-6 py-4 flex-shrink-0"
          style={{ borderBottom: "1px solid var(--oc-line)" }}
        >
          <div className="flex items-center space-x-3">
            {titleIcon && (
              <span className="text-[var(--oc-ink)] flex-shrink-0 flex items-center">
                {titleIcon}
              </span>
            )}
            <div className="flex flex-col">
              <h2 className="text-[18px] text-[var(--oc-ink)]" style={{ fontWeight: 700 }}>
                {title}
              </h2>
              {titleSubtitle && <div className="mt-0.5">{titleSubtitle}</div>}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {headerActions}
            {!hideCloseButton && (
              <IconButton
                ref={closeButtonRef}
                icon={<OcIcon name="x" size={20} />}
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                variant="ghost"
                size="sm"
                aria-label={t('common.close_modal')}
              />
            )}
          </div>
        </div>

        <div
          ref={contentRef}
          className={cn("flex-1 overflow-y-auto custom-scrollbar", contentClassName)}
        >
          {children}
        </div>

        {footer && (
          <div className="flex-shrink-0">
            <div className="mx-6 mt-4 mb-4" style={{ borderTop: "1px solid var(--oc-line)" }}></div>
            <div className="px-6 pb-4">
              {footer}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
