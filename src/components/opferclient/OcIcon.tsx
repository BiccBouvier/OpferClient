import type React from "react";

/**
 * Strich-Symbole im Stil der OpferChat-App (2px Linie, runde Enden).
 * Die meisten Formen stammen direkt aus dem OpferChat-Quellcode.
 */
const PATHS: Record<string, React.ReactNode> = {
  play: <path fill="currentColor" stroke="none" d="M8 5.5v13l10.5-6.5z" />,
  home: <path d="M4 11.2 12 4.5l8 6.7M6 9.6V20h12V9.6M10 20v-5h4v5" />,
  layers: (
    <>
      <path d="M12 4 3.5 8.5 12 13l8.5-4.5z" />
      <path d="M3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5" />
    </>
  ),
  puzzle: (
    <path d="M9.5 4.5h-4a1 1 0 0 0-1 1v4h1.2a2 2 0 1 1 0 4H4.5v4.5a1 1 0 0 0 1 1H10v-1.2a2 2 0 1 1 4 0v1.2h4.5a1 1 0 0 0 1-1V14h-1.2a2 2 0 1 1 0-4h1.2V5.5a1 1 0 0 0-1-1H14v1.2a2 2 0 1 1-4 0V4.5z" />
  ),
  shirt: <path d="M9 4.5 4 7l1.8 4 2.2-1v9.5h8V10l2.2 1L20 7l-5-2.5c-.4 1.3-1.6 2.2-3 2.2s-2.6-.9-3-2.2z" />,
  sliders: (
    <>
      <path d="M4 7h8M17.5 7H20M4 17h2.5M12 17h8" />
      <circle cx="14.8" cy="7" r="2.4" />
      <circle cx="9.2" cy="17" r="2.4" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20c.8-3.7 3.6-6 7-6s6.2 2.3 7 6" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  more: (
    <g fill="currentColor" stroke="none">
      <circle cx="12" cy="5" r="1.9" />
      <circle cx="12" cy="12" r="1.9" />
      <circle cx="12" cy="19" r="1.9" />
    </g>
  ),
  trash: <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.2 11v5M13.8 11v5" />,
  pen: <path d="M4 20l1.2-4.6L15.8 4.8a2.2 2.2 0 0 1 3.1 0l.3.3a2.2 2.2 0 0 1 0 3.1L8.6 18.8zM13.8 6.8l3.4 3.4" />,
  check: <path d="M5 12.8l4.4 4.4L19 7.6" />,
  x: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  chev: <path d="M9.5 6l6 6-6 6" />,
  down: <path d="M6 9.5l6 6 6-6" />,
  back: <path d="M19 12H5M11 5.5 4.5 12l6.5 6.5" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  folder: <path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />,
  zap: <path d="M13 3 5 13.5h6L10 21l8-10.5h-6z" />,
  rocket: (
    <>
      <path d="M12 2.8c3.2 2.3 4.8 5.6 4.8 9.6l-1.6 3.4H8.8l-1.6-3.4c0-4 1.6-7.3 4.8-9.6z" />
      <circle cx="12" cy="9.6" r="1.7" />
      <path d="M7.4 13.6 4.6 16.4l.4 2.6 3.6-1.6M16.6 13.6l2.8 2.8-.4 2.6-3.6-1.6M10.4 19.2c.4 1 .9 1.6 1.6 2 .7-.4 1.2-1 1.6-2" />
    </>
  ),
  spark: <path d="M10.5 4.5l1.6 4.8 4.8 1.6-4.8 1.6-1.6 4.8-1.6-4.8L4.1 10.9l4.8-1.6zM18.5 3.5v4M16.5 5.5h4" />,
  bubble: <path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H9.5l-5 3.5z" />,
  alert: (
    <>
      <path d="M12 3.5 2.6 19.5h18.8z" />
      <path d="M12 10v4.2M12 16.9v.1" />
    </>
  ),
  logout: <path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14M10 16l-4-4 4-4M6 12h10" />,
  download: <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />,
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5z" />
    </>
  ),
  minimize: <path d="M6 12h12" />,
  maximize: <rect x="6" y="6" width="12" height="12" rx="2" />,
  close: <path d="M7 7l10 10M17 7 7 17" />,
};

export type OcIconName = keyof typeof PATHS;

interface Props {
  name: OcIconName | string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  strokeWidth?: number;
}

export function OcIcon({ name, size = 20, className, style, strokeWidth = 2 }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ flex: "none", display: "block", ...style }}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name] ?? null}
    </svg>
  );
}

/** Der Opferclient-Schriftzug mit Textmarker darunter, wie "Opferchat" in der App. */
export function OcWordmark({ text = "Opferclient", size = 26 }: { text?: string; size?: number }) {
  return (
    <div className="oc-mark" style={{ fontSize: size }}>
      <span>{text}</span>
    </div>
  );
}
