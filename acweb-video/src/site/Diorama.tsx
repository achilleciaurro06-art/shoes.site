import React from "react";

/**
 * DIORAMA — un'azienda vista dall'alto, come da un drone, resa con CSS 3D.
 * Ruota su se stessa: `angle` (gradi) è guidato dallo scroll del sito.
 * Le ombre sulle pareti sono ricalcolate dall'angolo, così la luce resta coerente.
 */
const INK = "#10182D";
const BLUE = "#1558E8";
const DEEP = "#103A9B";
const LIME = "#B7F36B";

const winSvg = (w: number, h: number, color: string, cw = 24, ch = 28, ww = 12, wh = 14) => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><defs><pattern id='p' width='${cw}' height='${ch}' patternUnits='userSpaceOnUse'><rect x='${(cw - ww) / 2}' y='${(ch - wh) / 2}' width='${ww}' height='${wh}' rx='2' fill='${color}'/></pattern></defs><rect width='100%' height='100%' fill='url(#p)'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
};

// luce da sinistra/fronte: angolo (gradi) verso cui "guarda" la luce nel piano del suolo
const LIGHT = 160;
const shade = (normalDeg: number, theta: number) => {
  const b = 0.5 + 0.5 * Math.cos(((normalDeg + theta - LIGHT) * Math.PI) / 180);
  return (1 - b) * 0.5;
};

type BoxP = {
  x: number; y: number; z?: number; w: number; d: number; h: number;
  wall: string; roof: string; theta: number; win?: string | null; shadow?: boolean; children?: React.ReactNode;
};

