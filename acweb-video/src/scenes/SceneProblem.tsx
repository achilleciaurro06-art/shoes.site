import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS, CANVAS } from "../brand/theme";
import { SPOT01 } from "../config/spot01";
import { STAGE } from "../config/stage";
import { Kinetic } from "../components/Kinetic";
import { IconBell } from "../components/Icons";
import { PhoneItem, POSE, Stickman, mixPose, rigPoints } from "../components/Stickman";
import { ease, lerp, prog, wave } from "../lib/anim";

/** SCENA 1 — IL PROBLEMA: imprenditore, smartphone muto, leggera frustrazione. */
export const SceneProblem: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = Math.round(SPOT01.scenes.problem * SPOT01.fps);
  const { owner1, owner2 } = STAGE;

  // ingresso + passaggio verso la posizione della scena 2
  const enter = prog(frame, 0, 26, ease.back);
  const leave = prog(frame, dur - 20, 20, ease.inOut);
  const sc = lerp(owner1.scale, owner2.scale * 1.0, leave);
  const px = lerp(owner1.x, owner2.x, leave);
  const py = lerp(owner1.y, owner2.y, leave);

  let pose = mixPose(POSE.stand, POSE.phone, prog(frame, 6, 22));
  pose = mixPose(pose, POSE.phoneAnnoyed, prog(frame, 62, 30, ease.inOut));
  pose = mixPose(pose, POSE.lookUp, prog(frame, dur - 22, 20, ease.inOut));
  // micro-movimenti deterministici: respiro, scossa del telefono, sbuffo
  const shake = Math.sin(frame * 1.7) * 3.2 * prog(frame, 70, 6) * (1 - prog(frame, 94, 8));
  const blinkF = [44, 96].reduce((a, f) => Math.max(a, 1 - Math.min(1, Math.abs(frame - f) / 3)), 0);
  pose = {
    ...pose,
    bodyY: pose.bodyY + Math.sin(frame / 14) * 2.2,
    lean: pose.lean + Math.sin(frame / 22) * 0.8 + prog(frame, 100, 10) * 3 * (1 - prog(frame, 112, 14)),
    armF: [pose.armF[0] + shake, pose.armF[1] + shake * 0.5],
    blink: blinkF,
  };

  const head = rigPoints(pose).head;
  // sbuffo
  const puff = (i: number) => {
    const p = prog(frame, 102 + i * 5, 26, ease.soft);
    return { x: head.x + 46 + p * 70 + i * 6, y: head.y + 22 - p * 50, r: 7 + p * 14 + i * 3, o: Math.sin(p * Math.PI) * 0.5 };
  };

  const cardIn = prog(frame, 34, 22, ease.back);
  const cardOut = prog(frame, dur - 18, 14, ease.in);
  const ring = wave(frame, 36);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, top: STAGE.titleTop, opacity: 1 }}>
        <Kinetic lines={SPOT01.copy.problem} from={14} exitAt={dur - 26} size={114} width={940} />
      </div>

      {/* card "0 richieste" accanto al telefono */}
      <div
        style={{
          position: "absolute", left: 690, top: 1090, width: 330, padding: "26px 28px", borderRadius: 30,
          background: "rgba(16,24,45,0.88)", color: "#fff", boxShadow: "0 30px 60px rgba(7,18,60,.35)",
          transform: `translateY(${(1 - cardIn) * 40 - cardOut * 30}px) scale(${0.85 + 0.15 * cardIn})`, opacity: cardIn * (1 - cardOut),
          transformOrigin: "0 50%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ transform: `rotate(${Math.sin(frame / 7) * 6 * (1 - prog(frame, 80, 20))}deg)` }}><IconBell size={44} color={COLORS.white} /></div>
          <div style={{ fontFamily: FONTS.ui, fontWeight: 700, fontSize: 24, letterSpacing: "0.04em", opacity: 0.7 }}>RICHIESTE</div>
        </div>
        <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontStretch: "80%", fontSize: 150, lineHeight: 1, marginTop: 8, color: COLORS.white }}>
          {Math.round(interpolate(frame, [34, 44], [12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))}
        </div>
        <div style={{ height: 8, borderRadius: 8, background: "rgba(255,255,255,0.16)", marginTop: 10 }} />
        <div style={{ height: 8, borderRadius: 8, background: "rgba(255,255,255,0.10)", marginTop: 10, width: "62%" }} />
        <div style={{ position: "absolute", right: 20, top: 20, width: 16, height: 16, borderRadius: 16, background: COLORS.lime, opacity: 0.25 + 0.5 * ring }} />
      </div>

      <svg width={CANVAS.width} height={CANVAS.height} style={{ position: "absolute", inset: 0 }}>
        <g opacity={enter}>
          <Stickman
            x={px} y={py + (1 - enter) * 60} scale={sc * (0.92 + 0.08 * enter)} pose={pose}
            itemF={(c) => (
              <PhoneItem c={c} glow={0.6} tilt={-8 + shake}>
                <rect x={5} y={6} width={24} height={4} rx={2} fill="#fff" opacity={0.25} />
                <text x={17} y={46} textAnchor="middle" fontFamily={FONTS.display} fontWeight={900} fontSize={30} fill="#fff" opacity={0.85}>0</text>
                <rect x={6} y={60} width={22} height={3} rx={1.5} fill="#fff" opacity={0.18} />
              </PhoneItem>
            )}
          />
        </g>
        {[0, 1, 2].map((i) => {
          const q = puff(i);
          // coordinate: da spazio personaggio a canvas
          return <circle key={i} cx={px + q.x * sc} cy={py + q.y * sc} r={q.r} fill="#fff" opacity={q.o * (1 - leave)} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
