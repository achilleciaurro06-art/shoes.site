import React from "react";
import { Composition } from "remotion";
import { CANVAS } from "./brand/theme";
import { SPOT01, sceneFrames } from "./config/spot01";
import { Spot01 } from "./compositions/Spot01";

/**
 * Registro delle composizioni. Per un nuovo video: crea src/config/spotNN.ts,
 * src/compositions/SpotNN.tsx e aggiungi qui una <Composition>.
 */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id={SPOT01.id}
      component={Spot01}
      width={CANVAS.width}
      height={CANVAS.height}
      fps={SPOT01.fps}
      durationInFrames={sceneFrames().total}
      calculateMetadata={() => ({ durationInFrames: sceneFrames().total })}
    />
  </>
);
