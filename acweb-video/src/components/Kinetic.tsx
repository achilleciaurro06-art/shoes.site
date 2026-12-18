import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../brand/theme";
import { ease, prog } from "../lib/anim";
import type { Headline } from "../config/spot01";

type Props = {
  lines: Headline;
  /** Frame (locale alla scena) in cui parte l'ingresso. */
  from?: number;
  /** Frame in cui parte l'uscita (opzionale). */
  exitAt?: number;
  size: number;
  /** Larghezza del box in px. */
  width?: number;
  align?: "center" | "left";
  stagger?: number; // frame fra parole
  lineGap?: number;
  color?: string;
  accent?: string;
  /** Variante di ingresso. */
  variant?: "rise" | "slam";
  weight?: number;
  stretch?: number;
};

/**
 * Titolo tipografico animato. Ogni parola sale da una maschera con leggera rotazione;
 * le parole evidenziate diventano lime e ricevono una barra che si disegna sotto.
 */
export const Kinetic: React.FC<Props> = ({
  lines, from = 0, exitAt, size, width = 940, align = "center", stagger = 3, lineGap = 0.02,
  color = COLORS.white, accent = COLORS.lime, variant = "rise", weight = 900, stretch = 82,
}) => {
  const frame = useCurrentFrame();
  let idx = 0;
  const total = lines.flat().length;
  return (
    <div style={{ width, display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start", gap: size * lineGap }}>
      {lines.map((line, li) => (
        <div key={li} style={{ display: "flex", gap: size * 0.2, justifyContent: align === "center" ? "center" : "flex-start", whiteSpace: "nowrap" }}>
          {line.map((w, wi) => {
            const i = idx++;
            const inP = prog(frame, from + i * stagger, 22, ease.out);
            const outP = exitAt === undefined ? 0 : prog(frame, exitAt + (total - 1 - i) * 1.5, 16, ease.in);
            const y = interpolate(inP, [0, 1], [112, 0]) - outP * 112;
            const rot = interpolate(inP, [0, 1], [variant === "slam" ? 0 : 7, 0]);
            const sc = variant === "slam" ? interpolate(inP, [0, 1], [1.5, 1]) : 1;
            const underline = w.hi ? prog(frame, from + i * stagger + 14, 20, ease.out) * (1 - outP) : 0;
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block",
                  position: "relative",
                  overflow: "hidden",
                  padding: `${size * 0.04}px ${size * 0.01}px ${size * 0.1}px`,
                  margin: `${-size * 0.04}px ${-size * 0.01}px ${-size * 0.1}px`,
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: FONTS.display,
                    fontWeight: weight,
                    fontStretch: `${stretch}%`,
                    fontSize: size,
                    lineHeight: 0.95,
                    letterSpacing: "-0.012em",
                    color: w.hi ? accent : color,
                    transform: `translateY(${y}%) rotate(${rot}deg) scale(${sc})`,
                    transformOrigin: "0% 100%",
                    opacity: variant === "slam" ? inP : 1,
                  }}
                >
                  {w.t}
                </span>
                {w.hi && (
                  <span
                    style={{
                      position: "absolute", left: size * 0.01, right: size * 0.01, bottom: size * 0.045, height: size * 0.07,
                      background: accent, opacity: 0.9, borderRadius: 4,
                      transform: `scaleX(${underline})`, transformOrigin: "0 50%",
                    }}
                  />
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
