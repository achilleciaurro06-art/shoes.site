/**
 * AC WEB STUDIO — brand tokens.
 * Tutto ciò che è "identità" vive qui, così ogni futuro video condivide
 * la stessa palette, tipografia e aree di sicurezza.
 */
export const COLORS = {
  blue: "#1558E8", // blu elettrico principale
  blueDeep: "#103A9B", // blu profondo secondario
  white: "#FFFFFF",
  lime: "#B7F36B", // accento / CTA
  ink: "#10182D", // nero-blu scuro
  // derivati (solo tint/shade dei colori ufficiali)
  blueSoft: "#2D6BF0",
  blueGlass: "rgba(255,255,255,0.10)",
  whiteDim: "#CFDDFB",
} as const;

export const FONTS = {
  display: '"Archivo Variable", "Archivo", "Helvetica Neue", Arial, sans-serif',
  ui: '"Inter Variable", "Inter", "Helvetica Neue", Arial, sans-serif',
} as const;

/** Canvas verticale 9:16 */
export const CANVAS = { width: 1080, height: 1920, fps: 30 } as const;

/**
 * Aree di sicurezza Instagram Reels / TikTok.
 * Top: header & tab; bottom: caption + CTA; right: colonna azioni.
 */
export const SAFE = {
  top: 230,
  bottom: 1480, // y massima per contenuti importanti (1920 - 440)
  left: 70,
  right: 1010, // x massima (1080 - 70)
} as const;

export const SAFE_W = SAFE.right - SAFE.left;
