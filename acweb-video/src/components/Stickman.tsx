import React from "react";
import { COLORS } from "../brand/theme";

/**
 * STICKMAN — rig vettoriale unico per tutti i video AC Web Studio.
 * Il design è fisso; cambiano solo la posa (numeri) e la variante.
 *
 * Convenzioni: origine (0,0) = punto a terra fra i piedi, y negativa verso l'alto.
 * Angoli in gradi, misurati dalla verticale "giù", positivi verso il lato in cui
 * guarda il personaggio (destra, a meno di `flip`).
 */
export type Pose = {
  bodyX: number;
  bodyY: number; // spostamento verticale del bacino (rimbalzo)
  lean: number; // inclinazione del busto
  head: number; // inclinazione testa (+ = verso il basso)
  lookX: number; // -1..1 direzione sguardo
  lookY: number; // -1..1 (positivo = giù)
  brow: number; // -1 corrucciato · 0 neutro · 1 sollevato
  mood: number; // -1 frustrato · 0 neutro · 1 felice
  lid: number; // 0 occhi aperti · 1 palpebre calate
  blink: number; // 0..1
  armF: [number, number]; // braccio anteriore [spalla, gomito relativo]
  armB: [number, number]; // braccio posteriore
  legF: [number, number]; // gamba anteriore [anca, ginocchio]
  legB: [number, number];
};

export const POSE: Record<string, Pose> = {
  stand: {
    bodyX: 0, bodyY: 0, lean: 0, head: 0, lookX: 0.3, lookY: 0, brow: 0, mood: 0.1, lid: 0, blink: 0,
    armF: [6, 8], armB: [-8, 6], legF: [5, 0], legB: [-5, 0],
  },
  phone: {
    bodyX: 0, bodyY: 0, lean: 6, head: 26, lookX: 0.5, lookY: 0.9, brow: -0.7, mood: -0.7, lid: 0.35, blink: 0,
    armF: [28, 100], armB: [-6, 12], legF: [6, 0], legB: [-6, 0],
  },
  phoneAnnoyed: {
    bodyX: 0, bodyY: 0, lean: 9, head: 30, lookX: 0.6, lookY: 1, brow: -1, mood: -1, lid: 0.5, blink: 0,
    armF: [34, 98], armB: [-14, 70], legF: [8, 0], legB: [-6, 0],
  },
  lookUp: {
    bodyX: 0, bodyY: 0, lean: -2, head: -18, lookX: 0.4, lookY: -0.8, brow: 0.6, mood: 0.35, lid: 0, blink: 0,
    armF: [18, 70], armB: [-6, 10], legF: [5, 0], legB: [-5, 0],
  },
  idea: {
    bodyX: 0, bodyY: 0, lean: -3, head: -10, lookX: 0.5, lookY: -0.4, brow: 0.8, mood: 0.6, lid: 0, blink: 0,
    armF: [4, 6], armB: [-8, 6], legF: [5, 0], legB: [-5, 0],
  },
  point: {
    bodyX: 0, bodyY: 0, lean: 8, head: -4, lookX: 0.8, lookY: -0.2, brow: 0.5, mood: 0.5, lid: 0, blink: 0,
    armF: [112, 6], armB: [-10, 8], legF: [10, 0], legB: [-8, 0],
  },
  watch: {
    bodyX: 0, bodyY: 0, lean: 2, head: -6, lookX: 0.9, lookY: -0.3, brow: 0.5, mood: 0.35, lid: 0, blink: 0,
    armF: [4, 10], armB: [-8, 8], legF: [4, 0], legB: [-4, 0],
  },
  cheer: {
    bodyX: 0, bodyY: -8, lean: -4, head: -8, lookX: 0.2, lookY: -0.3, brow: 1, mood: 1, lid: 0, blink: 0,
    armF: [150, 18], armB: [-150, -18], legF: [12, 0], legB: [-12, 0],
  },
  happy: {
    bodyX: 0, bodyY: 0, lean: -2, head: -4, lookX: 0.3, lookY: 0, brow: 0.8, mood: 1, lid: 0, blink: 0,
    armF: [26, 100], armB: [-10, 10], legF: [7, 0], legB: [-7, 0],
  },
};

