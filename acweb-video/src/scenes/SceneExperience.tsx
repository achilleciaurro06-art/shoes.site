import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../brand/theme";
import { SPOT01 } from "../config/spot01";
import { STAGE } from "../config/stage";
import { Kinetic } from "../components/Kinetic";
import { AddressPill } from "../components/BrowserWindow";
import { SiteWindow, scrollForProgress } from "../components/SiteWindow";
import { IconBolt, IconLock, IconSearch, IconUser } from "../components/Icons";
import { useSite } from "../site/SiteProvider";
import { siteMetrics } from "../site/SiteViewport";
import { ease, lerp, prog, wave } from "../lib/anim";

/** Scroll massimo (px-sito) del monitor protagonista: serve anche alla scena 4. */
export const useExperienceMetrics = () => {
  const site = useSite();
  const { winB } = STAGE;
  const cw = winB.w - 16;
  const ch = winB.h - 16 - 78;
  const m = siteMetrics({ cw, ch, siteWidth: site.width, siteHeight: site.height, scrollY: 0, zoom: SPOT01.site.zoom });
  return { maxScroll: m.maxScroll, s: m.s, ch };
};

export const experienceScroll = (t: number, maxScroll: number) =>
  scrollForProgress(t, SPOT01.site.scrollStops, maxScroll, SPOT01.site.scrollWindow);

const Chip: React.FC<{ x: number; y: number; label: string; icon: React.ReactNode; from: number; phase: number; dark?: boolean }> = ({ x, y, label, icon, from, phase, dark }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, from, 22, ease.back);
  const out = prog(frame, Math.round(SPOT01.scenes.experience * SPOT01.fps) - 18, 14, ease.in);
  const bob = Math.sin((frame + phase) / 18) * 8;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y + bob, display: "flex", alignItems: "center", gap: 12, padding: "14px 26px 14px 18px", borderRadius: 60,
        background: dark ? COLORS.ink : COLORS.lime, color: dark ? "#fff" : COLORS.ink, fontFamily: FONTS.display, fontWeight: 900, fontStretch: "90%", fontSize: 32, letterSpacing: "0.02em",
        boxShadow: "0 24px 46px rgba(7,18,60,.4)", transform: `scale(${p * (1 - out)})`, opacity: p * (1 - out),
      }}
    >
      {icon}{label}
    </div>
  );
};

/** SCENA 3 — L'ESPERIENZA: il monitor protagonista con il sito reale che scorre. */
export const SceneExperience: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = Math.round(SPOT01.scenes.experience * SPOT01.fps);
  const { winA, winB } = STAGE;
  const { maxScroll } = useExperienceMetrics();

  const g = prog(frame, 0, 28, ease.inOut);
  const x = lerp(winA.x, winB.x, g);
  const y = lerp(winA.y, winB.y, g);
  const w = lerp(winA.w, winB.w, g);
  const h = lerp(winA.h, winB.h, g);
  const scrollY = experienceScroll(frame / dur, maxScroll);
  const sheen = prog(frame, 6, 50, ease.inOut);
  const pop = 1 + 0.012 * wave(frame, 90);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, top: STAGE.titleTop }}>
        <Kinetic lines={SPOT01.copy.experience} from={8} exitAt={dur - 26} size={128} width={940} />
      </div>
      <div style={{ transform: `scale(${pop})`, transformOrigin: "50% 60%" }}>
        <SiteWindow
          frame={frame} scrollY={scrollY} x={x} y={y} w={w} h={h} radius={28} chromeH={78} sheen={sheen < 1 ? sheen : undefined}
          chrome={<AddressPill height={54} left={<IconLock size={22} />}>{SPOT01.site.displayUrl}</AddressPill>}
        />
      </div>
      <Chip x={760} y={1010} label="VELOCE" icon={<IconBolt size={34} />} from={70} phase={0} />
      <Chip x={34} y={1180} label="MOBILE" icon={<IconUser size={34} color={COLORS.white} />} from={104} phase={30} dark />
      <Chip x={700} y={1420} label="SEO" icon={<IconSearch size={32} color={COLORS.ink} />} from={138} phase={60} />
    </AbsoluteFill>
  );
};
