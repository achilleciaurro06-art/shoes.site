import React from "react";
import { COLORS } from "../brand/theme";

type I = { size?: number; color?: string; stroke?: number; style?: React.CSSProperties };
const base = (size: number, style?: React.CSSProperties) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none", style,
});
const st = (color: string, stroke: number) => ({ stroke: color, strokeWidth: stroke, strokeLinecap: "round" as const, strokeLinejoin: "round" as const });

export const IconSearch: React.FC<I> = ({ size = 40, color = COLORS.ink, stroke = 2.4, style }) => (
  <svg {...base(size, style)}><circle cx="10.5" cy="10.5" r="6.5" {...st(color, stroke)} /><path d="M15.5 15.5L21 21" {...st(color, stroke)} /></svg>
);
export const IconLock: React.FC<I> = ({ size = 24, color = COLORS.ink, stroke = 2.2, style }) => (
  <svg {...base(size, style)}><rect x="5" y="11" width="14" height="9" rx="2.5" {...st(color, stroke)} /><path d="M8 11V8a4 4 0 018 0v3" {...st(color, stroke)} /></svg>
);
export const IconCheck: React.FC<I> = ({ size = 40, color = COLORS.ink, stroke = 3, style }) => (
  <svg {...base(size, style)}><path d="M4.5 12.5l5 5L19.5 7" {...st(color, stroke)} /></svg>
);
export const IconBell: React.FC<I> = ({ size = 40, color = COLORS.white, stroke = 2, style }) => (
  <svg {...base(size, style)}><path d="M6 17V11a6 6 0 0112 0v6l1.5 2h-15L6 17z" {...st(color, stroke)} /><path d="M10 21a2 2 0 004 0" {...st(color, stroke)} /></svg>
);
export const IconChat: React.FC<I> = ({ size = 40, color = COLORS.white, stroke = 2, style }) => (
  <svg {...base(size, style)}><path d="M4 5h16v11H10l-4.5 4v-4H4V5z" {...st(color, stroke)} /></svg>
);
export const IconMail: React.FC<I> = ({ size = 40, color = COLORS.white, stroke = 2, style }) => (
  <svg {...base(size, style)}><rect x="3" y="5" width="18" height="14" rx="2.5" {...st(color, stroke)} /><path d="M3.5 7l8.5 6.5L20.5 7" {...st(color, stroke)} /></svg>
);
export const IconUser: React.FC<I> = ({ size = 40, color = COLORS.white, stroke = 2, style }) => (
  <svg {...base(size, style)}><circle cx="12" cy="8" r="4" {...st(color, stroke)} /><path d="M4.5 20c.8-4 4-6 7.5-6s6.7 2 7.5 6" {...st(color, stroke)} /></svg>
);
export const IconSend: React.FC<I> = ({ size = 40, color = COLORS.ink, stroke = 2.2, style }) => (
  <svg {...base(size, style)}><path d="M21 3L3 10.5l7 3 3 7L21 3z" {...st(color, stroke)} /><path d="M10 13.5L21 3" {...st(color, stroke)} /></svg>
);
export const IconArrowUp: React.FC<I> = ({ size = 40, color = COLORS.lime, stroke = 3, style }) => (
  <svg {...base(size, style)}><path d="M5 17L17 5M8 5h9v9" {...st(color, stroke)} /></svg>
);
export const IconBolt: React.FC<I> = ({ size = 40, color = COLORS.ink, stroke = 2.2, style }) => (
  <svg {...base(size, style)}><path d="M13 3L5 13.5h6L10 21l9-11h-6.5L13 3z" {...st(color, stroke)} /></svg>
);

/** Cursore del mouse (punta in alto a sinistra). */
export const Cursor: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 56, style }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 24 30" style={{ filter: "drop-shadow(0 6px 8px rgba(8,20,60,.4))", ...style }}>
    <path d="M3 2l17 11.5-7.4 1.4 4.3 8.6-3.6 1.8-4.3-8.7L3.5 22 3 2z" fill={COLORS.ink} stroke={COLORS.white} strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);
