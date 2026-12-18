import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, FONTS, CANVAS } from "../brand/theme";
import { SPOT01 } from "../config/spot01";
import { STAGE } from "../config/stage";
import { Kinetic } from "../components/Kinetic";
import { AddressPill } from "../components/BrowserWindow";
import { SiteWindow } from "../components/SiteWindow";
import { Cursor, IconCheck, IconLock, IconUser } from "../components/Icons";
import { POSE, Stickman, mixPose, rigPoints } from "../components/Stickman";
import { useSite } from "../site/SiteProvider";
import { ease, lerp, prog } from "../lib/anim";
import { experienceScroll, useExperienceMetrics } from "./SceneExperience";

export const CLIENT_POS = { x: 215, y: 1480, scale: 0.85 };

/** Card "richiesta di contatto": stato aperto → conferma. Riutilizzata dalla scena 5 (morph in notifica). */
export const ContactCard: React.FC<{ confirm: number; typing: number }> = ({ confirm, typing }) => (
  <div style={{ position: "absolute", inset: 0, padding: 30, boxSizing: "border-box", fontFamily: FONTS.ui }}>
    <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontStretch: "88%", fontSize: 30, color: COLORS.ink, letterSpacing: "0.02em" }}>{SPOT01.copy.contactTitle}</div>
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 22 }}>
      <div style={{ width: 56, height: 56, borderRadius: 56, background: COLORS.blue, display: "flex", alignItems: "center", justifyContent: "center" }}><IconUser size={32} /></div>
      <div style={{ flex: 1 }}>
        <div style={{ height: 14, borderRadius: 7, background: COLORS.ink, width: `${Math.min(1, typing * 1.6) * 62}%` }} />
        <div style={{ height: 10, borderRadius: 5, background: "#C9D2E8", marginTop: 10, width: `${Math.min(1, typing * 1.6) * 40}%` }} />
      </div>
    </div>
    {[0.9, 0.78, 0.5].map((wd, i) => (
      <div key={i} style={{ height: 12, borderRadius: 6, background: "#DCE3F3", marginTop: i === 0 ? 26 : 14, width: `${Math.max(0, Math.min(1, typing * 2.2 - i * 0.4)) * wd * 100}%` }} />
    ))}
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 28, height: 76, borderRadius: 38, background: confirm > 0.5 ? COLORS.ink : COLORS.lime, color: confirm > 0.5 ? COLORS.lime : COLORS.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: FONTS.display, fontWeight: 900, fontStretch: "92%", fontSize: 30, letterSpacing: "0.02em" }}>
      {confirm > 0.5 ? (<><IconCheck size={36} color={COLORS.lime} />{SPOT01.copy.contactConfirm}</>) : "INVIA RICHIESTA"}
    </div>
  </div>
);

