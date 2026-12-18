import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../brand/theme";
import { SPOT01, sceneFrames } from "../config/spot01";
import { STAGE } from "../config/stage";
import { Kinetic } from "../components/Kinetic";
import { Logo } from "../components/Logo";
import { Cursor, IconSend } from "../components/Icons";
import { ResultBoard } from "./SceneResult";
import { ease, lerp, prog, wave } from "../lib/anim";

/** SCENA 6 — BRAND FINALE: convergenza, logo, headline, sottotitolo, CTA. */
export const SceneBrand: React.FC = () => {
  const frame = useCurrentFrame();
  const resultDur = sceneFrames().scenes.result.dur;
  const c = STAGE.center;

  const conv = prog(frame, 0, 28, ease.linear);
  const flash = prog(frame, 24, 26, ease.out);
  const logoMove = prog(frame, 76, 26, ease.inOut);
  const logoY = lerp(c.y - 40, 380, logoMove);
  const logoScale = lerp(1.15, 0.82, logoMove);

  const T = { head: 84, sub: 140, cta: 172, cursor: 150 };
  const sub = prog(frame, T.sub, 22, ease.out);
  const ctaP = prog(frame, T.cta, 22, ease.back);
  const pulse = wave(frame, 40);

  // cursore che "clicca" la parola CLICK
  const cur = prog(frame, T.cursor - 40, 36, ease.inOut);
  const curX = lerp(780, 905, cur);
  const curY = lerp(1060, 792, cur);
  const click = prog(frame, T.cursor, 20, ease.out);
  const press = Math.sin(prog(frame, T.cursor - 3, 9, ease.linear) * Math.PI);

  return (
    <AbsoluteFill>
      {conv < 1 && <ResultBoard f={resultDur - 1} converge={conv} />}

      {/* onda d'urto che apre il logo */}
      <div style={{ position: "absolute", left: c.x - 40, top: c.y - 40 - 40, width: 80, height: 80, borderRadius: 80, border: `6px solid ${COLORS.lime}`, opacity: flash > 0 ? 1 - flash : 0, transform: `scale(${1 + flash * 16})` }} />
      <div style={{ position: "absolute", left: c.x - 40, top: c.y - 80, width: 80, height: 80, borderRadius: 80, background: COLORS.white, opacity: frame >= 20 ? (1 - prog(frame, 24, 12)) * prog(frame, 20, 4) : 0, transform: `scale(${1 + prog(frame, 24, 12) * 5})` }} />

      {/* logo */}
      {frame >= 26 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: logoY - 90, display: "flex", justifyContent: "center", transform: `scale(${logoScale})`, transformOrigin: "50% 50%" }}>
          <Logo t={frame - 26} size={150} />
        </div>
      )}

      {/* headline */}
      <div style={{ position: "absolute", left: 70, top: 520 }}>
        <Kinetic lines={SPOT01.copy.brand.headline} from={T.head} size={102} width={940} stagger={3} />
      </div>

      {/* click sulla parola CLICK */}
      {frame >= T.cursor - 44 && (
        <>
          <div style={{ position: "absolute", left: curX - 55, top: curY - 55, width: 110, height: 110, borderRadius: 110, border: `5px solid ${COLORS.lime}`, opacity: click > 0 ? 1 - click : 0, transform: `scale(${0.3 + click * 1.5})` }} />
          <Cursor size={64} style={{ position: "absolute", left: curX, top: curY, transform: `scale(${1 - 0.15 * press})`, transformOrigin: "0 0", opacity: prog(frame, T.cursor - 44, 8) }} />
        </>
      )}

      {/* sottotitolo */}
      <div style={{ position: "absolute", left: 70, width: 940, top: 1030, display: "flex", justifyContent: "center", opacity: sub, transform: `translateY(${(1 - sub) * 40}px)` }}>
        <div style={{ position: "relative", fontFamily: FONTS.display, fontWeight: 800, fontStretch: "88%", fontSize: 62, letterSpacing: "0.01em", color: COLORS.white }}>
          {SPOT01.copy.brand.sub}
        </div>
      </div>

      {/* CTA */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1210, display: "flex", justifyContent: "center", transform: `scale(${ctaP * (1 + 0.025 * pulse)})`, opacity: ctaP }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 24, padding: "34px 62px", borderRadius: 120, background: COLORS.lime, color: COLORS.ink, fontFamily: FONTS.display, fontWeight: 900, fontStretch: "90%", fontSize: 66, letterSpacing: "0.02em", boxShadow: `0 0 0 ${10 + pulse * 14}px rgba(183,243,107,${0.22 - pulse * 0.14}), 0 30px 60px rgba(7,18,60,.4)` }}>
          <IconSend size={64} color={COLORS.ink} stroke={2.4} />
          {SPOT01.copy.brand.cta}
        </div>
      </div>
    </AbsoluteFill>
  );
};
