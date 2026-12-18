import React from "react";
import { COLORS, FONTS } from "../brand/theme";
import { SPOT01 } from "../config/spot01";
import { ease, prog } from "../lib/anim";

/** Logo AC WEB STUDIO: marchio "AC" + cursore lime + wordmark. `t` = frame locale dall'inizio dell'animazione. */
export const Logo: React.FC<{ t: number; size?: number; showWord?: boolean }> = ({ t, size = 150, showWord = true }) => {
  const m = prog(t, 0, 24, ease.back);
  const dot = prog(t, 16, 18, ease.back);
  const word = SPOT01.copy.brandTail.split("");
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.2, transform: `translateX(${size * 1.83 * (1 - prog(t, 12, 26, ease.inOut))}px)` }}>
      <div style={{ position: "relative", width: size, height: size, transform: `scale(${m}) rotate(${(1 - m) * -30}deg)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.28, background: COLORS.white, boxShadow: "0 24px 50px rgba(7,18,60,.4)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.display, fontWeight: 900, fontStretch: "78%", fontSize: size * 0.66, color: COLORS.blue, letterSpacing: "-0.02em" }}>
          {SPOT01.copy.brandMark}
        </div>
        <div style={{ position: "absolute", right: -size * 0.12, bottom: -size * 0.12, width: size * 0.34, height: size * 0.34, borderRadius: size * 0.34, background: COLORS.lime, border: `${size * 0.05}px solid ${COLORS.blue}`, transform: `scale(${dot})` }} />
      </div>
      {showWord && (
        <div style={{ display: "flex", flexDirection: "column", gap: size * 0.02 }}>
          <div style={{ display: "flex" }}>
            {word.map((c, i) => {
              const p = prog(t, 14 + i * 1.6, 18, ease.out);
              return <span key={i} style={{ display: "inline-block", width: c === " " ? size * 0.16 : undefined, fontFamily: FONTS.display, fontWeight: 900, fontStretch: "92%", fontSize: size * 0.4, letterSpacing: "0.06em", color: COLORS.white, opacity: p, transform: `translateY(${(1 - p) * 26}px)` }}>{c}</span>;
            })}
          </div>
          <div style={{ height: size * 0.04, background: COLORS.lime, borderRadius: 4, width: `${prog(t, 28, 24, ease.out) * 100}%` }} />
        </div>
      )}
    </div>
  );
};
