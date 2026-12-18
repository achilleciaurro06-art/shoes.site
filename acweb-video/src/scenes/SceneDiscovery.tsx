import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, FONTS, CANVAS } from "../brand/theme";
import { SPOT01 } from "../config/spot01";
import { STAGE } from "../config/stage";
import { Kinetic } from "../components/Kinetic";
import { AddressPill } from "../components/BrowserWindow";
import { SiteWindow } from "../components/SiteWindow";
import { Cursor, IconLock, IconSearch } from "../components/Icons";
import { POSE, PhoneItem, Stickman, mixPose, rigPoints } from "../components/Stickman";
import { ease, lerp, prog, wave } from "../lib/anim";

/** SCENA 2 — LA SCOPERTA: ricerca → risultato → la barra diventa finestra browser. */
export const SceneDiscovery: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = Math.round(SPOT01.scenes.discovery * SPOT01.fps);
  const { owner2, searchBar: sb, winA } = STAGE;
  const q = SPOT01.copy.searchQuery;

  // --- tempi (frame locali) ---
  const T = { bar: 16, type: 40, typeEnd: 82, results: 86, cursor: 102, click: 118, morph: 120, morphEnd: dur - 2 };
  const morph = prog(frame, T.morph, T.morphEnd - T.morph, ease.inOut);

  // --- barra → finestra ---
  const grow = prog(frame, T.bar, 22, ease.out); // pallino → barra
  const bw = lerp(sb.h, sb.w, grow);
  const barX = sb.x + (sb.w - bw) / 2;
  const w = lerp(bw, winA.w, morph);
  const h = lerp(sb.h, winA.h, morph);
  const x = lerp(barX, winA.x, morph);
  const y = lerp(sb.y, winA.y, morph);
  const chromeH = lerp(sb.h, 78, morph);
  const radius = lerp(60, 28, morph);
  const bezel = morph;
  const barOpacity = prog(frame, T.bar - 4, 6, ease.out);

  const typed = Math.max(0, Math.min(q.length, Math.floor(((frame - T.type) / (T.typeEnd - T.type)) * q.length)));
  const caret = (Math.floor(frame / 8) % 2 === 0 || typed < q.length) && morph < 0.2;

  // --- personaggi ---
  const ownerPose = mixPose(POSE.lookUp, POSE.watch, prog(frame, 20, 24));
  const ownerP = mixPose(ownerPose, POSE.idea, prog(frame, 92, 16));
  const clientIn = prog(frame, 6, 26, ease.out);
  const clientPose = mixPose(POSE.phone, POSE.happy, prog(frame, 88, 14));
  const typingTap = Math.sin(frame * 1.9) * 2.5 * prog(frame, T.type, 4) * (1 - prog(frame, T.typeEnd, 4));
  const away = prog(frame, T.morph - 8, 22, ease.in);

  const cx = 850;
  const cy = 1480;
  const cs = 0.8;
  const cph = rigPoints(clientPose).handF;
  const phoneX = cx - cph.x * cs;
  const phoneY = cy + cph.y * cs;

  // segnale dal telefono del cliente alla barra
  const sig = prog(frame, T.type - 4, T.typeEnd - T.type + 6, ease.linear);
  const sigPath = `M ${phoneX} ${phoneY - 40} C ${phoneX + 40} ${phoneY - 360}, ${sb.x + sb.w - 60} ${sb.y + 380}, ${sb.x + sb.w - 120} ${sb.y + sb.h + 10}`;

  // risultati
  const resultCards = [
    { url: "latuaattivita.it", title: "LA TUA ATTIVITÀ — SITO UFFICIALE", hero: true },
    { url: "altrosito.it", title: "Servizi e informazioni", hero: false },
    { url: "altrosito2.it", title: "Contatti e orari", hero: false },
  ];
  const resultsFade = 1 - prog(frame, T.morph, 16, ease.in);

  // cursore
  const cur = prog(frame, T.cursor, T.click - T.cursor, ease.inOut);
  const curX = lerp(820, sb.x + 640, cur);
  const curY = lerp(1260, sb.y + 170, cur);
  const clickScale = 1 - 0.18 * Math.sin(prog(frame, T.click - 2, 8, ease.linear) * Math.PI);
  const ripple = prog(frame, T.click, 22, ease.out);

  const urlOp = prog(frame, T.morph + 6, 22, ease.out);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, top: STAGE.titleTop, opacity: 1 }}>
        <Kinetic lines={SPOT01.copy.discovery} from={4} exitAt={T.morph - 4} size={114} width={940} />
      </div>

      {/* risultati di ricerca */}
      {resultCards.map((r, i) => {
        const p = prog(frame, T.results + i * 5, 22, ease.out);
        const yy = sb.y + sb.h + 18 + i * 108;
        const sel = r.hero ? prog(frame, T.results + 18, 14) : 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: sb.x, top: yy, width: sb.w, height: 96, borderRadius: 26, background: "#fff",
              boxShadow: r.hero ? `0 0 0 ${3 + sel * 3}px ${COLORS.lime}, 0 24px 50px rgba(7,18,60,.35)` : "0 14px 30px rgba(7,18,60,.22)",
              opacity: p * resultsFade * (r.hero ? 1 : 0.92), transform: `translateY(${(1 - p) * 40 + (1 - resultsFade) * 30}px)`,
              display: "flex", alignItems: "center", padding: "0 28px", gap: 22, boxSizing: "border-box",
            }}
          >
            <div style={{ width: 52, height: 52, borderRadius: 52, background: r.hero ? COLORS.blue : "#DCE3F3", flex: "none", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: FONTS.display, fontWeight: 900, fontSize: 24 }}>{r.hero ? "N" : ""}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: FONTS.ui, fontWeight: 600, fontSize: 20, color: "#5B6785" }}>{r.url}</div>
              <div style={{ fontFamily: r.hero ? FONTS.display : FONTS.ui, fontWeight: r.hero ? 900 : 700, fontStretch: "88%", fontSize: r.hero ? 30 : 26, color: COLORS.ink, marginTop: 4, whiteSpace: "nowrap" }}>{r.title}</div>
            </div>
            {r.hero && <div style={{ background: COLORS.lime, color: COLORS.ink, borderRadius: 40, padding: "8px 18px", fontFamily: FONTS.display, fontWeight: 900, fontSize: 22, fontStretch: "90%" }}>1°</div>}
          </div>
        );
      })}

      {/* segnale cliente → ricerca */}
      <svg width={CANVAS.width} height={CANVAS.height} style={{ position: "absolute", inset: 0, opacity: (1 - away) * (sig > 0 ? 1 : 0) }}>
        <path d={sigPath} fill="none" stroke={COLORS.lime} strokeWidth={5} strokeLinecap="round" strokeDasharray="2 18" pathLength={100} style={{ strokeDasharray: "0.8 2.6", strokeDashoffset: -frame * 0.25 }} opacity={sig < 1 ? 1 : 0.0} />
      </svg>

      {/* barra → finestra */}
      <div style={{ opacity: barOpacity }}>
        <SiteWindow
          frame={frame} scrollY={0} x={x} y={y} w={w} h={h} radius={radius} chromeH={chromeH} bezel={bezel}
          dots={prog(frame, T.morph + 8, 18)} shadow={0.6 + 0.4 * morph} chromeBg={morph > 0.02 ? undefined : "#FFFFFF"} chromePad={lerp(34, 22, morph)}
          chrome={
            <>
              <div style={{ position: "absolute", inset: 0, opacity: 1 - prog(frame, T.morph, 14, ease.out), overflow: "hidden" }}>
                <AddressPill height={chromeH - 24} ring={morph} fontSize={36} left={<IconSearch size={44} color={COLORS.blue} />}>
                  <span style={{ fontFamily: FONTS.ui, fontWeight: 700, fontSize: 34, letterSpacing: "0.005em" }}>
                    {typed === 0 ? <span style={{ color: "#8C97B3", fontWeight: 500 }}>{SPOT01.copy.searchPlaceholder}</span> : q.slice(0, typed)}
                    {caret && <i style={{ display: "inline-block", width: 3, height: 38, background: COLORS.blue, marginLeft: 3, verticalAlign: "middle" }} />}
                  </span>
                </AddressPill>
              </div>
              <div style={{ position: "absolute", inset: 0, opacity: urlOp }}>
                <AddressPill height={chromeH - 24} left={<IconLock size={22} color={COLORS.ink} />}>{SPOT01.site.displayUrl}</AddressPill>
              </div>
            </>
          }
        />
      </div>

      {/* personaggi */}
      <svg width={CANVAS.width} height={CANVAS.height} style={{ position: "absolute", inset: 0 }}>
        <Stickman
          x={owner2.x} y={owner2.y + away * 420} scale={owner2.scale} pose={ownerP} opacity={1 - away}
        />
        <Stickman
          variant="client" flip x={cx + (1 - clientIn) * 260} y={cy + away * 420} scale={cs} opacity={(1 - away) * clientIn}
          pose={{ ...clientPose, armF: [clientPose.armF[0] + typingTap, clientPose.armF[1]] }}
          itemF={(c) => (
            <PhoneItem c={c} glow={sig > 0 && sig < 1 ? 1 : 0} tilt={-6}>
              <rect x={5} y={8} width={24} height={30} rx={4} fill={COLORS.lime} opacity={0.85} />
              <rect x={5} y={44} width={24} height={4} rx={2} fill="#fff" opacity={0.4} />
              <rect x={5} y={52} width={16} height={4} rx={2} fill="#fff" opacity={0.25} />
            </PhoneItem>
          )}
        />
      </svg>

      {/* cursore + click */}
      {frame >= T.cursor - 4 && frame < T.morph + 24 && (
        <>
          <div style={{ position: "absolute", left: curX - 40, top: curY - 40, width: 80, height: 80, borderRadius: 80, border: `4px solid ${COLORS.lime}`, opacity: ripple > 0 ? (1 - ripple) : 0, transform: `scale(${0.4 + ripple * 1.4})` }} />
          <Cursor style={{ position: "absolute", left: curX, top: curY, transform: `scale(${clickScale})`, transformOrigin: "0 0", opacity: prog(frame, T.cursor - 4, 8) * (1 - prog(frame, T.morph + 10, 12)) }} />
        </>
      )}
    </AbsoluteFill>
  );
};
export const __unused = wave;