export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const m = (x: number, y: number) => x + (y - x) * t;
  const m2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
  return {
    bodyX: m(a.bodyX, b.bodyX), bodyY: m(a.bodyY, b.bodyY), lean: m(a.lean, b.lean), head: m(a.head, b.head),
    lookX: m(a.lookX, b.lookX), lookY: m(a.lookY, b.lookY), brow: m(a.brow, b.brow), mood: m(a.mood, b.mood),
    lid: m(a.lid, b.lid), blink: m(a.blink, b.blink),
    armF: m2(a.armF, b.armF), armB: m2(a.armB, b.armB), legF: m2(a.legF, b.legF), legB: m2(a.legB, b.legB),
  };
};

/** Misure del rig (fisse = stesso design in tutte le scene). */
const L = { thigh: 88, shin: 88, torso: 118, neck: 60, upper: 70, fore: 68, head: 44, limb: 13 };
const rad = (d: number) => (d * Math.PI) / 180;
const dir = (angDownDeg: number): [number, number] => [Math.sin(rad(angDownDeg)), Math.cos(rad(angDownDeg))];
const up = (angUpDeg: number): [number, number] => [Math.sin(rad(angUpDeg)), -Math.cos(rad(angUpDeg))];

/** Posizione (locale al personaggio) della testa e delle mani: serve a ancorare effetti e oggetti. */
export const rigPoints = (p: Pose) => {
  const hipX = p.bodyX;
  const hipY = -(L.thigh + L.shin) + p.bodyY;
  const [tx, ty] = up(p.lean);
  const shX = hipX + tx * L.torso;
  const shY = hipY + ty * L.torso;
  const [nx, ny] = up(p.lean + p.head * 0.35);
  const headX = shX + nx * L.neck;
  const headY = shY + ny * L.neck;
  const arm = (sx: number, sy: number, u: number, f: number) => {
    const [ex, ey] = dir(u);
    const [wx, wy] = dir(u + f);
    return { x: sx + ex * L.upper + wx * L.fore, y: sy + ey * L.upper + wy * L.fore };
  };
  return { head: { x: headX, y: headY }, handF: arm(shX + 6, shY + 8, p.armF[0], p.armF[1]), handB: arm(shX - 6, shY + 8, p.armB[0], p.armB[1]), shoulder: { x: shX, y: shY } };
};

export type HandCtx = { x: number; y: number; angle: number };

export type StickmanProps = {
  pose: Pose;
  variant?: "owner" | "client";
  /** Specchia il personaggio (guarda a sinistra). */
  flip?: boolean;
  scale?: number;
  /** Posizione dei piedi sul canvas. */
  x: number;
  y: number;
  opacity?: number;
  /** Elemento tenuto nella mano anteriore / posteriore. */
  itemF?: (c: HandCtx) => React.ReactNode;
  itemB?: (c: HandCtx) => React.ReactNode;
  shadow?: boolean;
};

