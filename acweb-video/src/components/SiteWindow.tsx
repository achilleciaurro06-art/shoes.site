import React from "react";
import { BrowserProps, BrowserWindow } from "./BrowserWindow";
import { SiteViewport, siteMetrics } from "../site/SiteViewport";
import { SiteContent } from "../site/SiteContent";
import { useSite } from "../site/SiteProvider";
import { SPOT01 } from "../config/spot01";

export type SiteWindowProps = Omit<BrowserProps, "children"> & {
  frame: number;
  scrollY: number; // px-sito
  zoom?: number;
  focusX?: number;
  /** Overlay disegnato nel viewport (coordinate px del viewport), es. evidenziazioni CTA. */
  overlay?: (m: ReturnType<typeof siteMetrics> & { cw: number; ch: number }) => React.ReactNode;
};

/** Finestra browser + viewport del sito (segnaposto, screenshot reale o iframe). */
export const SiteWindow: React.FC<SiteWindowProps> = ({ frame, scrollY, zoom, focusX, overlay, ...win }) => {
  const site = useSite();
  const b = 8 * (win.bezel ?? 1);
  const chromeH = win.chromeH ?? 78;
  const cw = win.w - b * 2;
  const ch = win.h - b * 2 - chromeH;
  const view = { cw, ch, siteWidth: SPOT01.site.viewportWidth === site.width ? site.width : site.width, siteHeight: site.height, scrollY, zoom: zoom ?? SPOT01.site.zoom, focusX };
  const m = siteMetrics(view);
  return (
    <BrowserWindow {...win}>
      <SiteViewport {...view}>
        <SiteContent scrollY={scrollY} viewH={ch / m.s} frame={frame} />
      </SiteViewport>
      {overlay?.({ ...m, cw, ch })}
    </BrowserWindow>
  );
};

/** Calcola lo scroll (px-sito) della scena "esperienza" in base a stops/finestra configurati. */
export const scrollForProgress = (t: number, stops: number[], maxScroll: number, win: [number, number]) => {
  // t in 0..1 della scena; mappa su [win0, win1] e attraversa gli stop con easing morbido e piccole pause.
  const u = Math.min(1, Math.max(0, (t - win[0]) / (win[1] - win[0])));
  const n = stops.length - 1;
  if (n <= 0) return stops[0] * maxScroll;
  const seg = Math.min(n - 1, Math.floor(u * n));
  const local = u * n - seg;
  // pausa 22% a inizio e fine di ogni tratto
  const e = Math.min(1, Math.max(0, (local - 0.18) / 0.64));
  const ease = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
  return (stops[seg] + (stops[seg + 1] - stops[seg]) * ease) * maxScroll;
};
