// Stick Story - motion graphics: tags, hand-drawn highlights, glow, beams, particles, tech icons, counters.
import React from "react";
import { Easing, interpolate, random, spring } from "remotion";
import { clamp, prog, S, useSec } from "./core";

/** typed lower-third / location tag: dark box + coloured bar + handwritten caps */
export const Tag: React.FC<{ x: number; y: number; text: string; sub?: string; t: number; cps?: number; color?: string; size?: number; subT?: number }> = ({ x, y, text, sub, t, cps = 16, color = S.accent.green, size = 34, subT }) => {
  const { s } = useSec(); if (s < t) return null;
  const n = Math.min(text.length, Math.floor((s - t) * cps) + 1); const box = prog(s, t, 0.25);
  const st = subT ?? t + text.length / cps + 0.15; const m = sub ? Math.max(0, Math.min(sub.length, Math.floor((s - st) * cps) + 1)) : 0;
  return <div style={{ position: "absolute", left: x, top: y, transform: `scaleX(${0.6 + 0.4 * box})`, transformOrigin: "0 50%", opacity: box, background: S.tag, borderLeft: `${size * 0.18}px solid ${color}`, padding: `${size * 0.12}px ${size * 0.5}px ${size * 0.12}px ${size * 0.4}px`, minWidth: size * 6, boxShadow: "0 6px 20px rgba(0,0,0,0.45)", borderRadius: 4 }}>
    <div style={{ fontFamily: S.hand, fontWeight: 700, fontSize: size, color: "#fff", letterSpacing: "0.03em", whiteSpace: "pre", lineHeight: 1.15 }}>{text.slice(0, n)}</div>
    {sub && s >= st ? <div style={{ fontFamily: S.hand, fontWeight: 700, fontSize: size * 0.6, color, whiteSpace: "pre", lineHeight: 1 }}>{sub.slice(0, m)}</div> : null}
  </div>;
};
/** handwritten caption typed word-by-word (black-card style or floating) */
export const HandText: React.FC<{ x: number; y: number; text: string; t: number; wps?: number; size?: number; color?: string; align?: "left" | "center"; w?: number; glow?: string }> = ({ x, y, text, t, wps = 3.5, size = 64, color = "#fff", align = "left", w = 1600, glow }) => {
  const { s } = useSec(); if (s < t) return null; const words = text.split(" "); const n = Math.min(words.length, Math.floor((s - t) * wps) + 1);
  return <div style={{ position: "absolute", left: align === "center" ? x - w / 2 : x, top: y, width: w, textAlign: align, fontFamily: S.hand, fontWeight: 700, fontSize: size, color, textShadow: glow ? `0 0 18px ${glow}, 0 4px 10px rgba(0,0,0,0.6)` : "0 4px 10px rgba(0,0,0,0.6)" }}>
    {words.map((wd, i) => <span key={i} style={{ opacity: i < n ? 1 : 0, display: "inline-block", transform: `translateY(${i === n - 1 ? interpolate(s, [t + i / wps, t + i / wps + 0.12], [8, 0], clamp) : 0}px)`, marginRight: size * 0.28 }}>{wd}</span>)}
  </div>;
};
/** hand-drawn highlight circle (SVG units) */
export const Ring: React.FC<{ cx: number; cy: number; rx: number; ry: number; t: number; d?: number; color?: string; w?: number }> = ({ cx, cy, rx, ry, t, d = 0.4, color = S.accent.red, w = 8 }) => {
  const { s } = useSec(); const p = prog(s, t, d, Easing.inOut(Easing.quad)); if (p <= 0) return null;
  const pts: string[] = []; for (let i = 0; i <= 64; i++) { const a = -2.1 + (i / 64) * Math.PI * 2.15; const wob = 1 + 0.03 * Math.sin(a * 3) + (i / 64) * 0.06; pts.push(`${(cx + Math.cos(a) * rx * wob).toFixed(1)},${(cy + Math.sin(a) * ry * wob).toFixed(1)}`); }
  return <path d={"M" + pts.join("L")} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />;
};
/** curved hand-drawn arrow with head (SVG units) */
export const HandArrow: React.FC<{ a: [number, number]; c: [number, number]; b: [number, number]; t: number; d?: number; color?: string; w?: number }> = ({ a, c, b, t, d = 0.35, color = "#fff", w = 7 }) => {
  const { s } = useSec(); const p = prog(s, t, d); if (p <= 0) return null; const ang = Math.atan2(b[1] - c[1], b[0] - c[0]) * 180 / Math.PI;
  return <g><path d={`M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
    {p > 0.95 && <path d={`M-22,-14 L0,0 L-22,14`} transform={`translate(${b[0]},${b[1]}) rotate(${ang})`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />}</g>;
};
/** springy pop-in wrapper (SVG units) */
export const Pop: React.FC<{ x: number; y: number; t: number; s0?: number; children: React.ReactNode; rot?: number }> = ({ x, y, t, s0 = 0, children, rot = 0 }) => {
  const { f, fr, fps } = useSec(); if (f < fr(t)) return null; const p = spring({ frame: f - fr(t), fps, config: { damping: 10, stiffness: 200, mass: 0.6 } });
  return <g transform={`translate(${x},${y}) rotate(${rot * (1 - p)}) scale(${s0 + (1 - s0) * p})`}>{children}</g>;
};
/** 4-point sparkle burst */
export const Sparkle: React.FC<{ x: number; y: number; t: number; size?: number; color?: string }> = ({ x, y, t, size = 40, color = "#fff" }) => {
  const { s } = useSec(); const p = interpolate(s, [t, t + 0.15, t + 0.6], [0, 1, 0], clamp); if (p <= 0) return null; const r = size * p;
  return <g transform={`translate(${x},${y}) rotate(${(s - t) * 90})`} style={{ filter: `drop-shadow(0 0 10px ${color})` }}><path d={`M0,${-r} Q${r * 0.15},${-r * 0.15} ${r},0 Q${r * 0.15},${r * 0.15} 0,${r} Q${-r * 0.15},${r * 0.15} ${-r},0 Q${-r * 0.15},${-r * 0.15} 0,${-r}Z`} fill={color} /></g>;
};
/** expanding shockwave ring */
export const Shock: React.FC<{ x: number; y: number; t: number; r?: number; color?: string }> = ({ x, y, t, r = 400, color = S.accent.green }) => {
  const { s } = useSec(); const p = prog(s, t, 0.6, Easing.out(Easing.cubic)); if (p <= 0 || p >= 1) return null;
  return <circle cx={x} cy={y} r={r * p} fill="none" stroke={color} strokeWidth={30 * (1 - p)} opacity={1 - p} style={{ filter: `drop-shadow(0 0 20px ${color})` }} />;
};
/** floating particles (dust/embers/data) in a box */
export const Particles: React.FC<{ w: number; h: number; n?: number; color?: string; seed?: string; rise?: number; size?: number }> = ({ w, h, n = 40, color = "rgba(255,220,160,0.6)", seed = "p", rise = 20, size = 3 }) => {
  const { s } = useSec();
  return <g>{Array.from({ length: n }, (_, i) => { const x = random(`${seed}x${i}`) * w, y0 = random(`${seed}y${i}`) * h, sp = 0.3 + random(`${seed}s${i}`); const y = ((y0 - s * rise * sp) % h + h) % h; const tw = 0.5 + 0.5 * Math.sin(s * 3 * sp + i);
    return <circle key={i} cx={x + Math.sin(s * sp + i) * 8} cy={y} r={size * (0.5 + random(`${seed}r${i}`))} fill={color} opacity={tw} />; })}</g>;
};
/** light pillar rising from a map point (SVG units) */
export const Beam: React.FC<{ x: number; y: number; t: number; h?: number; color?: string; w?: number }> = ({ x, y, t, h = 520, color = S.accent.cyan, w = 46 }) => {
  const { s } = useSec(); const p = prog(s, t, 0.55, Easing.out(Easing.back(1.2))); if (p <= 0) return null; const id = `bm${Math.round(x)}${Math.round(y)}`;
  return <g>
    <defs><linearGradient id={id} x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor={color} stopOpacity="0.95" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
    <ellipse cx={x} cy={y} rx={w * 1.6 * p} ry={w * 0.45 * p} fill={color} opacity={0.55} style={{ filter: "blur(8px)" }} />
    <rect x={x - w / 2} y={y - h * p} width={w} height={h * p} fill={`url(#${id})`} style={{ filter: `drop-shadow(0 0 18px ${color})` }} />
    <rect x={x - w / 6} y={y - h * p} width={w / 3} height={h * p} fill="#fff" opacity={0.35} />
    {Array.from({ length: 10 }, (_, i) => { const ph = ((s * 0.8 + i / 10) % 1); return <circle key={i} cx={x + Math.sin(i * 7) * w * 0.4} cy={y - ph * h * p} r={3} fill="#fff" opacity={(1 - ph) * p} />; })}
  </g>;
};
/** animated counter text (HTML) */
export const Counter: React.FC<{ from: number; to: number; t: number; t2: number; prefix?: string; suffix?: string; style?: React.CSSProperties }> = ({ from, to, t, t2, prefix = "", suffix = "", style }) => {
  const { s } = useSec(); const v = Math.round(interpolate(s, [t, t2], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return <span style={style}>{prefix}{v}{suffix}</span>;
};

// ---------- tech icons (SVG, centred at 0,0) ----------
export const RamStick: React.FC<{ w?: number; glow?: string }> = ({ w = 300, glow }) => { const h = w * 0.26;
  return <g style={glow ? { filter: `drop-shadow(0 0 16px ${glow})` } : undefined}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill="#1f7a3a" stroke={S.ink} strokeWidth={5} />
    <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h * 0.14} fill="#2fa34f" opacity={0.7} />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-w / 2 + 16 + i * (w - 32) / 8} y={-h * 0.28} width={(w - 32) / 8 - 8} height={h * 0.48} rx={3} fill="#151515" stroke="#000" strokeWidth={2} />)}
    {Array.from({ length: 24 }, (_, i) => <rect key={i} x={-w / 2 + 10 + i * (w - 20) / 24} y={h / 2 - 10} width={(w - 20) / 24 - 3} height={10} fill="#f2c14e" />)}
    <rect x={-w * 0.06} y={h / 2 - 14} width={10} height={14} fill="#0b0b0b" />
  </g>; };
