import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, FONTS, CANVAS } from "../brand/theme";
import { SPOT01 } from "../config/spot01";
import { STAGE } from "../config/stage";
import { Kinetic } from "../components/Kinetic";
import { IconArrowUp, IconBell, IconChat, IconMail, IconUser } from "../components/Icons";
import { SiteWindow } from "../components/SiteWindow";
import { AddressPill } from "../components/BrowserWindow";
import { POSE, PhoneItem, Stickman, mixPose } from "../components/Stickman";
import { ease, lerp, prog } from "../lib/anim";
import { ContactCard, CLIENT_POS } from "./SceneConversion";
import { useSite } from "../site/SiteProvider";

/** Avvolge un elemento e lo fa "convergere" verso il centro (usata in scena 6). */
export const Converge: React.FC<{ cx: number; cy: number; p: number; children: React.ReactNode }> = ({ cx, cy, p, children }) => {
  const e = p;
  const tx = (STAGE.center.x - cx) * e;
  const ty = (STAGE.center.y - cy) * e;
  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `translate(${tx}px, ${ty}px) scale(${1 - 0.96 * e}) rotate(${e * 40}deg)`, opacity: 1 - Math.max(0, (e - 0.8) / 0.2) }}>
      {children}
    </div>
  );
};

const NOTIFS = [
  { icon: <IconBell size={44} color={COLORS.ink} />, bg: COLORS.lime },
  { icon: <IconMail size={42} color={COLORS.white} />, bg: COLORS.blue },
  { icon: <IconChat size={42} color={COLORS.white} />, bg: COLORS.ink },
];

