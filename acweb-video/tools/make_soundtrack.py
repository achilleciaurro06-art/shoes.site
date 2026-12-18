#!/usr/bin/env python3
"""
Colonna sonora originale per SPOT 01 — sintetizzata da zero (nessuna licenza esterna).
120 BPM, La minore, arrangiamento che segue le sei scene; gli SFX sono agganciati
ai tempi delle animazioni (ricavati dalle durate in src/config/spot01.ts).

Uso:  python3 tools/make_soundtrack.py            ->  public/audio/spot01-soundtrack.(wav|mp3)
Per sostituire la traccia: metti un tuo MP3 in public/audio/ e cambia `audio.src` nel config.
"""
import re, subprocess, pathlib
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
ROOT = pathlib.Path(__file__).resolve().parent.parent
cfg = (ROOT / "src/config/spot01.ts").read_text()
blk = re.search(r"scenes:\s*\{([^}]*)\}", cfg).group(1)
D = {k: float(v) for k, v in re.findall(r"(\w+):\s*([\d.]+)", blk)}
order = ["problem", "discovery", "experience", "conversion", "result", "brand"]
S, t0 = {}, 0.0
for k in order:
    S[k] = t0
    t0 += D[k]
TOTAL = t0
N = int((TOTAL + 1.0) * SR)
BPM = 120
BEAT = 60 / BPM
rng = np.random.default_rng(7)

L = np.zeros(N); R = np.zeros(N)
kick_env = np.zeros(N)  # per sidechain

def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)
def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)

def put(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    n = min(len(sig), N - i)
    l = gain * (1 - max(0, pan)); r = gain * (1 + min(0, pan))
    L[i:i + n] += sig[:n] * l
    R[i:i + n] += sig[:n] * r

def tt(d): return np.arange(int(d * SR)) / SR
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)

def saw(f, d):
    t = tt(d); ph = (f * t) % 1.0
    return 2 * ph - 1
def sq(f, d, w=0.5):
    t = tt(d); return np.where(((f * t) % 1.0) < w, 1.0, -1.0)

def env(n, a, d, s, r):
    e = np.ones(n)
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, max(na, 1))
    e[na:na + nd] = np.linspace(1, s, max(nd, 1))[: len(e[na:na + nd])]
    e[na + nd:] = s
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e

# ---------- strumenti ----------
def kick(t, g=1.0):
    d = 0.32; x = tt(d)
    f = 45 + 110 * np.exp(-x * 28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 7.5)
    s += 0.35 * np.sin(2 * np.pi * np.cumsum(60 + 400 * np.exp(-x * 90)) / SR) * np.exp(-x * 60)
    put(s, t, 0.95 * g)
    i = int(t * SR); n = min(int(0.28 * SR), N - i)
    if n > 0: kick_env[i:i + n] = np.maximum(kick_env[i:i + n], np.exp(-np.arange(n) / SR * 9))

def hat(t, g=0.3, o=False, pan=0.3):
    d = 0.22 if o else 0.06; x = tt(d)
    s = hp(rng.standard_normal(len(x)), 7500) * np.exp(-x * (22 if o else 90))
    put(s, t, g, pan)

def clap(t, g=0.5):
    x = tt(0.22); s = np.zeros(len(x))
    for k in (0, 0.012, 0.026):
        i = int(k * SR); n = len(x) - i
        s[i:] += bp(rng.standard_normal(n), 1100, 3800) * np.exp(-np.arange(n) / SR * 40)
    s = s * 0.8 + bp(rng.standard_normal(len(x)), 900, 3000) * np.exp(-x * 18) * 0.5
    put(s, t, g)

def bass(t, m, d=0.46, g=0.5):
    f = mtof(m); x = tt(d)
    s = lp(saw(f, d), 380) * 0.8 + np.sin(2 * np.pi * f * x) * 0.7
    put(s * env(len(x), 0.005, 0.1, 0.8, 0.06), t, g)