export const HbmStack: React.FC<{ w?: number; layers?: number; t?: number }> = ({ w = 220, layers = 8, t = -9 }) => { const { s } = useSec(); const lh = w * 0.09;
  return <g style={{ filter: `drop-shadow(0 0 22px ${S.accent.gold})` }}>{Array.from({ length: layers }, (_, i) => { const p = prog(s, t + i * 0.05, 0.25); const y = -i * lh * 1.05 - (1 - p) * 60; return <g key={i} opacity={t < 0 ? 1 : p} transform={`translate(0,${y})`}>
    <path d={`M${-w / 2},0 L0,${-w * 0.25} L${w / 2},0 L0,${w * 0.25}Z`} fill={i % 2 ? "#ffcf5a" : "#f0b23a"} stroke={S.ink} strokeWidth={4} />
    <path d={`M${-w / 2},0 L0,${w * 0.25} L0,${w * 0.25 + lh} L${-w / 2},${lh}Z`} fill="#b97d16" stroke={S.ink} strokeWidth={4} />
    <path d={`M${w / 2},0 L0,${w * 0.25} L0,${w * 0.25 + lh} L${w / 2},${lh}Z`} fill="#8e5d0d" stroke={S.ink} strokeWidth={4} /></g>; })}</g>; };
export const GpuChip: React.FC<{ w?: number; label?: string; glow?: number }> = ({ w = 320, label = "AI", glow = 1 }) => { const pin = Array.from({ length: 10 }, (_, i) => -w * 0.4 + i * w * 0.089);
  return <g>
    <rect x={-w / 2} y={-w / 2} width={w} height={w} rx={w * 0.08} fill="#1a1f1a" stroke={S.ink} strokeWidth={7} style={{ filter: `drop-shadow(0 0 ${30 * glow}px ${S.accent.green})` }} />
    {pin.map((p, i) => <g key={i} fill="#f2c14e"><rect x={p} y={-w / 2 - 16} width={w * 0.05} height={14} /><rect x={p} y={w / 2 + 2} width={w * 0.05} height={14} /><rect x={-w / 2 - 16} y={p} width={14} height={w * 0.05} /><rect x={w / 2 + 2} y={p} width={14} height={w * 0.05} /></g>)}
    <rect x={-w * 0.32} y={-w * 0.32} width={w * 0.64} height={w * 0.64} rx={w * 0.04} fill={S.accent.green} opacity={0.35 + 0.5 * glow} />
    {Array.from({ length: 36 }, (_, i) => <rect key={i} x={-w * 0.29 + (i % 6) * w * 0.098} y={-w * 0.29 + Math.floor(i / 6) * w * 0.098} width={w * 0.08} height={w * 0.08} fill="#d8ffb8" opacity={0.25 + 0.35 * glow} />)}
    <text x={0} y={w * 0.12} textAnchor="middle" fontFamily={S.bold} fontWeight={900} fontSize={w * 0.32} fill="#0d1a0d">{label}</text>
  </g>; };
/** small chip flying along a quadratic arc with a glowing trail */
export const ChipFly: React.FC<{ a: number[]; c: number[]; b: number[]; t: number; d?: number; color?: string; size?: number }> = ({ a, c, b, t, d = 0.8, color = S.accent.gold, size = 34 }) => {
  const { s } = useSec(); if (s < t || s > t + d) return null; const q = (u: number) => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
  const u = interpolate(s, [t, t + d], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }); const p = q(u);
  return <g>{Array.from({ length: 8 }, (_, i) => { const tp = q(Math.max(0, u - i * 0.025)); return <circle key={i} cx={tp[0]} cy={tp[1]} r={size * 0.4 * (1 - i / 8)} fill={color} opacity={0.5 * (1 - i / 8)} />; })}
    <rect x={p[0] - size / 2} y={p[1] - size / 2} width={size} height={size} rx={5} fill={color} stroke={S.ink} strokeWidth={4} style={{ filter: `drop-shadow(0 0 10px ${color})` }} /></g>;
};
