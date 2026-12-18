import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { Audio } from "@remotion/media";
import { staticFile } from "remotion";
import { SPOT01, sceneFrames } from "../config/spot01";
import { useBrandFonts } from "../brand/fonts";
import { Backdrop } from "../components/Backdrop";
import { BrandTag } from "../components/BrandTag";
import { SiteProvider } from "../site/SiteProvider";
import { SceneProblem } from "../scenes/SceneProblem";
import { SceneDiscovery } from "../scenes/SceneDiscovery";
import { SceneExperience } from "../scenes/SceneExperience";
import { SceneConversion } from "../scenes/SceneConversion";
import { SceneResult } from "../scenes/SceneResult";
import { SceneBrand } from "../scenes/SceneBrand";

/** SPOT 01 — montaggio delle sei scene. Ogni scena è un componente indipendente. */
export const Spot01: React.FC = () => {
  useBrandFonts();
  const { fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const { scenes } = sceneFrames();
  const a = SPOT01.audio;
  const fade = interpolate(frame, [durationInFrames - a.fadeOutSeconds * fps, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const brandStart = scenes.brand.from;

  return (
    <SiteProvider>
      <AbsoluteFill style={{ background: "#1558E8" }}>
        <Backdrop />
        <Sequence name="Scena 1 · Il problema" from={scenes.problem.from} durationInFrames={scenes.problem.dur} layout="none"><SceneProblem /></Sequence>
        <Sequence name="Scena 2 · La scoperta" from={scenes.discovery.from} durationInFrames={scenes.discovery.dur} layout="none"><SceneDiscovery /></Sequence>
        <Sequence name="Scena 3 · L'esperienza" from={scenes.experience.from} durationInFrames={scenes.experience.dur} layout="none"><SceneExperience /></Sequence>
        <Sequence name="Scena 4 · La conversione" from={scenes.conversion.from} durationInFrames={scenes.conversion.dur} layout="none"><SceneConversion /></Sequence>
        <Sequence name="Scena 5 · Il risultato" from={scenes.result.from} durationInFrames={scenes.result.dur} layout="none"><SceneResult /></Sequence>
        <Sequence name="Scena 6 · Brand finale" from={brandStart} durationInFrames={scenes.brand.dur} layout="none"><SceneBrand /></Sequence>
        <BrandTag hideFrom={brandStart - 6} />
        {a.enabled && <Audio src={staticFile(a.src)} volume={a.volume * fade} />}
      </AbsoluteFill>
    </SiteProvider>
  );
};