const Banner: React.FC<{ i: number; p: number; content: number }> = ({ i, p }) => {
  const n = STAGE.notif;
  const c = SPOT01.copy.notifications[i];
  return (
    <div
      style={{
        position: "absolute", left: n.x, top: n.y + i * n.gap, width: n.w, height: n.h, borderRadius: 34, background: "rgba(255,255,255,0.97)",
        boxShadow: "0 26px 50px rgba(7,18,60,.32)", transform: `translateX(${(1 - p) * 700}px)`, opacity: Math.min(1, p * 1.6),
        display: "flex", alignItems: "center", gap: 24, padding: "0 28px", boxSizing: "border-box"
      }}
    >
      <div style={{ width: 72, height: 72, borderRadius: 22, background: NOTIFS[i].bg, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{NOTIFS[i].icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontStretch: "86%", fontSize: 32, color: COLORS.ink, whiteSpace: "nowrap" }}>{c.title}</div>
        <div style={{ fontFamily: FONTS.ui, fontWeight: 500, fontSize: 25, color: "#56627F", marginTop: 4, whiteSpace: "nowrap" }}>{c.body}</div>
      </div>
      <div style={{ fontFamily: FONTS.ui, fontWeight: 700, fontSize: 22, color: "#8C97B3" }}>ORA</div>
    </div>
  );
};

/** Il "tabellone" dei risultati: notifiche, grafico, clienti, stickman soddisfatto. `f` = frame locale della scena 5. */
export const ResultBoard: React.FC<{ f: number; converge?: number }> = ({ f, converge = 0 }) => {
  const cc = STAGE.chartCard;
  const wrap = (cx: number, cy: number, delay: number, node: React.ReactNode) => (
    <Converge cx={cx} cy={cy} p={ease.in(Math.min(1, Math.max(0, (converge - delay) / (1 - delay))))}>{node}</Converge>
  );

  // banner 1: morph dalla card di contatto
  const morph = prog(f, 0, 26, ease.inOut);
  const n = STAGE.notif;
  const c0 = STAGE.contactCard;
  const b0 = {
    x: lerp(c0.x, n.x, morph), y: lerp(c0.y, n.y, morph), w: lerp(c0.w, n.w, morph), h: lerp(c0.h, n.h, morph), r: lerp(34, 34, morph),
  };
  const p2 = prog(f, 26, 24, ease.back);
  const p3 = prog(f, 42, 24, ease.back);

  // grafico
  const cardP = prog(f, 56, 24, ease.back);
  const line = prog(f, 68, 60, ease.inOut);
  const pts: [number, number][] = [[0, 0.1], [0.14, 0.22], [0.28, 0.2], [0.42, 0.4], [0.58, 0.46], [0.74, 0.7], [0.88, 0.78], [1, 0.95]];
  const cw = cc.w - 70;
  const chh = 190;
  const X = (u: number) => 35 + u * cw;
  const Y = (v: number) => 92 + chh - v * chh;
  const path = pts.map(([u, v], i) => `${i ? "L" : "M"}${X(u)},${Y(v)}`).join(" ");
  const area = `${path} L${X(1)},${Y(0)} L${X(0)},${Y(0)} Z`;
  const bars = pts.map(([u, v]) => ({ x: X(u) - 14, h: v * chh * 0.8 }));

  // personaggio
  const ownerIn = prog(f, 4, 26, ease.out);
  let pose = mixPose(POSE.happy, POSE.cheer, prog(f, 90, 14, ease.inOut));
  const jump = Math.max(0, Math.sin(Math.max(0, f - 98) * 0.28)) * 22 * prog(f, 98, 2) * (1 - prog(f, 150, 30));
  pose = { ...pose, bodyY: pose.bodyY - jump, armF: [pose.armF[0] + Math.sin(f * 0.3) * 4 * prog(f, 100, 4), pose.armF[1]] };
  const ownerX = 205 + (1 - ownerIn) * -300;

  const av = (i: number) => prog(f, 100 + i * 7, 18, ease.back);
  const disc = prog(f, 120, 20, ease.out);
  const gone = 1 - prog(f, 0, 18, ease.in);

  return (
    <AbsoluteFill>
      {/* banner 1 (morph) */}
      {wrap(n.x + n.w / 2, n.y + n.h / 2, 0.1,
        <div style={{ position: "absolute", left: b0.x, top: b0.y, width: b0.w, height: b0.h, borderRadius: b0.r, background: "#fff", boxShadow: "0 30px 60px rgba(7,18,60,.4)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: c0.w, height: c0.h, opacity: 1 - prog(f, 0, 12, ease.out) }}><ContactCard confirm={1} typing={1} /></div>
          <div style={{ position: "absolute", inset: 0, opacity: prog(f, 14, 12, ease.out), display: "flex", alignItems: "center", gap: 24, padding: "0 28px" }}>
            <div style={{ width: 72, height: 72, borderRadius: 22, background: NOTIFS[0].bg, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", transform: `rotate(${Math.sin(f / 2.2) * 10 * (1 - prog(f, 26, 24))}deg)` }}>{NOTIFS[0].icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontStretch: "86%", fontSize: 32, color: COLORS.ink, whiteSpace: "nowrap" }}>{SPOT01.copy.notifications[0].title}</div>
              <div style={{ fontFamily: FONTS.ui, fontWeight: 500, fontSize: 25, color: "#56627F", marginTop: 4, whiteSpace: "nowrap" }}>{SPOT01.copy.notifications[0].body}</div>
            </div>
            <div style={{ fontFamily: FONTS.ui, fontWeight: 700, fontSize: 22, color: "#8C97B3" }}>ORA</div>
          </div>
        </div>,
      )}
      {wrap(n.x + n.w / 2, n.y + n.gap + n.h / 2, 0.15, <Banner i={1} p={p2} content={1} />)}
      {wrap(n.x + n.w / 2, n.y + 2 * n.gap + n.h / 2, 0.2, <Banner i={2} p={p3} content={1} />)}

      {/* grafico */}
      {wrap(cc.x + cc.w / 2, cc.y + cc.h / 2, 0.05,
        <div style={{ position: "absolute", left: cc.x, top: cc.y, width: cc.w, height: cc.h, borderRadius: 38, background: COLORS.ink, boxShadow: "0 40px 80px rgba(7,18,60,.45)", transform: `scale(${cardP})`, opacity: cardP > 0 ? 1 : 0, transformOrigin: "50% 100%" }}>
          <div style={{ position: "absolute", left: 35, top: 28, fontFamily: FONTS.display, fontWeight: 900, fontStretch: "90%", fontSize: 30, color: "#fff", letterSpacing: "0.03em" }}>{SPOT01.copy.chartLabelY}</div>
          <div style={{ position: "absolute", right: 30, top: 22, width: 54, height: 54, borderRadius: 54, background: COLORS.lime, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${prog(f, 110, 16, ease.back)})` }}><IconArrowUp size={32} color={COLORS.ink} /></div>
          <svg width={cc.w} height={cc.h} style={{ position: "absolute", inset: 0 }}>
            <defs>
              <linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={COLORS.lime} stopOpacity="0.38" /><stop offset="1" stopColor={COLORS.lime} stopOpacity="0" /></linearGradient>
              <clipPath id="rev"><rect x="0" y="0" width={35 + cw * line + 4} height={cc.h} /></clipPath>
            </defs>
            {[0, 1, 2, 3].map((i) => <line key={i} x1={35} x2={cc.w - 35} y1={92 + (chh / 3) * i} y2={92 + (chh / 3) * i} stroke="#fff" strokeOpacity={0.09} strokeWidth={2} />)}
            {bars.map((b2, i) => <rect key={i} x={b2.x} y={Y(0) - b2.h * prog(f, 64 + i * 4, 22, ease.out)} width={28} height={b2.h * prog(f, 64 + i * 4, 22, ease.out)} rx={8} fill="#fff" opacity={0.14} />)}
            <g clipPath="url(#rev)">
              <path d={area} fill="url(#ar)" />
              <path d={path} fill="none" stroke={COLORS.lime} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            </g>
            {pts.map(([u, v], i) => (u <= line ? <circle key={i} cx={X(u)} cy={Y(v)} r={9} fill={COLORS.ink} stroke={COLORS.lime} strokeWidth={5} opacity={prog(f, 68 + i * 8, 10)} /> : null))}
            <text x={35} y={Y(0) + 40} fontFamily={FONTS.ui} fontWeight={700} fontSize={22} letterSpacing="2" fill="#fff" opacity={0.55}>{SPOT01.copy.chartLabelX}</text>
          </svg>
          {/* clienti */}
          <div style={{ position: "absolute", left: 35, bottom: 26, display: "flex", alignItems: "center" }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ width: 62, height: 62, borderRadius: 62, background: i % 2 ? COLORS.white : COLORS.blue, border: `4px solid ${COLORS.ink}`, marginLeft: i ? -14 : 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${av(i)})` }}>
                <IconUser size={34} color={i % 2 ? COLORS.ink : COLORS.white} />
              </div>
            ))}
            <div style={{ marginLeft: 16, height: 62, borderRadius: 62, background: COLORS.lime, color: COLORS.ink, padding: "0 22px", display: "flex", alignItems: "center", gap: 8, fontFamily: FONTS.display, fontWeight: 900, fontStretch: "90%", fontSize: 26, transform: `scale(${av(4)})` }}>+ CLIENTI</div>
          </div>
        </div>,
      )}

      {/* stickman iniziale, soddisfatto */}
      {wrap(ownerX, 1300, 0,
        <svg width={CANVAS.width} height={CANVAS.height} style={{ position: "absolute", inset: 0 }}>
          <Stickman
            x={ownerX} y={1480} scale={0.85} opacity={ownerIn} pose={pose}
            itemB={(c) => (
              <PhoneItem c={c} glow={disc} tilt={14}>
                <rect x={5} y={8} width={24} height={14} rx={4} fill={COLORS.lime} />
                <rect x={5} y={26} width={24} height={14} rx={4} fill="#fff" opacity={0.6} />
                <rect x={5} y={44} width={24} height={14} rx={4} fill="#fff" opacity={0.3} />
              </PhoneItem>
            )}
          />
        </svg>,
      )}
      {/* eco del cliente che esce */}
      <div style={{ opacity: gone, position: "absolute", left: 0, top: 0 }}>
        <svg width={CANVAS.width} height={CANVAS.height} style={{ position: "absolute", inset: 0 }}>
          <Stickman variant="client" x={CLIENT_POS.x - (1 - gone) * 400} y={CLIENT_POS.y} scale={CLIENT_POS.scale} pose={POSE.cheer} opacity={gone} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/** SCENA 5 — IL RISULTATO. */
export const SceneResult: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = Math.round(SPOT01.scenes.result * SPOT01.fps);
  const { winC } = STAGE;
  const site = useSite();
  // finestra della scena 4: si ritira mentre la card diventa notifica
  const out = prog(frame, 0, 22, ease.in);
  const cta = site.cta;
  const b = 8;
  const zoom = SPOT01.site.zoom * 1.28;
  const s = ((winC.w - 16) / site.width) * zoom;
  const ch = winC.h - 16 - 78;
  const scrollY = Math.max(0, Math.min(site.height - ch / s, cta.y + cta.h / 2 - ch / s / 2));
  void b;
  const disclaimer = prog(frame, 150, 20, ease.out) * (1 - prog(frame, dur - 6, 6));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, top: STAGE.titleTop }}>
        <Kinetic lines={SPOT01.copy.result} from={6} exitAt={dur - 30} size={112} width={940} />
      </div>
      {out < 1 && (
        <div style={{ opacity: 1 - out, transform: `translateY(${out * 140}px) scale(${1 - out * 0.1})`, transformOrigin: "50% 50%" }}>
          <SiteWindow
            frame={frame + 150} scrollY={scrollY} zoom={zoom} focusX={cta.x + cta.w / 2} x={winC.x} y={winC.y} w={winC.w} h={winC.h} radius={28} chromeH={78}
            chrome={<AddressPill height={54}>{SPOT01.site.displayUrl}</AddressPill>}
          />
        </div>
      )}
      <ResultBoard f={frame} />
      <div style={{ position: "absolute", left: 400, width: 600, top: 1432, textAlign: "right", fontFamily: FONTS.ui, fontWeight: 600, fontSize: 21, color: "#fff", opacity: disclaimer * 0.7 }}>{SPOT01.copy.disclaimer}</div>
    </AbsoluteFill>
  );
};
