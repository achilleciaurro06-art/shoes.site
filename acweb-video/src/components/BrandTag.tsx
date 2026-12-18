import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../brand/theme";
import { prog, ease } from "../lib/anim";

/** Piccolo tag di marca fisso in alto (area di sicurezza). Sparisce prima del brand finale. */
export const BrandTag: React.FC<{ hideFrom: number }> = ({ hideFrom }) => {
  const frame = useCurrentFrame();
  const o = prog(frame, 8, 16, ease.out) * (1 - prog(frame, hideFrom, 10, ease.in));
  return (
    <div style={{ position: "absolute", left: 80, top: 236, display: "flex", alignItems: "center", gap: 12, opacity: o * 0.9 }}>
      <div style={{ width: 34, height: 34, borderRadius: 10, background: COLORS.white, color: COLORS.blue, fontFamily: FONTS.display, fontWeight: 900, fontStretch: "80%", fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>AC</div>
      <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontStretch: "100%", fontSize: 20, letterSpacing: "0.22em", color: COLORS.white }}>WEB STUDIO</div>
    </div>
  );
};
