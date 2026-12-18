import React from "react";
import { interpolate } from "remotion";
import { FONTS } from "../brand/theme";
import { Diorama } from "./Diorama";

/**
 * SITO SEGNAPOSTO (temporaneo, sostituibile).
 * Sito fittizio di un'attività generica costruito in React, a larghezza 1280.
 * Si sostituisce impostando `site.mode = "capture"` in config/spot01.ts
 * dopo aver eseguito `npm run site:capture -- <repo|url>`.
 */
export const PLACEHOLDER = {
  width: 1280,
  height: 3880,
  cta: { x: 80, y: 612, w: 300, h: 88 },
  /** Dove finisce la sezione "story" con il diorama (poi il sito prosegue). */
  storyEnd: 1700,
  sections: [0, 100, 860, 1700, 1820, 2540, 3140, 3600],
};

const SHIFT = 840;
const ink = "#10182D";
const blue = "#1558E8";
const lime = "#B7F36B";
const disp: React.CSSProperties = { fontFamily: FONTS.display, fontWeight: 900, fontStretch: "84%", letterSpacing: "-0.01em", textTransform: "uppercase" };
const ui: React.CSSProperties = { fontFamily: FONTS.ui, fontWeight: 500 };

/** Reveal guidato dallo scroll: l'elemento entra quando il suo top entra nel viewport. */
const reveal = (scrollY: number, viewH: number, top: number, delay = 0) => {
  const p = interpolate(scrollY + viewH - top, [40 + delay, 260 + delay], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const e = 1 - Math.pow(1 - p, 3);
  return { opacity: e, transform: `translateY(${(1 - e) * 46}px)` } as React.CSSProperties;
};

const Btn: React.FC<{ x: number; y: number; w: number; h: number; label: string; bg: string; color: string; border?: string }> = ({ x, y, w, h, label, bg, color, border }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: h / 2, background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: border ? `inset 0 0 0 2px ${border}` : "none", ...disp, fontStretch: "92%", fontSize: 24, letterSpacing: "0.02em" }}>
    {label}
  </div>
);

