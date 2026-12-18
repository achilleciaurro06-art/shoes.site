import React from "react";

export type SiteView = {
  /** Larghezza del viewport (px canvas). */
  cw: number;
  ch: number;
  /** Larghezza CSS del sito (es. 1280). */
  siteWidth: number;
  /** Altezza totale del sito in px-sito. */
  siteHeight: number;
  scrollY: number; // px-sito in cima al viewport
  zoom?: number;
  focusX?: number; // px-sito x al centro quando zoom>1
};

export const siteMetrics = (v: SiteView) => {
  const zoom = v.zoom ?? 1;
  const s = (v.cw / v.siteWidth) * zoom;
  const focusX = v.focusX ?? v.siteWidth / 2;
  const offX = Math.min(0, Math.max(v.cw - v.siteWidth * s, v.cw / 2 - focusX * s));
  const offY = -v.scrollY * s;
  return {
    s, offX, offY,
    /** px-sito → px dentro il viewport */
    toViewport: (x: number, y: number) => ({ x: offX + x * s, y: offY + y * s }),
    /** scroll massimo in px-sito */
    maxScroll: Math.max(0, v.siteHeight - v.ch / s),
  };
};

/**
 * Viewport scorrevole: renderizza `children` a larghezza `siteWidth` e lo scala
 * dentro il box. Scroll, zoom e inquadratura sono solo numeri → controllabili e deterministici.
 */
export const SiteViewport: React.FC<SiteView & { children: React.ReactNode }> = ({ children, ...v }) => {
  const m = siteMetrics(v);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#fff" }}>
      <div
        style={{
          position: "absolute", left: 0, top: 0, width: v.siteWidth, height: v.siteHeight,
          transform: `translate(${m.offX}px, ${m.offY}px) scale(${m.s})`, transformOrigin: "0 0", willChange: "transform",
        }}
      >
        {children}
      </div>
    </div>
  );
};
