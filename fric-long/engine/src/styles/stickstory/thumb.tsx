// Stick Story - thumbnail kit (1920x1080 canvas, export 1280x720). Rules: text only TOP or BOTTOM, 2-4 words,
// huge 3D-extruded title that pops OFF the art; big expressive character (55-75% of height) with neon rim glow;
// one glowing hero object close to camera; atmospheric story background (smoke, bokeh, light rays) with depth blur.
import "@fontsource/anton/400.css";
import React from "react";
import { AbsoluteFill, random } from "remotion";

/** 3D extruded, stroked, glowing title. parts = words with colours. */
export const ThumbTitle: React.FC<{ parts: { t: string; c: string; c2?: string }[]; pos: "top" | "bottom"; size?: number; tilt?: number; depth?: number; glow?: string }> = ({ parts, pos, size = 190, tilt = -2, depth = 14, glow = "rgba(0,0,0,0.9)" }) => {
  const ext = Array.from({ length: depth }, (_, i) => `${i + 1}px ${i + 1}px 0 #000`).join(", ");
  return <div style={{ position: "absolute", left: 0, right: 0, [pos]: 26, textAlign: "center", transform: `rotate(${tilt}deg)`, whiteSpace: "nowrap" }}>
    {parts.map((p, i) => <span key={i} style={{ fontFamily: "Anton, Impact, sans-serif", fontSize: size, lineHeight: 1, letterSpacing: "0.01em", textTransform: "uppercase", marginRight: size * 0.18, display: "inline-block",
      color: p.c, background: p.c2 ? `linear-gradient(180deg, ${p.c} 30%, ${p.c2} 100%)` : undefined, WebkitBackgroundClip: p.c2 ? "text" : undefined, WebkitTextFillColor: p.c2 ? "transparent" : undefined,
      WebkitTextStroke: `${size * 0.045}px #000`, paintOrder: "stroke fill", filter: `drop-shadow(0 0 ${size * 0.12}px ${glow})`, textShadow: p.c2 ? undefined : ext }}>
      {p.c2 ? <span style={{ filter: `drop-shadow(${depth}px ${depth}px 0 #000)` }}>{p.t}</span> : p.t}</span>)}
  </div>;
};
/** dark atmospheric backdrop: gradient + coloured volumetric smoke + bokeh + light rays */
export const ThumbBackdrop: React.FC<{ base: [string, string]; smoke: string; bokeh?: string[]; rays?: string; seed?: string }> = ({ base, smoke, bokeh = [], rays, seed = "tb" }) =>
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 55% 55%, ${base[0]} 0%, ${base[1]} 75%)` }}>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {rays && Array.from({ length: 7 }, (_, i) => <polygon key={i} points={`${900 + i * 40},-100 ${980 + i * 40},-100 ${1500 + i * 120},1200 ${1300 + i * 120},1200`} fill={rays} opacity={0.06} style={{ filter: "blur(18px)" }} />)}
      {Array.from({ length: 16 }, (_, i) => <circle key={`s${i}`} cx={random(seed + i) * 1920} cy={620 + random(seed + "y" + i) * 520} r={140 + random(seed + "r" + i) * 240} fill={smoke} opacity={0.12 + random(seed + "o" + i) * 0.14} style={{ filter: "blur(45px)" }} />)}
      {bokeh.length > 0 && Array.from({ length: 26 }, (_, i) => <circle key={`b${i}`} cx={random(seed + "bx" + i) * 1920} cy={random(seed + "by" + i) * 700} r={14 + random(seed + "br" + i) * 30} fill={bokeh[i % bokeh.length]} opacity={0.35} style={{ filter: "blur(10px)" }} />)}
    </svg>
  </AbsoluteFill>;
export const ThumbSparks: React.FC<{ color: string; cx: number; cy: number; n?: number; seed?: string }> = ({ color, cx, cy, n = 40, seed = "sp" }) =>
  <svg width={1920} height={1080} style={{ position: "absolute" }}>{Array.from({ length: n }, (_, i) => { const a = random(seed + i) * Math.PI * 2, d = 120 + random(seed + "d" + i) * 520, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    return <rect key={i} x={x} y={y} width={6 + random(seed + "w" + i) * 12} height={3} fill={color} transform={`rotate(${a * 57.3} ${x} ${y})`} style={{ filter: `drop-shadow(0 0 6px ${color})` }} />; })}</svg>;
/** wrap the character/hero to give it the thick neon rim of pro thumbnails */
export const neon = (c: string, r = 22) => ({ filter: `drop-shadow(0 0 ${r}px ${c}) drop-shadow(0 0 ${Math.round(r / 3)}px ${c}) drop-shadow(0 10px 18px rgba(0,0,0,0.8))` });
