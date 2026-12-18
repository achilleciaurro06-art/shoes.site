import React from "react";
import { Img, staticFile } from "remotion";
import { PlaceholderSite } from "./PlaceholderSite";
import { useSite } from "./SiteProvider";

/** Sceglie come disegnare il sito: segnaposto React, screenshot reale o iframe live. */
export const SiteContent: React.FC<{ scrollY: number; viewH: number; frame: number }> = ({ scrollY, viewH, frame }) => {
  const site = useSite();
  if (site.mode === "capture" && site.image) {
    return <Img src={staticFile(site.image)} style={{ width: site.width, height: site.height, display: "block" }} />;
  }
  if (site.mode === "iframe" && site.iframeUrl) {
    return <iframe src={site.iframeUrl} title="site" style={{ width: site.width, height: site.height, border: 0, background: "#fff" }} />;
  }
  return <PlaceholderSite scrollY={scrollY} viewH={viewH} frame={frame} />;
};
