/**
 * Genera fotogrammi di controllo (PNG) a tempi precisi e una contact sheet.
 * Uso: node tools/contact-sheet.mjs <outDir> <sec,sec,sec...> [scale]
 */
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const out = path.resolve(process.argv[2] ?? "out/frames");
const secs = (process.argv[3] ?? "1,3,6,9").split(",").map(Number);
const scale = Number(process.argv[4] ?? 0.5);
fs.mkdirSync(out, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const comp = await selectComposition({ serveUrl, id: "Spot01" });
const files = [];
for (const s of secs) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(s * comp.fps));
  const file = path.join(out, `t${String(s).replace(".", "_")}.png`);
  await renderStill({ composition: comp, serveUrl, frame, output: file, scale });
  files.push(file);
}
const cols = Math.min(files.length, 6);
const rows = Math.ceil(files.length / cols);
const ins = files.flatMap((f) => ["-i", f]);
const chain = files.map((_, i) => `[${i}:v]`).join("");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...ins, "-filter_complex", `${chain}concat=n=${files.length}:v=1:a=0,tile=${cols}x${rows}:padding=8:color=0x10182D`, "-frames:v", "1", path.join(out, "sheet.png")]);
console.log("OK", path.join(out, "sheet.png"));