def pluck(t, m, d=0.5, g=0.22, pan=0.0):
    f = mtof(m); x = tt(d)
    s = (saw(f, d) + 0.6 * saw(f * 1.006, d)) * 0.5
    cut = 600 + 5200 * np.exp(-x * 14)
    # filtro dinamico approssimato a blocchi
    out = np.zeros(len(x)); step = 512
    for i in range(0, len(x), step):
        seg = s[i:i + step]
        out[i:i + step] = sosfilt(butter(2, min(cut[i], 12000), "low", fs=SR, output="sos"), seg)
    put(out * np.exp(-x * 7), t, g, pan)

def pad(t, ms, d, g=0.12, bright=1500):
    x = tt(d); s = np.zeros(len(x))
    for m in ms:
        f = mtof(m)
        s += saw(f, d) + saw(f * 1.004, d) + saw(f * 0.996, d)
    s = lp(s, bright, 2) / (len(ms) * 3)
    e = env(len(x), 0.35, 0.2, 0.85, 0.5)
    put(s * e, t, g, 0.0)

def lead(t, m, d=0.45, g=0.2, pan=-0.2):
    f = mtof(m); x = tt(d)
    vib = 1 + 0.003 * np.sin(2 * np.pi * 5.5 * x)
    s = np.sin(2 * np.pi * np.cumsum(f * vib) / SR) * 0.6 + lp(sq(f, d, 0.4), 2800) * 0.35
    put(s * env(len(x), 0.01, 0.1, 0.7, 0.2), t, g, pan)

def whoosh(t, d=0.9, g=0.35, up=True):
    x = tt(d); n = rng.standard_normal(len(x))
    out = np.zeros(len(x)); step = 1024
    for i in range(0, len(x), step):
        u = i / len(x); c = 300 + (7000 * u ** 2 if up else 7000 * (1 - u) ** 2)
        out[i:i + step] = sosfilt(butter(2, [max(120, c * 0.5), min(c * 1.5, 16000)], "band", fs=SR, output="sos"), n[i:i + step])
    e = np.sin(np.pi * np.linspace(0, 1, len(x))) ** (1.5 if up else 1.0)
    put(out * e, t, g, 0.0)

def riser(t, d, g=0.3):
    x = tt(d); n = rng.standard_normal(len(x))
    out = np.zeros(len(x)); step = 1024
    for i in range(0, len(x), step):
        u = i / len(x)
        out[i:i + step] = sosfilt(butter(2, 400 + 9000 * u ** 2, "high", fs=SR, output="sos"), n[i:i + step])
    tone = np.sin(2 * np.pi * np.cumsum(200 + 1400 * (x / d) ** 2) / SR)
    put((out * 0.6 + tone * 0.25) * (x / d) ** 2, t, g)

def impact(t, g=0.9):
    d = 1.6; x = tt(d)
    s = np.sin(2 * np.pi * np.cumsum(38 + 90 * np.exp(-x * 6)) / SR) * np.exp(-x * 2.2)
    s += lp(rng.standard_normal(len(x)), 1800) * np.exp(-x * 6) * 0.5
    put(s, t, g)

def click(t, g=0.5):
    x = tt(0.07)
    s = np.sin(2 * np.pi * 1800 * x) * np.exp(-x * 90) + bp(rng.standard_normal(len(x)), 2500, 9000) * np.exp(-x * 120) * 0.5
    put(s, t, g)

def tick(t, g=0.18, f=2400):
    x = tt(0.03); put(np.sin(2 * np.pi * f * x) * np.exp(-x * 160) + hp(rng.standard_normal(len(x)), 3000) * np.exp(-x * 200) * 0.3, t, g, 0.1)

def pop(t, m=84, g=0.3, pan=0.0):
    x = tt(0.25); f = mtof(m)
    s = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * np.exp(-x * 40))) / SR) * np.exp(-x * 14)
    put(s, t, g, pan)

def chime(t, notes, g=0.26):
    for i, m in enumerate(notes):
        x = tt(1.2); f = mtof(m)
        s = (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 2.01 * x)) * np.exp(-x * 3.2)
        put(s, t + i * 0.07, g, (-0.3, 0.3)[i % 2])

def sigh(t, d=0.9, g=0.18):
    x = tt(d); n = bp(rng.standard_normal(len(x)), 500, 2200) * np.sin(np.pi * x / d) ** 2
    put(n, t, g)
    f = 330 * np.exp(-x * 0.9); put(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) * 0.25, t, g * 0.5)

