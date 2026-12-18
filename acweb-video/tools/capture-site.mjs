#!/usr/bin/env node
/**
 * CATTURA IL SITO REALE da mostrare nel monitor dello spot.
 *
 *   npm run site:capture -- <percorso-progetto | URL> [opzioni]
 *
 * Cosa fa:
 *  1. Se il target è una cartella: la avvia (script `dev`/`start` di package.json,
 *     oppure un piccolo server statico se è HTML puro). Se è un URL, lo usa così.
 *  2. Apre il sito in Chrome headless alla larghezza scelta, lo "scorre" per far
 *     partire lazy-load e animazioni d'ingresso, e salva uno screenshot full-page.
 *  3. Rileva (opzionale) il pulsante CTA e salva la sua posizione.
 *  Output: public/site/capture.png + public/site/capture.json
 *
 * Poi in src/config/spot01.ts imposta  site.mode = "capture".
 *
 * Opzioni:
 *   --width 1280        larghezza CSS del viewport
 *   --cta "selettore"   selettore CSS del pulsante da evidenziare (scena 4)
 *   --cta-text "TESTO"  in alternativa: testo del pulsante (case-insensitive)
 *   --cmd "npm run dev" comando di avvio (default: auto)
 *   --port 5173         porta del dev-server (default: auto)
 *   --out cartella      output (default: public/site)
 *   --max-height 9000   taglia le pagine troppo lunghe
 *   --chrome path       eseguibile Chrome/Chromium (default: auto)
 */
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const target = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
if (!target) { console.error("Uso: npm run site:capture -- <cartella|URL> [--cta \".btn\"] [--width 1280]"); process.exit(1); }

const width = Number(opt("width", 1280));
const outDir = path.resolve(root, opt("out", "public/site"));
const maxH = Number(opt("max-height", 9000));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const findChrome = () => {
  const cands = [opt("chrome"), process.env.CHROME_PATH];
  const walk = (d, name, depth = 0) => {
    if (!fs.existsSync(d) || !fs.statSync(d).isDirectory() || depth > 5) return null;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isFile() && e.name === name) return p;
      if (e.isDirectory()) { const r = walk(p, name, depth + 1); if (r) return r; }
    }
    return null;
  };
  cands.push(walk(path.join(root, "node_modules/.remotion"), "chrome-headless-shell"));
  cands.push(walk("/opt/pw-browsers/chromium-1243", "chrome"), fs.existsSync("/opt/pw-browsers/chromium") && !fs.statSync("/opt/pw-browsers/chromium").isDirectory() ? "/opt/pw-browsers/chromium" : null);
  cands.push("/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
  return cands.find((c) => c && fs.existsSync(c));
};

const waitFor = async (url, ms = 60000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { const r = await fetch(url); if (r.status < 500) return; } catch {}
    await sleep(500);
  }
  throw new Error(`Il sito non risponde su ${url}`);
};

const mime = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".woff2": "font/woff2", ".woff": "font/woff", ".ico": "image/x-icon" };
const staticServer = (dir) => new Promise((resolve) => {
  const srv = http.createServer((req, res) => {
    let p = path.join(dir, decodeURIComponent(req.url.split("?")[0]));
    if (!p.startsWith(dir)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
    if (!fs.existsSync(p)) { res.writeHead(404); return res.end("not found"); }
    res.writeHead(200, { "content-type": mime[path.extname(p)] ?? "application/octet-stream" });
    fs.createReadStream(p).pipe(res);
  }).listen(0, () => resolve({ srv, url: `http://localhost:${srv.address().port}/` }));
});

let child = null, srv = null, url = target;
try {
  if (!/^https?:\/\//.test(target)) {
    const dir = path.resolve(target);
    if (!fs.existsSync(dir)) throw new Error(`Cartella non trovata: ${dir}`);
    const pkgPath = path.join(dir, "package.json");
    const pkg = fs.existsSync(pkgPath) ? JSON.parse(fs.readFileSync(pkgPath, "utf8")) : null;
    const script = pkg?.scripts?.dev ? "dev" : pkg?.scripts?.start ? "start" : null;
    if (opt("cmd") || script) {
      const port = opt("port", "5173");
      const cmd = opt("cmd", `npm run ${script} -- --port ${port}`);
      console.log(`› avvio: ${cmd}  (in ${dir})`);
      child = spawn(cmd, { cwd: dir, shell: true, stdio: "inherit", detached: true });
      url = `http://localhost:${port}/`;
      await waitFor(url);
    } else {
      const s = await staticServer(dir); srv = s.srv; url = s.url;
      console.log(`› server statico su ${url}`);
    }
  }

  const exe = findChrome();
  if (!exe) throw new Error("Chrome non trovato: usa --chrome <percorso> o CHROME_PATH");
  const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
  await page.addStyleTag({ content: "*{scroll-behavior:auto!important}" });

  // scorri tutta la pagina per attivare lazy-load / reveal on scroll, poi torna in cima
  const h0 = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < Math.min(h0, maxH); y += 500) { await page.evaluate((v) => window.scrollTo(0, v), y); await sleep(160); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(600);

  const height = Math.min(maxH, await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)));
  fs.mkdirSync(outDir, { recursive: true });
  await page.screenshot({ path: path.join(outDir, "capture.png"), fullPage: true, clip: { x: 0, y: 0, width, height }, animations: "disabled" });

  let cta = null;
  const sel = opt("cta"), txt = opt("cta-text");
  if (sel || txt) {
    cta = await page.evaluate(({ sel, txt }) => {
      let el = sel ? document.querySelector(sel) : null;
      if (!el && txt) el = [...document.querySelectorAll("a,button,[role=button]")].find((e) => e.textContent.trim().toLowerCase().includes(txt.toLowerCase()));
      if (!el) return null;
      el.scrollIntoView({ block: "center" });
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left), y: Math.round(r.top + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
    }, { sel, txt });
    if (!cta) console.warn("! CTA non trovata: imposta site.cta a mano in config/spot01.ts");
  }
  const title = await page.title();
  fs.writeFileSync(path.join(outDir, "capture.json"), JSON.stringify({ source: target, title, width, height, cta, capturedAt: new Date().toISOString() }, null, 2));
  await browser.close();
  console.log(`✓ ${width}×${height}px  →  ${path.relative(root, outDir)}/capture.png${cta ? `  · CTA ${JSON.stringify(cta)}` : ""}`);
} catch (e) {
  console.error("✗", e.message);
  process.exitCode = 1;
} finally {
  srv?.close();
  if (child) { try { process.kill(-child.pid); } catch {} }
}