export const PlaceholderSite: React.FC<{ scrollY: number; viewH: number; frame: number }> = ({ scrollY, viewH, frame }) => {
  return (
    <div style={{ position: "relative", width: PLACEHOLDER.width, height: PLACEHOLDER.height, background: "#F6F8FD", color: ink, overflow: "hidden" }}>
      {/* NAV */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 100, background: "#fff", boxShadow: "0 1px 0 #E3E8F3" }}>
        <div style={{ position: "absolute", left: 80, top: 30, ...disp, fontSize: 36 }}>NORDA<span style={{ color: blue }}>.</span></div>
        {["STUDIO", "SERVIZI", "METODO", "CONTATTI"].map((t, i) => (
          <div key={t} style={{ position: "absolute", left: 470 + i * 130, top: 38, ...ui, fontWeight: 700, fontSize: 18, letterSpacing: "0.08em" }}>{t}</div>
        ))}
        <Btn x={1040} y={24} w={160} h={52} label="PRENOTA" bg={ink} color="#fff" />
      </div>

      {/* HERO */}
      <div style={{ position: "absolute", left: 0, top: 100, width: 1280, height: 760, background: "#F6F8FD" }}>
        <div style={{ position: "absolute", left: 80, top: 86, ...ui, fontWeight: 700, fontSize: 20, color: blue, letterSpacing: "0.14em" }}>FISIOTERAPIA &amp; RIABILITAZIONE</div>
        <div style={{ position: "absolute", left: 80, top: 150, width: 660, ...disp, fontSize: 70, lineHeight: 0.98, whiteSpace: "nowrap" }}>
          MUOVITI MEGLIO.<br /><span style={{ color: blue }}>VIVI</span> MEGLIO.
        </div>
        <div style={{ position: "absolute", left: 80, top: 400, width: 520, ...ui, fontSize: 25, lineHeight: 1.45, color: "#46506B" }}>
          Percorsi personalizzati con specialisti dedicati. Prenota online la tua prima valutazione.
        </div>
        <Btn x={80} y={512} w={300} h={88} label="CONTATTACI" bg={lime} color={ink} />
        <Btn x={404} y={512} w={290} h={88} label="SCOPRI I SERVIZI" bg="transparent" color={ink} border={ink} />
      </div>

      {/* STORY — il diorama resta "appeso" al viewport mentre la pagina scorre e ruota con lo scroll */}
      <div style={{ position: "absolute", left: 0, top: 860, width: 1280, height: PLACEHOLDER.storyEnd - 860, background: "linear-gradient(#F6F8FD, #EAF0FC)" }}>
        <svg width="1280" height={PLACEHOLDER.storyEnd - 860} style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
          {Array.from({ length: 17 }).map((_, i) => <line key={i} x1={i * 80} x2={i * 80} y1="0" y2="840" stroke="#D5DEF1" strokeWidth="1" />)}
        </svg>
      </div>
      <div style={{ position: "absolute", left: 80, top: 920, ...ui, fontWeight: 700, fontSize: 20, color: blue, letterSpacing: "0.14em", ...reveal(scrollY, viewH, 920) }}>IL NOSTRO STUDIO</div>
      <div style={{ position: "absolute", left: 80, top: 966, ...disp, fontSize: 76, lineHeight: 0.98, whiteSpace: "nowrap", ...reveal(scrollY, viewH, 966) }}>
        UN LUOGO<br />PENSATO<br /><span style={{ color: blue }}>PER TE.</span>
      </div>
      {[
        { t: "SEDE MODERNA", d: "Spazi accessibili, attrezzati e pensati per il recupero." },
        { t: "SPECIALISTI DEDICATI", d: "Un team che ti segue dalla prima valutazione." },
        { t: "PERCORSI SU MISURA", d: "Ogni programma parte dalle tue esigenze." },
      ].map((r, i) => (
        <div key={r.t} style={{ position: "absolute", left: 80, top: 1330 + i * 112, width: 600, display: "flex", gap: 22, alignItems: "center", ...reveal(scrollY, viewH, 1330 + i * 112, 40) }}>
          <div style={{ width: 64, height: 64, borderRadius: 64, background: ink, color: lime, ...disp, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{i + 1}</div>
          <div>
            <div style={{ ...disp, fontStretch: "88%", fontSize: 32 }}>{r.t}</div>
            <div style={{ ...ui, fontSize: 20, color: "#56627F", marginTop: 4 }}>{r.d}</div>
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 735, top: Math.min(Math.max(150, scrollY + 90), PLACEHOLDER.storyEnd - 680 - 40) }}>
        <Diorama angle={28 + scrollY * 0.4 + frame * 0.12} frame={frame} w={480} h={680} />
      </div>

      {/* resto del sito (spostato sotto la sezione story) */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 3040, transform: `translateY(${SHIFT}px)` }}>
      {/* STRIP */}
      <div style={{ position: "absolute", left: 0, top: 860, width: 1280, height: 120, background: ink, display: "flex", alignItems: "center", justifyContent: "space-around", color: "#fff", ...disp, fontStretch: "88%", fontSize: 26 }}>
        {["PRENOTA ONLINE", "SPECIALISTI DEDICATI", "PIÙ SEDI", "PERCORSI SU MISURA"].map((t) => (
          <span key={t} style={{ display: "flex", gap: 14, alignItems: "center" }}><i style={{ width: 12, height: 12, background: lime, borderRadius: 12, display: "block" }} />{t}</span>
        ))}
      </div>

      {/* SERVIZI */}
      <div style={{ position: "absolute", left: 80, top: 1060, ...disp, fontSize: 84, lineHeight: 0.95, ...reveal(scrollY, viewH, 1060 + SHIFT) }}>I NOSTRI<br /><span style={{ color: blue }}>SERVIZI</span></div>
      {[
        { n: "01", t: "RIABILITAZIONE", d: "Percorsi post-intervento e recupero funzionale.", bg: "#fff", fg: ink },
        { n: "02", t: "TERAPIA MANUALE", d: "Trattamenti mirati per dolore e mobilità.", bg: blue, fg: "#fff" },
        { n: "03", t: "PREVENZIONE", d: "Programmi di movimento per stare bene nel tempo.", bg: lime, fg: ink },
      ].map((c, i) => (
        <div key={c.n} style={{ position: "absolute", left: 80 + i * 396, top: 1330, width: 368, height: 330, borderRadius: 34, background: c.bg, color: c.fg, padding: 34, boxSizing: "border-box", boxShadow: "0 22px 50px rgba(16,24,45,.10)", ...reveal(scrollY, viewH, 1330 + SHIFT, i * 70) }}>
          <div style={{ ...ui, fontWeight: 800, fontSize: 20, opacity: 0.6 }}>{c.n}</div>
          <div style={{ ...disp, fontSize: 44, lineHeight: 1, marginTop: 70 }}>{c.t}</div>
          <div style={{ ...ui, fontSize: 21, lineHeight: 1.4, marginTop: 16, opacity: 0.85 }}>{c.d}</div>
        </div>
      ))}

      {/* METODO */}
      <div style={{ position: "absolute", left: 0, top: 1760, width: 1280, height: 540, background: "#fff" }} />
      <div style={{ position: "absolute", left: 80, top: 1830, ...disp, fontSize: 84, lineHeight: 0.95, ...reveal(scrollY, viewH, 1830 + SHIFT) }}>IL NOSTRO <span style={{ color: blue }}>METODO</span></div>
      {["PRENOTI", "VALUTIAMO", "TI SEGUIAMO"].map((t, i) => (
        <div key={t} style={{ position: "absolute", left: 80 + i * 396, top: 2040, width: 368, ...reveal(scrollY, viewH, 2040 + SHIFT, i * 70) }}>
          <div style={{ width: 84, height: 84, borderRadius: 84, background: ink, color: lime, ...disp, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
          <div style={{ ...disp, fontSize: 44, marginTop: 26 }}>{t}</div>
          <div style={{ height: 8, borderRadius: 8, background: "#E6EBF6", marginTop: 20, width: 300 }} />
          <div style={{ height: 8, borderRadius: 8, background: "#E6EBF6", marginTop: 12, width: 220 }} />
        </div>
      ))}

      {/* CTA BAND */}
      <div style={{ position: "absolute", left: 80, top: 2380, width: 1120, height: 330, borderRadius: 44, background: blue, color: "#fff", ...reveal(scrollY, viewH, 2380 + SHIFT) }}>
        <div style={{ position: "absolute", left: 70, top: 62, ...disp, fontSize: 88, lineHeight: 0.95 }}>PRONTO A<br />INIZIARE?</div>
        <Btn x={760} y={120} w={290} h={88} label="CONTATTACI" bg={lime} color={ink} />
      </div>

      {/* FOOTER */}
      <div style={{ position: "absolute", left: 0, top: 2790, width: 1280, height: 250, background: ink, color: "#fff" }}>
        <div style={{ position: "absolute", left: 80, top: 70, ...disp, fontSize: 44 }}>NORDA<span style={{ color: lime }}>.</span></div>
        <div style={{ position: "absolute", left: 80, top: 140, ...ui, fontSize: 18, opacity: 0.6 }}>Sito dimostrativo · contenuti fittizi</div>
      </div>
      </div>
    </div>
  );
};