# ---------- armonia ----------
# Am | F | C | G  (2 battute ciascuno = 4s)
PROG = [([57, 60, 64], 33, [69, 72, 76, 72]), ([53, 57, 60], 29, [65, 69, 72, 69]), ([48, 52, 55], 36, [67, 72, 76, 72]), ([55, 59, 62], 31, [67, 71, 74, 71])]
def chord_at(t):
    return PROG[int(t // 4) % 4]

# ---------- arrangiamento ----------
tS1, tS2, tS3, tS4, tS5, tS6 = (S[k] for k in order)
nbeats = int(TOTAL / BEAT)

# pad per tutto il video (filtro che si apre)
t = 0.0
while t < TOTAL:
    ms, _, _ = chord_at(t)
    br = 700 + 2200 * min(1, t / 20)
    pad(t, ms, 4.4, 0.10 + 0.04 * (t > tS3), br)
    t += 4

for b in range(nbeats):
    t = b * BEAT
    ms, root, arp = chord_at(t)
    bar_beat = b % 4
    # S1: solo battiti sottili + sub
    if tS1 <= t < tS2:
        if bar_beat in (0, 2): tick(t, 0.10, 1500)
        if b % 8 == 0: bass(t, root - 12 + 12, 1.8, 0.35)
    # S2: kick a 1 e 3, hat 8vi, pluck arp 8vi
    if tS2 <= t < tS3:
        if bar_beat in (0, 2): kick(t, 0.8)
        hat(t + BEAT / 2, 0.22)
        for h in range(2):
            pluck(t + h * BEAT / 2, arp[(b * 2 + h) % 4] + 12 * (h % 2 == 0 and 0), 0.35, 0.16, pan=(-0.3, 0.3)[h])
        if bar_beat == 0: bass(t, root, 0.9, 0.38)
    # S3-S4: groove completo
    if tS3 <= t < tS5:
        kick(t, 1.0)
        if bar_beat in (1, 3): clap(t, 0.42)
        hat(t + BEAT / 2, 0.30, o=True)
        if b % 2: hat(t, 0.14)
        for h in range(4):
            bass(t + h * BEAT / 2 if h % 2 == 0 else t + h * BEAT / 2, root if h != 3 else root + 12, 0.24, 0.42)
        for h in range(2):
            pluck(t + h * BEAT / 2, arp[(b * 2 + h) % 4] + (12 if tS4 <= t else 0), 0.38, 0.17, pan=(0.35, -0.35)[h])
    # S5: aggiunge lead + più energia
    if tS5 <= t < tS6:
        kick(t, 1.0)
        if bar_beat in (1, 3): clap(t, 0.46)
        hat(t + BEAT / 2, 0.32, o=True); hat(t + BEAT / 4, 0.12); hat(t + 3 * BEAT / 4, 0.12)
        for h in range(4):
            bass(t + h * BEAT / 2, root, 0.24, 0.42)
        for h in range(2):
            pluck(t + h * BEAT / 2, arp[(b * 2 + h) % 4] + 12, 0.34, 0.17, pan=(0.35, -0.35)[h])
        if bar_beat == 0: lead(t, arp[(b // 4) % 4] + 12, 1.6, 0.17)
        if bar_beat == 2: lead(t, arp[(b // 4 + 2) % 4] + 12, 0.9, 0.15)
    # S6: drop pieno per 4s, poi sfuma in outro
    if tS6 <= t:
        local = t - tS6
        if local < 0.15: continue
        if local < 5.0:
            kick(t, 1.0)
            if bar_beat in (1, 3): clap(t, 0.46)
            hat(t + BEAT / 2, 0.32, o=True)
            for h in range(4): bass(t + h * BEAT / 2, root, 0.24, 0.45)
            for h in range(2): pluck(t + h * BEAT / 2, arp[(b * 2 + h) % 4] + 12, 0.34, 0.18, pan=(0.35, -0.35)[h])
            if bar_beat == 0: lead(t, arp[0] + 12, 1.8, 0.19)
        elif local < 6.6:
            if bar_beat in (0, 2): kick(t, 0.7)
            for h in range(2): pluck(t + h * BEAT / 2, arp[(b * 2 + h) % 4] + 12, 0.4, 0.14, pan=(0.35, -0.35)[h])

# sidechain "pump" sul pad/basso (solo dove c'è il kick pieno)
duck = 1 - 0.38 * kick_env
L *= duck; R *= duck

# ---------- SFX ancorati alle animazioni ----------
f = 1 / 30
# transizioni
for tr in (tS2, tS3, tS4, tS5): whoosh(tr - 0.3, 0.8, 0.30)
sigh(tS1 + 100 * f)
# S2: digitazione, click, morph
for i in range(len(re.findall(r".", "CERCO UN PROFESSIONISTA"))):
    tick(tS2 + (40 + i * (42 / 23)) * f, 0.16, 2200 + (i % 3) * 180)
pop(tS2 + 16 * f, 79, 0.25)
pop(tS2 + 86 * f, 76, 0.18, -0.3); pop(tS2 + 91 * f, 79, 0.18, 0.2); pop(tS2 + 96 * f, 83, 0.18, 0.4)
click(tS2 + 118 * f, 0.55)
whoosh(tS2 + 119 * f, 1.0, 0.30)
# S3: chips
for ff, m in ((70, 84), (104, 88), (138, 91)): pop(tS3 + ff * f, m, 0.28, 0.3)
# S4: click + richiesta
click(tS4 + 94 * f, 0.6)
pop(tS4 + 100 * f, 72, 0.3)
chime(tS4 + 138 * f, [79, 83, 86], 0.30)
# S5: card -> notifica, notifiche, grafico, clienti
whoosh(tS5 + 2 * f, 0.7, 0.28, up=False)
pop(tS5 + 14 * f, 88, 0.3, -0.2)
pop(tS5 + 30 * f, 91, 0.28, 0.25); pop(tS5 + 46 * f, 93, 0.28, -0.25)
x = tt(2.0); sw = np.sin(2 * np.pi * np.cumsum(260 * 2 ** (x / 2.0 * 2.2)) / SR) * (x / 2.0) ** 1.5 * 0.18
put(sw * np.exp(-np.maximum(0, x - 1.6) * 8), tS5 + 68 * f, 1.0)
for i in range(5): pop(tS5 + (100 + i * 7) * f, 84 + i * 2, 0.22, (-0.4, 0.4)[i % 2])
chime(tS5 + 98 * f, [76, 81, 88], 0.26)
riser(tS6 - 2.0, 2.0, 0.33)
# S6: convergenza + impatto logo
whoosh(tS6 - 0.05, 0.9, 0.34, up=False)
impact(tS6 + 0.17, 0.85)
whoosh(tS6 + 24 * f, 0.7, 0.25)
chime(tS6 + 30 * f, [81, 88, 93], 0.30)
for i in range(10): tick(tS6 + (36 + i * 1.6) * f, 0.10, 3000)
click(tS6 + 150 * f, 0.55)
pop(tS6 + 172 * f, 86, 0.3)
chime(tS6 + 176 * f, [74, 81, 86], 0.26)
# chiusura: accordo lungo
for m in (57, 64, 69, 72, 76): lead(tS6 + 5.2, m, 2.6, 0.07, pan=0.0)

# ---------- master ----------
mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.15) * 0.92
mix = mix / max(1e-9, np.abs(mix).max()) * 0.89
n_end = int(TOTAL * SR)
mix = mix[: n_end + int(0.3 * SR)]
fade = np.ones(len(mix)); nf = int(0.9 * SR); fade[n_end - nf:n_end] = np.linspace(1, 0, nf); fade[n_end:] = 0
mix *= fade[:, None]
out = ROOT / "public/audio"; out.mkdir(parents=True, exist_ok=True)
wav = out / "spot01-soundtrack.wav"
import wave
with wave.open(str(wav), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix[:n_end] * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-codec:a", "libmp3lame", "-b:a", "256k", str(out / "spot01-soundtrack.mp3")], check=True)
wav.unlink()
print("OK", out / "spot01-soundtrack.mp3", f"{TOTAL:.1f}s")