export const Stickman: React.FC<StickmanProps> = ({
  pose: p, variant = "owner", flip = false, scale = 1, x, y, opacity = 1, itemF, itemB, shadow = true,
}) => {
  const hipX = p.bodyX;
  const hipY = -(L.thigh + L.shin) + p.bodyY;
  const [tx, ty] = up(p.lean);
  const shX = hipX + tx * L.torso;
  const shY = hipY + ty * L.torso;
  const [nx, ny] = up(p.lean + p.head * 0.35);
  const headX = shX + nx * L.neck;
  const headY = shY + ny * L.neck;

  const leg = (a: number, b: number) => {
    const [kx, ky] = dir(a);
    const kneeX = hipX + kx * L.thigh;
    const kneeY = hipY + ky * L.thigh;
    const [fx, fy] = dir(a - b);
    const footX = kneeX + fx * L.shin;
    const footY = Math.min(kneeY + fy * L.shin, 0);
    return { kneeX, kneeY, footX, footY };
  };
  const arm = (sx: number, sy: number, u: number, f: number) => {
    const [ex, ey] = dir(u);
    const elbowX = sx + ex * L.upper;
    const elbowY = sy + ey * L.upper;
    const [wx, wy] = dir(u + f);
    return { elbowX, elbowY, wristX: elbowX + wx * L.fore, wristY: elbowY + wy * L.fore, angle: u + f };
  };

  const legF = leg(p.legF[0], p.legF[1]);
  const legB = leg(p.legB[0], p.legB[1]);
  const armF = arm(shX + 6, shY + 8, p.armF[0], p.armF[1]);
  const armB = arm(shX - 6, shY + 8, p.armB[0], p.armB[1]);

  const stroke = (c: string, w = L.limb) => ({
    stroke: c, strokeWidth: w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none",
  });
  const backCol = COLORS.whiteDim;
  const lime = COLORS.lime;
  const ink = COLORS.ink;

  const shoe = (fx: number, fy: number, col: string) => (
    <g transform={`translate(${fx} ${fy})`}>
      <path d="M-12,-2 L-12,-12 Q-12,-17 -7,-17 L6,-17 Q10,-8 22,-6 Q26,-5 26,0 Q26,4 22,4 L-8,4 Q-12,4 -12,-2 Z" fill={col} />
      <rect x={-12} y={1} width={38} height={4} rx={2} fill={ink} opacity={0.9} />
    </g>
  );

  // viso
  const mouthCurve = p.mood * 13;
  const eyeY = -3 + p.lookY * 4;
  const eyeX = p.lookX * 7;
  const eyeR = 5.4 * (1 - 0.85 * p.blink);
  const lidCut = p.lid * 8;
  const browTilt = p.brow * 9;
  const headRot = p.lean * 0.5 + p.head;

  const face = (
    <g transform={`translate(${headX} ${headY}) rotate(${headRot})`}>
      <circle r={L.head} fill={COLORS.white} />
      {variant === "client" && (
        <>
          <path d={`M-${L.head - 1},-6 A${L.head - 1},${L.head - 1} 0 0 1 ${L.head - 1},-6 Z`} fill={ink} transform="translate(0,-8)" />
          <path d="M6,-27 Q38,-29 52,-16 L52,-10 Q36,-18 6,-18 Z" fill={ink} />
          <rect x={-10} y={-40} width={20} height={4} rx={2} fill={lime} />
        </>
      )}
      {/* occhi */}
      {[-15, 15].map((ex) => (
        <g key={ex}>
          <ellipse cx={ex + eyeX} cy={eyeY} rx={eyeR} ry={eyeR * 1.15} fill={ink} />
          {lidCut > 0.2 && <rect x={ex + eyeX - 8} y={eyeY - 8} width={16} height={lidCut} fill={COLORS.white} />}
        </g>
      ))}
      {/* sopracciglia */}
      <line x1={-24 + eyeX * 0.3} y1={-17 - p.brow * 3 + browTilt * 0.55} x2={-7 + eyeX * 0.3} y2={-17 - p.brow * 3 - browTilt * 0.55} {...stroke(ink, 4.5)} />
      <line x1={7 + eyeX * 0.3} y1={-17 - p.brow * 3 - browTilt * 0.55} x2={24 + eyeX * 0.3} y2={-17 - p.brow * 3 + browTilt * 0.55} {...stroke(ink, 4.5)} />
      {/* bocca */}
      {p.mood > 0.75 ? (
        <path d={`M-14,15 Q0,${15 + mouthCurve * 1.7} 14,15 Z`} fill={ink} />
      ) : (
        <path d={`M-12,${20 - mouthCurve * 0.25} Q0,${20 + mouthCurve} 12,${20 - mouthCurve * 0.25}`} {...stroke(ink, 4.5)} />
      )}
    </g>
  );

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {shadow && <ellipse cx={0} cy={4} rx={86} ry={11} fill={COLORS.ink} opacity={0.22} />}
      {/* braccio posteriore */}
      <polyline points={`${shX - 6},${shY + 8} ${armB.elbowX},${armB.elbowY} ${armB.wristX},${armB.wristY}`} {...stroke(backCol)} />
      <circle cx={armB.wristX} cy={armB.wristY} r={8} fill={backCol} />
      {itemB?.({ x: armB.wristX, y: armB.wristY, angle: armB.angle })}
      {/* gamba posteriore */}
      <polyline points={`${hipX},${hipY} ${legB.kneeX},${legB.kneeY} ${legB.footX},${legB.footY - 4}`} {...stroke(backCol)} />
      {shoe(legB.footX, legB.footY, COLORS.whiteDim)}
      {/* gamba anteriore */}
      <polyline points={`${hipX},${hipY} ${legF.kneeX},${legF.kneeY} ${legF.footX},${legF.footY - 4}`} {...stroke(COLORS.white)} />
      {shoe(legF.footX, legF.footY, lime)}
      {/* busto: giacca scura */}
      <g>
        <line x1={hipX} y1={hipY + 6} x2={shX} y2={shY} stroke={ink} strokeWidth={50} strokeLinecap="round" />
        {variant === "owner" && (
          <path d={`M${shX - 1},${shY + 8} l-8,8 l8,34 l8,-34 z`} fill={lime} transform={`rotate(${p.lean * 0.8} ${shX} ${shY})`} />
        )}
        {variant === "client" && (
          <line x1={hipX + (shX - hipX) * 0.3} y1={hipY + (shY - hipY) * 0.3} x2={hipX + (shX - hipX) * 0.62} y2={hipY + (shY - hipY) * 0.62} stroke={lime} strokeWidth={50} strokeLinecap="butt" />
        )}
      </g>
      {/* collo */}
      <line x1={shX} y1={shY} x2={headX} y2={headY} {...stroke(COLORS.white, 11)} />
      {face}
      {/* braccio anteriore */}
      <polyline points={`${shX + 6},${shY + 8} ${armF.elbowX},${armF.elbowY} ${armF.wristX},${armF.wristY}`} {...stroke(COLORS.white)} />
      <circle cx={armF.wristX} cy={armF.wristY} r={9} fill={COLORS.white} />
      {itemF?.({ x: armF.wristX, y: armF.wristY, angle: armF.angle })}
    </g>
  );
};

/** Smartphone tenuto in mano. Lo schermo mostra `children` (coordinate locali 0..w, 0..h). */
export const PhoneItem: React.FC<{ c: HandCtx; w?: number; h?: number; glow?: number; children?: React.ReactNode; tilt?: number }> = ({
  c, w = 40, h = 74, glow = 0, children, tilt = 0,
}) => (
  <g transform={`translate(${c.x + 4} ${c.y - h * 0.42}) rotate(${tilt})`}>
    {glow > 0 && <rect x={-w / 2 - 8} y={-8} width={w + 16} height={h + 16} rx={14} fill={COLORS.lime} opacity={0.18 * glow} />}
    <rect x={-w / 2} y={0} width={w} height={h} rx={9} fill={COLORS.ink} stroke={COLORS.white} strokeWidth={2.5} />
    <rect x={-w / 2 + 3} y={3} width={w - 6} height={h - 6} rx={6.5} fill="#1B2748" />
    <g transform={`translate(${-w / 2 + 3} 3)`}>{children}</g>
    <circle cx={c.x - c.x} cy={0} r={0} />
    {/* la mano copre il bordo inferiore */}
    <circle cx={-2} cy={h * 0.64} r={9} fill={COLORS.white} />
  </g>
);
