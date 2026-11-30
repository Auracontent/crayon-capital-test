// Stick Story fx v2: realistic product icons with subtle life, exact bbox highlight rings, 3D helpers (billboards, boxes).
import React from "react";
import { Easing, interpolate } from "remotion";
import { clamp, prog, S, useSec } from "./core";

/** realistic RAM module (centred at 0,0). Subtle: slow float, soft RGB drift, periodic shine sweep. */
export const RamStick2: React.FC<{ w?: number; id: string; float?: boolean; rgb?: boolean; tone?: "cool" | "warm" }> = ({ w = 320, id, float = true, rgb = true, tone = "cool" }) => {
  const { s } = useSec(); const h = w * 0.3; const sweep = ((s * 0.4) % 1) * 2.2 - 0.6; const fy = float ? Math.sin(s * 1.6) * w * 0.012 : 0;
  const c1 = tone === "cool" ? "#47d7ff" : "#ffb020", c2 = tone === "cool" ? "#ff4fa3" : "#ff5a3a";
  return <g transform={`translate(0,${fy})`}>
    <defs>
      <linearGradient id={`hs${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3a3d48" /><stop offset="50%" stopColor="#1a1c23" /><stop offset="100%" stopColor="#0c0d11" /></linearGradient>
      <linearGradient id={`rgb${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset={`${(0 + s * 8) % 100}%`} stopColor={c1} /><stop offset={`${(50 + s * 8) % 100}%`} stopColor={c2} /><stop offset="100%" stopColor={c1} /></linearGradient>
      <linearGradient id={`sh${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset={`${Math.max(0, sweep - 0.08) * 100}%`} stopColor="#fff" stopOpacity="0" /><stop offset={`${sweep * 100}%`} stopColor="#fff" stopOpacity="0.32" /><stop offset={`${Math.min(1, sweep + 0.08) * 100}%`} stopColor="#fff" stopOpacity="0" /></linearGradient>
      <clipPath id={`cp${id}`}><rect x={-w / 2} y={-h / 2} width={w} height={h * 0.82} rx={6} /></clipPath>
    </defs>
    <ellipse cx={0} cy={h * 0.62} rx={w * 0.46} ry={h * 0.1} fill="rgba(0,0,0,0.35)" style={{ filter: "blur(6px)" }} />
    {/* PCB + gold pins */}
    <rect x={-w / 2 + 4} y={h * 0.2} width={w - 8} height={h * 0.26} fill="#155c2c" stroke={S.ink} strokeWidth={3} />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-w / 2 + 10 + i * (w - 20) / 30} y={h * 0.36} width={(w - 20) / 30 - 2.5} height={h * 0.1} fill="#e9b949" />)}
    <rect x={-w * 0.08} y={h * 0.34} width={w * 0.025} height={h * 0.14} fill="#0b0b0b" />
    {/* heat spreader with angular design */}
    <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.82} rx={6} fill={`url(#hs${id})`} stroke={S.ink} strokeWidth={4} />
    <path d={`M${-w / 2 + 10},${-h * 0.05} L${-w * 0.18},${-h * 0.05} L${-w * 0.1},${h * 0.18} L${w * 0.42},${h * 0.18}`} stroke="#4b4f5c" strokeWidth={3} fill="none" />
    <path d={`M${-w * 0.46},${h * 0.12} L${-w * 0.3},${h * 0.12} L${-w * 0.22},${-h * 0.2}`} stroke="#4b4f5c" strokeWidth={2} fill="none" />
    <text x={-w * 0.38} y={-h * 0.08} fontFamily={S.bold} fontWeight={900} fontSize={h * 0.17} fill="#d9dbe2" letterSpacing={1}>VORTEX</text>
    <text x={w * 0.1} y={h * 0.1} fontFamily={S.bold} fontWeight={800} fontSize={h * 0.11} fill="#8c90a0">DDR5 · 6000</text>
    {/* RGB diffuser */}
    {rgb && <><rect x={-w / 2 + 4} y={-h / 2 - h * 0.14} width={w - 8} height={h * 0.16} rx={4} fill={`url(#rgb${id})`} stroke={S.ink} strokeWidth={3} />
      <rect x={-w / 2 + 4} y={-h / 2 - h * 0.18} width={w - 8} height={h * 0.2} rx={6} fill={`url(#rgb${id})`} opacity={0.35} style={{ filter: "blur(8px)" }} /></>}
    <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.82} rx={6} fill={`url(#sh${id})`} clipPath={`url(#cp${id})`} />
  </g>;
};

/** hand-drawn highlight ring that encloses a bounding box exactly (ellipse through the box corners + padding) */
export const RingBox: React.FC<{ x: number; y: number; w: number; h: number; t: number; d?: number; pad?: number; color?: string; sw?: number; seed?: number }> = ({ x, y, w, h, t, d = 0.42, pad = 14, color = S.accent.red, sw = 7, seed = 1 }) => {
  const { s } = useSec(); const p = prog(s, t, d, Easing.inOut(Easing.quad)); if (p <= 0) return null;
  const cx = x + w / 2, cy = y + h / 2, rx = (w / 2) * Math.SQRT2 + pad, ry = (h / 2) * Math.SQRT2 + pad;
  const N = 72, pts: string[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N; const a = -Math.PI * 0.75 + u * Math.PI * 2.08; const wob = 1 + 0.012 * Math.sin(a * 3 + seed) + 0.01 * Math.sin(a * 5 + seed * 2) + u * 0.035;
    pts.push(`${(cx + Math.cos(a) * rx * wob).toFixed(1)},${(cy + Math.sin(a) * ry * wob).toFixed(1)}`); }
  return <path d={"M" + pts.join("L")} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${color})` }} />;
};

/** element standing upright on a CSS-3D tilted plane (content drawn upward from its origin) */
export const Standee: React.FC<{ x: number; y: number; children: React.ReactNode; scale?: number }> = ({ x, y, children, scale = 1 }) =>
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transformStyle: "preserve-3d" }}>
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `rotateX(-90deg) scale(${scale})`, transformStyle: "preserve-3d" }}>{children}</div>
  </div>;

/** CSS-3D box standing on a plane: footprint w x dpt, height h (grows upward). faces get gradients. */
export const Box3D: React.FC<{ w: number; dpt: number; h: number; front: string; side: string; top: string; glow?: string; children?: React.ReactNode }> = ({ w, dpt, h, front, side, top, glow, children }) => {
  const face = (st: React.CSSProperties, bg: string, extra?: React.ReactNode) => <div style={{ position: "absolute", background: bg, border: "3px solid rgba(0,0,0,0.6)", boxSizing: "border-box", backfaceVisibility: "hidden", ...st }}>{extra}</div>;
  return <div style={{ position: "absolute", left: -w / 2, top: 0, width: w, height: 0, transformStyle: "preserve-3d" }}>
    {/* front (towards camera) */}
    {face({ left: 0, top: -h, width: w, height: h, transform: `translateZ(${dpt / 2}px)`, boxShadow: glow ? `0 0 60px ${glow}` : undefined }, front, children)}
    {face({ left: w / 2 - dpt / 2, top: -h, width: dpt, height: h, transform: `rotateY(90deg) translateZ(${w / 2}px)` }, side)}
    {face({ left: w / 2 - dpt / 2, top: -h, width: dpt, height: h, transform: `rotateY(-90deg) translateZ(${w / 2}px)` }, side)}
    {face({ left: 0, top: -h - dpt / 2, width: w, height: dpt, transform: `rotateX(90deg)` }, top)}
  </div>;
};
export const sparkleN = (s: number, t: number) => interpolate(s, [t, t + 0.15, t + 0.6], [0, 1, 0], clamp);
