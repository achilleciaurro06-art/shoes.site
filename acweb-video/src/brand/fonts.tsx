import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

/** Carica i font di marca (Archivo variabile con asse larghezza + Inter) e blocca il render finché non sono pronti. */
export const useBrandFonts = () => {
  const [handle] = useState(() => delayRender("brand-fonts"));
  useEffect(() => {
    const archivo = new FontFace("Archivo Variable", `url(${staticFile("fonts/archivo-wdth.woff2")}) format("woff2")`, {
      weight: "100 900", stretch: "62% 125%", style: "normal",
    });
    const inter = new FontFace("Inter Variable", `url(${staticFile("fonts/inter-wght.woff2")}) format("woff2")`, {
      weight: "100 900", style: "normal",
    });
    Promise.all([archivo.load(), inter.load()])
      .then((fs) => { fs.forEach((f) => document.fonts.add(f)); })
      .catch((e) => console.error("font load", e))
      .finally(() => continueRender(handle));
  }, [handle]);
};