const Box: React.FC<BoxP> = ({ x, y, z = 0, w, d, h, wall, roof, theta, win = "rgba(255,255,255,.30)", shadow = true, children }) => {
  const face = (m: string, fw: number, normal: number, key: string) => (
    <div
      key={key}
      style={{
        position: "absolute", left: 0, top: 0, width: fw, height: h, transformOrigin: "0 0", transform: `matrix3d(${m})`, backfaceVisibility: "hidden",
        background: wall, backgroundImage: win ? winSvg(fw, h, win) : undefined, backgroundSize: "auto",
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: `rgba(8,18,52,${shade(normal, theta).toFixed(3)})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 3, background: "rgba(255,255,255,.35)" }} />
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformStyle: "preserve-3d", transform: `translate3d(${x}px, ${y}px, ${z}px)` }}>
      {shadow && z === 0 && (
        <div style={{ position: "absolute", left: h * 0.28, top: h * 0.28, width: w, height: d, background: "rgba(8,18,52,.26)", filter: "blur(6px)", transform: "translateZ(0.6px)", borderRadius: 6 }} />
      )}
      {face(`1,0,0,0, 0,0,-1,0, 0,1,0,0, 0,${d},${h},1`, w, 90, "s")}
      {face(`0,-1,0,0, 0,0,-1,0, 1,0,0,0, ${w},${d},${h},1`, d, 0, "e")}
      {face(`-1,0,0,0, 0,0,-1,0, 0,-1,0,0, ${w},0,${h},1`, w, 270, "n")}
      {face(`0,1,0,0, 0,0,-1,0, -1,0,0,0, 0,0,${h},1`, d, 180, "w")}
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: d, background: roof, transform: `translateZ(${h}px)`, borderRadius: 2, boxShadow: "inset 0 0 0 2px rgba(16,24,45,.12)" }}>{children}</div>
    </div>
  );
};

const Flat: React.FC<{ x: number; y: number; w: number; h: number; bg: string; z?: number; r?: number; children?: React.ReactNode; op?: number }> = ({ x, y, w, h, bg, z = 14.4, r = 0, children, op = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: bg, borderRadius: r, transform: `translateZ(${z}px)`, opacity: op }}>{children}</div>
);

export const Diorama: React.FC<{ angle: number; frame: number; w: number; h: number }> = ({ angle, frame, w, h }) => {
  const theta = angle;
  const GZ = 14; // altezza della piattaforma
  const trucks = [
    { t: ((frame * 2.6) % 560) - 70, lane: 1 },
  ];
  const carV = ((frame * 2.0) % 560) - 70;
  const bob = Math.sin(frame / 26) * 6;
  const tilt = 56 + Math.sin(angle / 70) * 4;
  const pin = (frame % 60) / 60;

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {/* card di sfondo */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 44, background: `radial-gradient(420px 420px at 50% 46%, #3E80F5 0%, ${BLUE} 55%, ${DEEP} 130%)`, boxShadow: "0 40px 80px rgba(16,24,45,.28)", overflow: "hidden" }}>
        <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
          {[150, 210, 270].map((r, i) => <circle key={r} cx={w / 2} cy={h * 0.5} r={r} fill="none" stroke="#fff" strokeOpacity={0.10 - i * 0.025} strokeWidth="2" strokeDasharray="4 12" />)}
        </svg>
      </div>

      {/* scena 3D (fuori dal clip: gli edifici possono "uscire" dalla card) */}
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, perspective: 1500, perspectiveOrigin: "50% 38%" }}>
        <div
          style={{
            position: "absolute", left: w / 2 - 210, top: h * 0.5 - 210, width: 420, height: 420, transformStyle: "preserve-3d",
            transform: `scale(0.98) translateZ(${bob}px) rotateX(${tilt}deg) rotateZ(${theta}deg)`,
          }}
        >
          {/* piattaforma */}
          <Box x={0} y={0} w={420} d={420} h={GZ} wall="#C6D2EE" roof="#F2F5FC" theta={theta} win={null} shadow={false} />
          <div style={{ position: "absolute", left: 0, top: 0, width: 420, height: 420, transformStyle: "preserve-3d", transform: `translateZ(${GZ}px)` }}>
            {/* prati */}
            <Flat x={14} y={14} w={118} h={74} bg={LIME} op={0.45} r={10} z={0.4} />
            <Flat x={344} y={150} w={64} h={74} bg={LIME} op={0.45} r={10} z={0.4} />
            <Flat x={250} y={290} w={60} h={110} bg={LIME} op={0.45} r={10} z={0.4} />
            {/* strade */}
            <Flat x={0} y={236} w={420} h={34} bg="#2A3552" z={0.5} />
            <Flat x={296} y={0} w={34} h={236} bg="#2A3552" z={0.5} />
            <Flat x={296} y={270} w={34} h={150} bg="#2A3552" z={0.5} />
            {Array.from({ length: 12 }).map((_, i) => <Flat key={i} x={10 + i * 36} y={252} w={18} h={3} bg="#fff" z={0.7} op={0.7} />)}
            {Array.from({ length: 6 }).map((_, i) => <Flat key={"v" + i} x={311} y={8 + i * 40} w={3} h={18} bg="#fff" z={0.7} op={0.7} />)}
            {/* edifici */}
            <Box x={150} y={70} w={110} d={110} h={150} wall={INK} roof={LIME} theta={theta} win="rgba(183,243,107,.55)">
              <div style={{ position: "absolute", left: 28, top: 28, width: 54, height: 54, borderRadius: 54, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 30, height: 30, borderRadius: 30, background: LIME }} />
              </div>
            </Box>
            <Box x={50} y={104} w={80} d={80} h={64} wall={BLUE} roof="#fff" theta={theta} win="rgba(255,255,255,.4)" />
            <Box x={346} y={50} w={54} d={64} h={46} wall={DEEP} roof="#E7EDFB" theta={theta} win="rgba(255,255,255,.35)" />
            <Box x={40} y={292} w={190} d={92} h={46} wall="#F4F7FD" roof={INK} theta={theta} win="rgba(16,24,45,.22)">
              {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 14 + i * 58, top: 14, width: 44, height: 64, background: "rgba(255,255,255,.08)", borderRadius: 4 }} />)}
            </Box>
            <Box x={346} y={296} w={54} d={70} h={34} wall={BLUE} roof={LIME} theta={theta} win="rgba(255,255,255,.35)" />
            {/* alberi low-poly */}
            {([[26, 30], [58, 52], [100, 18], [272, 196], [262, 44], [352, 168], [366, 196], [262, 310], [276, 350], [270, 390]] as [number, number][]).map(([tx, ty], i) => (
              <Box key={i} x={tx} y={ty} w={18} d={18} h={22 + (i % 3) * 6} wall="#6FCB5A" roof={LIME} theta={theta} win={null} />
            ))}
            {/* mezzi in movimento */}
            {trucks.map((tr, i) => (
              <React.Fragment key={i}>
                <Box x={tr.t} y={242} w={36} d={20} h={16} wall="#fff" roof="#EAF0FC" theta={theta} win={null} shadow={false} />
                <Box x={tr.t + 36} y={244} w={14} d={16} h={12} wall={LIME} roof={LIME} theta={theta} win={null} shadow={false} />
              </React.Fragment>
            ))}
            <Box x={301} y={carV} w={20} d={30} h={12} wall={BLUE} roof="#fff" theta={theta} win={null} shadow={false} />
            {/* pin sopra la sede, sempre rivolto alla camera */}
            <div style={{ position: "absolute", left: 205, top: 125, width: 0, height: 0, transformStyle: "preserve-3d", transform: `translateZ(${GZ + 150 + 26 + Math.sin(frame / 12) * 5}px) rotateZ(${-theta}deg) rotateX(${-tilt}deg)` }}>
              <div style={{ position: "absolute", left: -54, top: -54, width: 108, height: 108, borderRadius: 108, border: `4px solid ${LIME}`, opacity: 1 - pin, transform: `scale(${0.5 + pin * 1.1})` }} />
              <div style={{ position: "absolute", left: -26, top: -62, width: 52, height: 52, borderRadius: "50% 50% 50% 0", background: LIME, transform: "rotate(-45deg)", boxShadow: "0 10px 20px rgba(8,18,52,.35)" }}>
                <div style={{ position: "absolute", left: 16, top: 16, width: 20, height: 20, borderRadius: 20, background: INK }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* HUD 2D */}
      <div style={{ position: "absolute", left: 24, top: 24, display: "flex", alignItems: "center", gap: 10, padding: "10px 18px", borderRadius: 30, background: "rgba(16,24,45,.82)", color: "#fff", fontFamily: "'Inter Variable', Inter, sans-serif", fontWeight: 800, fontSize: 15, letterSpacing: "0.12em" }}>
        <i style={{ width: 10, height: 10, borderRadius: 10, background: LIME, display: "block", opacity: 0.5 + 0.5 * Math.sin(frame / 6) ** 2 }} />VISTA DALL'ALTO
      </div>
      <div style={{ position: "absolute", right: 24, bottom: 24, width: 78, height: 78, borderRadius: 78, background: "rgba(16,24,45,.82)" }}>
        <svg width="78" height="78" viewBox="-39 -39 78 78">
          <circle r="31" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="2" />
          <g transform={`rotate(${-theta})`}>
            <path d="M0,-27 L7,2 L0,-3 L-7,2 Z" fill={LIME} />
            <path d="M0,27 L7,-2 L0,3 L-7,-2 Z" fill="#fff" opacity=".5" />
            <text y="-14" x="0" fontSize="0" />
          </g>
        </svg>
      </div>
      <div style={{ position: "absolute", left: 28, bottom: 30, fontFamily: "'Inter Variable', Inter, sans-serif", fontWeight: 700, fontSize: 15, letterSpacing: "0.14em", color: "rgba(255,255,255,.8)" }}>
        ROTAZIONE {String(Math.round(((theta % 360) + 360) % 360)).padStart(3, "0")}°
      </div>
    </div>
  );
};
