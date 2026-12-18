import React, { createContext, useContext, useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { SPOT01 } from "../config/spot01";
import { PLACEHOLDER } from "./PlaceholderSite";

export type SiteInfo = {
  mode: "placeholder" | "capture" | "iframe";
  width: number;
  height: number;
  cta: { x: number; y: number; w: number; h: number };
  image?: string;
  iframeUrl?: string;
};

const defaultInfo: SiteInfo = { mode: "placeholder", width: PLACEHOLDER.width, height: PLACEHOLDER.height, cta: PLACEHOLDER.cta };
const Ctx = createContext<SiteInfo>(defaultInfo);
export const useSite = () => useContext(Ctx);

/**
 * Carica i metadati del sito da mostrare. Per `capture` legge public/site/capture.json
 * (prodotto da tools/capture-site.mjs); se manca, torna al segnaposto.
 */
export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const cfg = SPOT01.site;
  const [info, setInfo] = useState<SiteInfo>(defaultInfo);
  const [handle] = useState(() => (cfg.mode === "placeholder" ? null : delayRender("site-meta")));

  useEffect(() => {
    if (cfg.mode === "placeholder") return;
    if (cfg.mode === "iframe") {
      setInfo({ mode: "iframe", width: cfg.viewportWidth, height: 4000, cta: cfg.cta ?? PLACEHOLDER.cta, iframeUrl: cfg.iframeUrl });
      if (handle !== null) continueRender(handle);
      return;
    }
    fetch(staticFile(cfg.capture.meta))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("capture.json mancante"))))
      .then((m) => {
        setInfo({
          mode: "capture", width: m.width, height: m.height,
          cta: cfg.cta ?? m.cta ?? { x: m.width / 2 - 150, y: 500, w: 300, h: 80 },
          image: cfg.capture.image,
        });
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => {
        console.warn("[site] capture non disponibile, uso il segnaposto:", e.message);
        setInfo(defaultInfo);
        if (handle !== null) continueRender(handle);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (handle === null) return <Ctx.Provider value={defaultInfo}>{children}</Ctx.Provider>;
  void cancelRender;
  return <Ctx.Provider value={info}>{children}</Ctx.Provider>;
};
