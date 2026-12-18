import React from "react";
import { COLORS } from "../brand/theme";

export type BrowserProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
  chromeH?: number;
  /** 0 = barra pura (come una search bar) · 1 = finestra completa con bordo. */
  bezel?: number;
  dots?: number; // opacità dei semafori
  /** Contenuto della barra superiore (barra di ricerca o URL). */
  chrome?: React.ReactNode;
  children?: React.ReactNode;
  shadow?: number;
  rotate?: number;
  scale?: number;
  opacity?: number;
  origin?: string;
  sheen?: number; // 0..1 posizione del riflesso diagonale
  chromeBg?: string;
  chromePad?: number;
};

/**
 * Finestra browser premium: cornice sottile, ombre morbide, riflesso diagonale.
 * Non è un'immagine: il contenuto è un vero viewport (vedi SiteViewport).
 */
export const BrowserWindow: React.FC<BrowserProps> = ({
  x, y, w, h, radius = 28, chromeH = 78, bezel = 1, dots = 1, chrome, children,
  shadow = 1, rotate = 0, scale = 1, opacity = 1, origin = "50% 50%", sheen, chromeBg = "#F1F4FB", chromePad = 22,
}) => {
  const b = 8 * bezel;
  const showBody = h > chromeH + 4;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: w, height: h, opacity,
        transform: `rotate(${rotate}deg) scale(${scale})`, transformOrigin: origin,
        borderRadius: radius + b,
        background: bezel > 0.01 ? COLORS.ink : "transparent",
        boxShadow: `0 ${50 * shadow}px ${90 * shadow}px rgba(7,18,60,${0.42 * shadow}), 0 ${10 * shadow}px ${26 * shadow}px rgba(7,18,60,${0.28 * shadow})`,
        padding: b, boxSizing: "border-box",
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: radius, overflow: "hidden", background: COLORS.white, position: "relative" }}>
        <div
          style={{
            height: chromeH, display: "flex", alignItems: "center", padding: `0 ${chromePad}px`, gap: 18,
            background: chromeBg, borderBottom: showBody ? "1px solid #DDE3F0" : "none", boxSizing: "border-box",
          }}
        >
          <div style={{ display: "flex", gap: 9, opacity: dots, width: dots > 0.01 ? 68 : 0, flex: "none" }}>
            {["#FF6B5E", "#FFC04D", "#B7F36B"].map((c) => (<i key={c} style={{ width: 14, height: 14, borderRadius: 14, background: c, display: "block" }} />))}
          </div>
          <div style={{ flex: 1, minWidth: 0, height: chromeH - 24, position: "relative" }}>{chrome}</div>
        </div>
        {showBody && <div style={{ position: "absolute", top: chromeH, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>{children}</div>}
        {sheen !== undefined && (
          <div
            style={{
              position: "absolute", inset: 0, pointerEvents: "none",
              background: `linear-gradient(115deg, rgba(255,255,255,0) ${sheen * 140 - 40}%, rgba(255,255,255,0.14) ${sheen * 140 - 20}%, rgba(255,255,255,0) ${sheen * 140}%)`,
            }}
          />
        )}
      </div>
    </div>
  );
};

/** Pillola URL/ricerca per la barra del browser. */
export const AddressPill: React.FC<{ children: React.ReactNode; left?: React.ReactNode; height: number; bg?: string; ring?: number; fontSize?: number }> = ({ children, left, height, bg = COLORS.white, ring = 1, fontSize = 24 }) => (
  <div
    style={{
      height, borderRadius: height, background: bg, display: "flex", alignItems: "center", gap: 12,
      padding: "0 22px", boxShadow: `inset 0 0 0 1.5px rgba(221,227,240,${ring})`, boxSizing: "border-box",
      fontFamily: "'Inter Variable', Inter, sans-serif", fontWeight: 600, fontSize, color: COLORS.ink, overflow: "hidden", whiteSpace: "nowrap",
    }}
  >
    {left}
    {children}
  </div>
);
