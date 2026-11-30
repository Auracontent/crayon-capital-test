// Stick Story - core: tokens, timing, camera with parallax context, transitions.
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const S = {
  ink: "#17110d",
  skin: ["#ffd9ad", "#f1b583", "#b8744a"], // highlight, mid, rim shade
  hand: "Kalam, 'Comic Sans MS', cursive",
  bold: "Montserrat, Arial Black, sans-serif",
  accent: { green: "#76ff3a", cyan: "#47d7ff", red: "#ff3b30", gold: "#ffc23d", violet: "#9b6bff" },
  tag: "rgba(12,12,16,0.82)",
};
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const eio = Easing.bezier(0.65, 0, 0.35, 1);
export const eout = Easing.bezier(0.22, 1, 0.36, 1);
export const useSec = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, s: f / fps, fr: (t: number) => Math.round(t * fps) }; };
export const prog = (s: number, t: number, d: number, e = eout) => interpolate(s, [t, t + d], [0, 1], { ...clamp, easing: e });

// ---------- keyframes ----------
export type K = { t: number; x: number; y: number; z?: number; r?: number };
export const kf = (keys: K[], s: number, p: "x" | "y" | "z" | "r", def = 0) =>
  keys.length === 1 ? (keys[0][p] ?? def) : interpolate(s, keys.map((k) => k.t), keys.map((k) => k[p] ?? def), { ...clamp, easing: eio });

// ---------- camera with parallax ----------
type CamState = { x: number; y: number; z: number };
const CamCtx = createContext<CamState>({ x: 960, y: 540, z: 1 });
/** camera over a world; children may use <Depth d> for parallax (d>1 = farther, moves less; d<1 = foreground, moves more) */
export const Cam: React.FC<{ keys: K[]; children: React.ReactNode; blurMax?: number; shake?: { t: number; amp: number; dur?: number }[] }> = ({ keys, children, blurMax = 6, shake = [] }) => {
  const { s, fps, f } = useSec(); const d = 1 / fps;
  let x = kf(keys, s, "x"), y = kf(keys, s, "y"); const z = kf(keys, s, "z", 1), r = kf(keys, s, "r");
  const v = Math.hypot((x - kf(keys, s - d, "x")) * z, (y - kf(keys, s - d, "y")) * z, Math.abs(z - kf(keys, s - d, "z", 1)) * 1500);
  for (const k of shake) { const a = interpolate(s, [k.t, k.t + (k.dur ?? 0.4)], [1, 0], clamp); if (s >= k.t && a > 0) { x += Math.sin(f * 2.3) * k.amp * a * a / z; y += Math.cos(f * 3.1) * k.amp * 0.7 * a * a / z; } }
  const blur = Math.min(blurMax, v / 28);
  return <AbsoluteFill style={{ overflow: "hidden" }}>
    <CamCtx.Provider value={{ x, y, z }}>
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(960px,540px) rotate(${r}deg) scale(${z}) translate(${-x}px,${-y}px)`, filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined }}>{children}</div>
    </CamCtx.Provider>
  </AbsoluteFill>;
};
/** parallax layer: anchor = world point where the layer is "correct" */
export const Depth: React.FC<{ d: number; ax?: number; ay?: number; blur?: number; children: React.ReactNode }> = ({ d, ax = 960, ay = 540, blur = 0, children }) => {
  const c = useContext(CamCtx); const k = 1 - 1 / d;
  return <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${(c.x - ax) * k}px,${(c.y - ay) * k}px)`, filter: blur ? `blur(${blur}px)` : undefined }}>{children}</div>;
};

// ---------- scenes & transitions ----------
export type Tr = "whip" | "zoom" | "cut";
/** scene shell. whip = horizontal smear pan; zoom = dive in + flash */
export const Shot: React.FC<{ a: number; b: number; inTr?: Tr; outTr?: Tr; dir?: 1 | -1; children: React.ReactNode; id: string }> = ({ a, b, inTr = "cut", outTr = "cut", dir = 1, children, id }) => {
  const { s } = useSec(); const W = 0.28;
  if (s < a - W || s >= b + W) return null;
  let tx = 0, hb = 0, sc = 1, op = 1;
  if (s < a + W) { const p = interpolate(s, [a - W, a + W], [0, 1], { ...clamp, easing: eio }); if (inTr === "whip") { tx = (1 - p) * 2100 * dir; hb = Math.sin(p * Math.PI) * 90; } else if (inTr === "zoom") { sc = interpolate(p, [0, 1], [0.6, 1]); op = p; } else op = s >= a ? 1 : 0; }
  if (s > b - W) { const p = interpolate(s, [b - W, b + W], [0, 1], { ...clamp, easing: eio }); if (outTr === "whip") { tx = -p * 2100 * dir; hb = Math.sin(p * Math.PI) * 90; } else if (outTr === "zoom") { sc = interpolate(p, [0, 1], [1, 5]); op = 1 - p; } else op = s < b ? 1 : 0; }
  return <AbsoluteFill style={{ transform: `translateX(${tx}px) scale(${sc})`, opacity: op, filter: hb > 1 ? `url(#hb_${id})` : undefined }}>
    <svg width={0} height={0} style={{ position: "absolute" }}><filter id={`hb_${id}`} x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation={`${hb.toFixed(1)} 0`} /></filter></svg>
    {children}
  </AbsoluteFill>;
};
/** soft white flash (zoom-through, impacts) */
export const Flash: React.FC<{ t: number; d?: number; color?: string; max?: number }> = ({ t, d = 0.35, color = "255,255,255", max = 0.85 }) => {
  const { s } = useSec(); const o = interpolate(s, [t - 0.06, t, t + d], [0, max, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: `rgba(${color},${o})`, pointerEvents: "none" }} /> : null;
};
/** freeze-frame look: slight desat + vignette + white pop at start */
export const FreezeLook: React.FC<{ t: number; t2: number }> = ({ t, t2 }) => {
  const { s } = useSec(); if (s < t || s > t2) return null; const pop = interpolate(s, [t, t + 0.12], [0.5, 0], clamp); const v = interpolate(s, [t, t + 0.1, t2 - 0.1, t2], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,${0.55 * v}) 100%)` }} />
    <AbsoluteFill style={{ background: `rgba(255,255,255,${pop})` }} />
    <AbsoluteFill style={{ border: `${8 * v}px solid rgba(255,255,255,${0.25 * v})` }} />
  </AbsoluteFill>;
};
/** subtle cinematic finish: vignette + fine grain-less bloom tint */
export const Finish: React.FC = () => <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />;
