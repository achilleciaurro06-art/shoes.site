import { Easing, interpolate } from "remotion";

/** Curve di easing condivise: tutto il motion del brand usa solo queste. */
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // ingresso morbido, "expo-out"
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.56, 0.64, 1), // overshoot elegante
  soft: Easing.bezier(0.33, 1, 0.68, 1),
  linear: (t: number) => t,
};

type Ease = (t: number) => number;

/** Progresso 0→1 tra `start` e `start+dur` (in frame), con easing. */
export const prog = (
  frame: number,
  start: number,
  dur: number,
  easing: Ease = ease.out,
) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Interpola fra più keyframe [frame, valore] con easing per tratto. */
export const keys = (
  frame: number,
  frames: number[],
  values: number[],
  easing: Ease = ease.inOut,
) =>
  interpolate(frame, frames, values, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Oscillazione deterministica (niente random): 0..1..0 */
export const wave = (frame: number, period: number, phase = 0) =>
  0.5 - 0.5 * Math.cos(((frame + phase) / period) * Math.PI * 2);

/** Numero pseudo-casuale deterministico a partire da un seme. */
export const seeded = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
