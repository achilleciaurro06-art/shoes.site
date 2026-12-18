import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CANVAS, COLORS } from "../brand/theme";

/**
 * Sfondo di marca: blu elettrico uniforme con gradienti delicatissimi,
 * griglia di punti che scorre lentamente e due anelli in parallasse.
 */
export const Backdrop: React.FC<{ glow?: number }> = ({ glow = 1 }) => {
  const frame = useCurrentFrame();
  const drift = (frame * 0.25) % 64;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.blue }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1100px 1100px at 50% 36%, rgba(60,125,255,${0.55 * glow}) 0%, rgba(21,88,232,0) 70%), radial-gradient(900px 900px at 100% 100%, ${COLORS.blueDeep}CC 0%, rgba(16,58,155,0) 70%), radial-gradient(800px 800px at 0% 0%, ${COLORS.blueDeep}99 0%, rgba(16,58,155,0) 70%)`,
        }}
      />
      <svg width={CANVAS.width} height={CANVAS.height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="dots" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform={`translate(${-drift} ${-drift})`}>
            <circle cx="32" cy="32" r="2.2" fill="#fff" opacity="0.16" />
          </pattern>
          <radialGradient id="fade" cx="50%" cy="45%" r="62%">
            <stop offset="55%" stopColor="#fff" stopOpacity="1" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="m"><rect width="100%" height="100%" fill="url(#fade)" /></mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" mask="url(#m)" />
        <circle cx={540 + Math.sin(frame / 160) * 20} cy={980} r={640} fill="none" stroke="#fff" strokeOpacity={0.06} strokeWidth={2} />
        <circle cx={540 - Math.sin(frame / 200) * 30} cy={980} r={880} fill="none" stroke="#fff" strokeOpacity={0.045} strokeWidth={2} />
      </svg>
    </AbsoluteFill>
  );
};