/** SCENA 4 — LA CONVERSIONE: il pulsante si evidenzia, click, richiesta di contatto. */
export const SceneConversion: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = Math.round(SPOT01.scenes.conversion * SPOT01.fps);
  const site = useSite();
  const { winB, winC, contactCard: cc } = STAGE;
  const { maxScroll } = useExperienceMetrics();
  const cta = site.cta;

  const T = { cursorIn: 58, click: 94, card: 100, typing: 108, confirm: 138 };

  const g = prog(frame, 0, 26, ease.inOut);
  const x = lerp(winB.x, winC.x, g);
  const y = lerp(winB.y, winC.y, g);
  const w = lerp(winB.w, winC.w, g);
  const h = lerp(winB.h, winC.h, g);

  // zoom/scroll verso il pulsante
  const zoomP = prog(frame, 18, 34, ease.inOut);
  const zoom = lerp(SPOT01.site.zoom, SPOT01.site.zoom * 1.28, zoomP);
  const b = 8;
  const cw = w - b * 2;
  const ch = h - b * 2 - 78;
  const s = (cw / site.width) * zoom;
  const targetScroll = Math.max(0, Math.min(site.height - ch / s, cta.y + cta.h / 2 - ch / s / 2));
  const startScroll = experienceScroll(1, maxScroll);
  const scrollY = lerp(startScroll, targetScroll, prog(frame, 0, 34, ease.inOut));
  const focusX = cta.x + cta.w / 2;

  // personaggio
  const cIn = prog(frame, 6, 28, ease.out);
  const pose = mixPose(mixPose(POSE.watch, POSE.point, prog(frame, 44, 18, ease.inOut)), POSE.cheer, prog(frame, T.confirm, 16) * 0.35);
  const hand = rigPoints(pose).handF;
  const handX = CLIENT_POS.x + hand.x * CLIENT_POS.scale;
  const handY = CLIENT_POS.y + hand.y * CLIENT_POS.scale;

  // cursore → pulsante (in coordinate canvas)
  const vp = (px: number, py: number) => {
    const m = { s, offX: Math.min(0, Math.max(cw - site.width * s, cw / 2 - focusX * s)), offY: -scrollY * s };
    return { x: x + b + m.offX + px * m.s, y: y + b + 78 + m.offY + py * m.s };
  };
  const btn = vp(cta.x + cta.w * 0.55, cta.y + cta.h * 0.55);
  const cur = prog(frame, T.cursorIn, T.click - T.cursorIn, ease.inOut);
  const curX = lerp(handX + 20, btn.x, cur);
  const curY = lerp(handY - 10, btn.y, cur);
  const press = Math.sin(prog(frame, T.click - 3, 9, ease.linear) * Math.PI);
  const ripple = prog(frame, T.click, 22, ease.out);

  const cardP = prog(frame, T.card, 22, ease.back);
  const typing = prog(frame, T.typing, 28, ease.linear);
  const confirm = prog(frame, T.confirm, 10, ease.out);
  const pulse = prog(frame, 40, 60, ease.linear);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, top: STAGE.titleTop }}>
        <Kinetic lines={SPOT01.copy.conversion} from={6} exitAt={dur - 26} size={104} width={940} />
      </div>

      <SiteWindow
        frame={frame + 90} scrollY={scrollY} zoom={zoom} focusX={focusX} x={x} y={y} w={w} h={h} radius={28} chromeH={78}
        chrome={<AddressPill height={54} left={<IconLock size={22} />}>{SPOT01.site.displayUrl}</AddressPill>}
        overlay={(m) => {
          const p = m.toViewport(cta.x, cta.y);
          const W = cta.w * m.s;
          const H = cta.h * m.s;
          const on = prog(frame, 38, 14, ease.out);
          const sc = 1 + 0.06 * on - 0.06 * press;
          return (
            <>
              {[0, 1].map((i) => {
                const q = (pulse * 2.4 + i * 0.5) % 1;
                return <div key={i} style={{ position: "absolute", left: p.x - 10 - q * 30, top: p.y - 10 - q * 30, width: W + 20 + q * 60, height: H + 20 + q * 60, borderRadius: H, border: `${4 * (1 - q) + 1}px solid ${COLORS.lime}`, opacity: on * (1 - q) * (frame < T.click + 6 ? 1 : 0) }} />;
              })}
              {SPOT01.site.ctaMode === "overlay" && (
                <div style={{ position: "absolute", left: p.x, top: p.y, width: W, height: H, borderRadius: H, background: COLORS.lime, color: COLORS.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.display, fontWeight: 900, fontStretch: "92%", fontSize: H * 0.3, transform: `scale(${sc})` }}>{SPOT01.copy.ctaLabel}</div>
              )}
              {SPOT01.site.ctaMode === "native" && (
                <div style={{ position: "absolute", left: p.x, top: p.y, width: W, height: H, borderRadius: H, boxShadow: `0 0 ${30 * on}px ${COLORS.lime}`, transform: `scale(${sc})`, opacity: on * (1 - 0.6 * press) }} />
              )}
            </>
          );
        }}
      />

      <svg width={CANVAS.width} height={CANVAS.height} style={{ position: "absolute", inset: 0 }}>
        <Stickman variant="client" x={CLIENT_POS.x - (1 - cIn) * 300} y={CLIENT_POS.y} scale={CLIENT_POS.scale} opacity={cIn} pose={{ ...pose, bodyY: pose.bodyY + Math.sin(frame / 14) * 2 }} />
      </svg>

      {/* richiesta di contatto */}
      <div style={{ position: "absolute", left: cc.x, top: cc.y, width: cc.w, height: cc.h, borderRadius: 34, background: "#fff", boxShadow: "0 40px 80px rgba(7,18,60,.45)", transform: `scale(${cardP})`, opacity: cardP > 0 ? 1 : 0, transformOrigin: "20% 0%" }}>
        <ContactCard confirm={confirm} typing={typing} />
        {confirm > 0 && (
          <div style={{ position: "absolute", right: -26, top: -26, width: 78, height: 78, borderRadius: 78, background: COLORS.lime, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${prog(frame, T.confirm, 14, ease.back)})`, boxShadow: "0 12px 26px rgba(7,18,60,.35)" }}>
            <IconCheck size={46} />
          </div>
        )}
      </div>

      {/* cursore */}
      {frame >= T.cursorIn - 6 && frame < T.card + 24 && (
        <>
          <div style={{ position: "absolute", left: curX - 45, top: curY - 45, width: 90, height: 90, borderRadius: 90, border: `5px solid ${COLORS.white}`, opacity: ripple > 0 ? 1 - ripple : 0, transform: `scale(${0.3 + ripple * 1.3})` }} />
          <Cursor style={{ position: "absolute", left: curX, top: curY, transform: `scale(${1 - 0.15 * press})`, transformOrigin: "0 0", opacity: prog(frame, T.cursorIn - 6, 8) * (1 - prog(frame, T.card + 10, 12)) }} />
        </>
      )}
    </AbsoluteFill>
  );
};
