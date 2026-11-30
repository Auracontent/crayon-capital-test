// Stick Story - character rig v2: detailed cel-shaded 2D character that reads as 3D.
// Sleeve-tube arms, mitten hands, hoodie with hood/strings/pocket, ears/nose/brows/pupils, look direction, secondary motion.
import React from "react";
import { interpolate, spring } from "remotion";
import { clamp, S, useSec } from "./core";

export type Expr = "neutral" | "happy" | "laugh" | "shock" | "sad" | "smirk" | "worried" | "angry" | "focused";
export type HandShape = "open" | "fist" | "point";
export type Pose2 = { ls: number; le: number; rs: number; re: number; lean?: number; dx?: number; dy?: number; tilt?: number; lookX?: number; lookY?: number; lh?: HandShape; rh?: HandShape };
// angles: s = shoulder (0 = arm straight down, +90 = out to the side, 180 = up), e = elbow bend relative to upper arm (negative bends toward the body)
export const P2: Record<string, Pose2> = {
  idle: { ls: 14, le: -10, rs: 14, re: -10 },
  deskRest: { ls: 38, le: -78, rs: 38, re: -78, lookX: 0.4 },
  mouse: { ls: 38, le: -78, rs: 46, re: -62, lookX: 0.6, lean: 4 },
  leanIn: { ls: 44, le: -88, rs: 50, re: -66, lean: 9, dx: 18, dy: 6, lookX: 0.8, lookY: 0.1 },
  recoil: { ls: 160, le: 20, rs: 160, re: 20, lean: -10, dx: -46, dy: -10, tilt: -4, lookX: 0, lh: "open", rh: "open" },
  headGrab: { ls: 165, le: 12, rs: 165, re: 12, lean: -6, dx: -40, dy: -6, lh: "open", rh: "open" },
  shrug: { ls: 70, le: -120, rs: 70, re: -120, dy: -6, lh: "open", rh: "open" },
  holdLook: { ls: 30, le: -70, rs: 62, re: -118, tilt: 8, lookX: 0.7, lookY: 0.5, rh: "fist", dy: 4 },
  slump: { ls: 22, le: -40, rs: 62, re: -118, tilt: -6, dy: 12, lookX: 0, lookY: 0.2, rh: "fist" },
  point: { ls: 14, le: -10, rs: 96, re: -4, rh: "point", lookX: 0.8 },
};
const mix = (a: Pose2, b: Pose2, p: number): Pose2 => { const L = (x = 0, y = 0) => x + (y - x) * p; const o: any = {};
  for (const k of ["ls", "le", "rs", "re", "lean", "dx", "dy", "tilt", "lookX", "lookY"]) o[k] = L((a as any)[k], (b as any)[k]); o.lh = p > 0.5 ? b.lh : a.lh; o.rh = p > 0.5 ? b.rh : a.rh; return o; };
/** keyed poses with anticipation-free springy blends; returns blended pose + "impact" (0..1 decaying after last change, for secondary motion) */
export const usePose2 = (keys: { t: number; p: string; stiff?: number }[]) => {
  const { f, fps, fr, s } = useSec(); let cur = P2[keys[0].p]; let last = -9;
  for (let i = 1; i < keys.length; i++) { if (f < fr(keys[i].t)) break; const sp = spring({ frame: f - fr(keys[i].t), fps, config: { damping: 12, stiffness: keys[i].stiff ?? 160, mass: 0.75 } }); cur = mix(cur, P2[keys[i].p], Math.min(1.08, sp)); last = keys[i].t; }
  return { pose: cur, impact: interpolate(s, [last, last + 0.6], [1, 0], clamp) };
};
export const useExpr2 = (keys: { t: number; e: Expr }[]) => { const { s } = useSec(); let e = keys[0].e, at = -9; for (const k of keys) if (s >= k.t) { e = k.e; at = k.t; } return { e, at }; };

export type Look2 = { hair: "spiky" | "swoop" | "bob" | "bald" | "side"; hairColor: string; hairLight: string; glasses?: "none" | "round" | "sun" | "rect"; hoodie: [string, string, string]; outfit?: "hoodie" | "jacket" | "suit" | "tshirt"; shirt?: string; tie?: string; print?: string; skin?: [string, string, string]; brow?: string; mustache?: boolean; beard?: boolean; wrinkles?: boolean; earrings?: string; lips?: string };
// hoodie = [main, shadow, highlight] colours of the TOP garment whatever the outfit is (jacket/suit/t-shirt use the same three tones).
const SKIN: [string, string, string] = ["#ffdcb4", "#f2b886", "#c47c4f"];
const lighten = (c: string) => c;

const Hand: React.FC<{ x: number; y: number; ang: number; k: number; shape: HandShape; skin: [string, string, string]; flip: number }> = ({ x, y, ang, k, shape, skin, flip }) =>
  <g transform={`translate(${x},${y}) rotate(${ang}) scale(${flip},1)`}>
    <ellipse cx={0} cy={6 * k} rx={17 * k} ry={15 * k} fill={skin[1]} stroke={S.ink} strokeWidth={4.5 * k} />
    <ellipse cx={-4 * k} cy={2 * k} rx={8 * k} ry={6 * k} fill={skin[0]} opacity={0.6} />
    {shape === "open" && <g fill={skin[1]} stroke={S.ink} strokeWidth={4 * k}>{[-10, -3, 4, 11].map((dx, i) => <rect key={i} x={dx * k - 3.5 * k} y={14 * k} width={7 * k} height={(16 - Math.abs(i - 1.5) * 2) * k} rx={3.5 * k} />)}</g>}
    {shape === "point" && <rect x={-4 * k} y={14 * k} width={8 * k} height={22 * k} rx={4 * k} fill={skin[1]} stroke={S.ink} strokeWidth={4 * k} />}
    <ellipse cx={15 * k} cy={2 * k} rx={6 * k} ry={9 * k} fill={skin[1]} stroke={S.ink} strokeWidth={4 * k} transform={`rotate(-30 ${15 * k} ${2 * k})`} />
  </g>;

/** (x,y) = base of the neck in parent coords; R = head radius. clipY: hide the torso below this parent-y (desk edge) while arms/hands stay visible. */
export const Character: React.FC<{ x: number; y: number; R?: number; L: Look2; pose: Pose2; impact?: number; expr: { e: Expr; at: number }; talk?: number; sweat?: boolean; clipY?: number; rim?: string; prop?: React.ReactNode; id: string }> =
  ({ x, y, R = 100, L, pose, impact = 0, expr, talk = 0, sweat, clipY, rim = "#8cf2ff", prop, id }) => {
    const { f, s } = useSec(); const k = R / 100; const skin = L.skin ?? SKIN; const [hc, hd, hl] = L.hoodie;
    const e = expr.e; const blink = ((f + 41) % 101) < 3 && !["happy", "laugh", "shock"].includes(e);
    const pop = interpolate(s, [expr.at, expr.at + 0.07, expr.at + 0.25], [1, 1.06, 1], clamp);
    const breathe = Math.sin(f / 20) * 0.012; const dx = (pose.dx ?? 0) * k, dy = (pose.dy ?? 0) * k;
    const bw = 168 * k, bh = 178 * k; const lx = (pose.lookX ?? 0) * 7 * k, ly = (pose.lookY ?? 0) * 6 * k;
    const shoulder = (side: -1 | 1): [number, number] => [side * bw * 0.4, 30 * k];
    const arm = (side: -1 | 1, sDeg: number, eDeg: number) => { const [sx, sy] = shoulder(side); const L1 = 70 * k, L2 = 64 * k; const a1 = sDeg * Math.PI / 180, a2 = (sDeg + eDeg) * Math.PI / 180;
      const ex = sx + side * Math.sin(a1) * L1, ey = sy + Math.cos(a1) * L1, hx = ex + side * Math.sin(a2) * L2, hy = ey + Math.cos(a2) * L2;
      const ang = Math.atan2(hy - ey, hx - ex) * 180 / Math.PI - 90; return { sx, sy, ex, ey, hx, hy, ang }; };
    const la = arm(-1, pose.ls, pose.le), ra = arm(1, pose.rs, pose.re);
    const sway = Math.sin(f / 7) * 3 * k + impact * Math.sin(f * 1.3) * 10 * k; const hairBounce = impact * Math.sin(f * 1.6) * 5;
    const tube = (a: ReturnType<typeof arm>, key: string) => <g key={key} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${a.sx},${a.sy} L${a.ex},${a.ey} L${a.hx},${a.hy}`} stroke={S.ink} strokeWidth={31 * k} />
      <path d={`M${a.sx},${a.sy} L${a.ex},${a.ey} L${a.hx},${a.hy}`} stroke={hc} strokeWidth={22 * k} />
      <path d={`M${a.sx + 3 * k},${a.sy + 3 * k} L${a.ex + 3 * k},${a.ey + 3 * k} L${a.hx + 2 * k},${a.hy + 2 * k}`} stroke={hd} strokeWidth={9 * k} opacity={0.55} />
      <path d={`M${a.ex + (a.hx - a.ex) * 0.82},${a.ey + (a.hy - a.ey) * 0.82} L${a.hx},${a.hy}`} stroke={hd} strokeWidth={24 * k} />
    </g>;
    const cid = `cl${id}`;
    return <g transform={`translate(${x + dx},${y + dy})`}>
      {clipY !== undefined && <defs><clipPath id={cid}><rect x={-600 * k} y={-900 * k} width={1200 * k} height={clipY - y - dy + 900 * k} /></clipPath></defs>}
      <defs>
        <radialGradient id={`hd${id}`} cx="36%" cy="30%" r="78%"><stop offset="0%" stopColor={skin[0]} /><stop offset="58%" stopColor={skin[1]} /><stop offset="100%" stopColor={skin[2]} /></radialGradient>
        <linearGradient id={`bd${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={hl} /><stop offset="45%" stopColor={hc} /><stop offset="100%" stopColor={hd} /></linearGradient>
      </defs>
      <g transform={`rotate(${pose.lean ?? 0} 0 ${bh})`}>
        {/* torso (clipped at the desk) */}
        <g clipPath={clipY !== undefined ? `url(#${cid})` : undefined}>
          <g transform={`scale(1,${1 + breathe})`}>
            <path d={`M${-bw / 2},${44 * k} C${-bw / 2},${8 * k} ${-bw * 0.36},0 ${-bw * 0.2},0 L${bw * 0.2},0 C${bw * 0.36},0 ${bw / 2},${8 * k} ${bw / 2},${44 * k} L${bw * 0.55},${bh} Q0,${bh + 12 * k} ${-bw * 0.55},${bh} Z`} fill={`url(#bd${id})`} stroke={S.ink} strokeWidth={6.5 * k} strokeLinejoin="round" />
            <path d={`M${bw * 0.12},${4 * k} C${bw * 0.34},${4 * k} ${bw * 0.47},${12 * k} ${bw * 0.48},${46 * k} L${bw * 0.53},${bh - 4 * k} Q${bw * 0.3},${bh + 4 * k} ${bw * 0.2},${bh} Q${bw * 0.32},${90 * k} ${bw * 0.12},${4 * k}Z`} fill={hd} opacity={0.55} />
            <path d={`M${bw / 2 - 2 * k},${46 * k} L${bw * 0.55 - 2 * k},${bh - 6 * k}`} stroke={rim} strokeWidth={5 * k} opacity={0.8} strokeLinecap="round" />
            {/* pocket + stitching + folds + print */}
            {(L.outfit ?? "hoodie") === "hoodie" && <><path d={`M${-bw * 0.3},${bh * 0.62} L${bw * 0.3},${bh * 0.62} L${bw * 0.38},${bh * 0.93} L${-bw * 0.38},${bh * 0.93} Z`} fill={hd} opacity={0.35} stroke={S.ink} strokeWidth={3.5 * k} />
            <path d={`M${-bw * 0.27},${bh * 0.66} L${bw * 0.27},${bh * 0.66}`} stroke="rgba(255,255,255,0.35)" strokeWidth={2.5 * k} strokeDasharray={`${6 * k} ${5 * k}`} /></>}
            {(L.outfit === "jacket" || L.outfit === "suit") && <><path d={`M${-bw * 0.2},0 L${-bw * 0.04},${bh * 0.55} L${bw * 0.04},${bh * 0.55} L${bw * 0.2},0 Z`} fill={L.shirt ?? (L.outfit === "suit" ? "#f4f4f4" : "#15151a")} stroke={S.ink} strokeWidth={4 * k} />
              {L.outfit === "suit" && <path d={`M${-9 * k},${8 * k} L${9 * k},${8 * k} L${12 * k},${bh * 0.5} L0,${bh * 0.58} L${-12 * k},${bh * 0.5} Z`} fill={L.tie ?? "#b3261e"} stroke={S.ink} strokeWidth={3 * k} />}
              <path d={`M${-bw * 0.22},0 L${-bw * 0.36},${bh * 0.22} L${-bw * 0.06},${bh * 0.6} M${bw * 0.22},0 L${bw * 0.36},${bh * 0.22} L${bw * 0.06},${bh * 0.6}`} stroke={S.ink} strokeWidth={4.5 * k} fill="none" strokeLinejoin="round" />
              {L.outfit === "jacket" && <><path d={`M${bw * 0.06},${bh * 0.6} L${bw * 0.1},${bh}`} stroke="#c9ccd6" strokeWidth={3.5 * k} strokeDasharray={`${3 * k} ${2 * k}`} /><path d={`M${-bw * 0.42},${bh * 0.55} l${bw * 0.18},${-bh * 0.06}`} stroke="#c9ccd6" strokeWidth={3 * k} /></>}
              {L.outfit === "suit" && [0.68, 0.84].map((u) => <circle key={u} cx={bw * 0.04} cy={bh * u} r={4 * k} fill={S.ink} />)}</>}
            {L.outfit === "tshirt" && <path d={`M${-bw * 0.18},${2 * k} Q0,${36 * k} ${bw * 0.18},${2 * k}`} stroke={S.ink} strokeWidth={4.5 * k} fill={hd} />}
            <path d={`M${-bw * 0.42},${70 * k} Q${-bw * 0.32},${95 * k} ${-bw * 0.4},${120 * k} M${bw * 0.15},${60 * k} Q${bw * 0.22},${80 * k} ${bw * 0.17},${100 * k}`} stroke={hd} strokeWidth={3.5 * k} fill="none" opacity={0.7} />
            {L.print && <g transform={`translate(${-bw * 0.2},${62 * k})`}><circle r={13 * k} fill={L.print} opacity={0.9} /><path d={`M${-6 * k},${-2 * k} L0,${5 * k} L${7 * k},${-6 * k}`} stroke="#fff" strokeWidth={3 * k} fill="none" /></g>}
            <rect x={-bw * 0.55} y={bh - 14 * k} width={bw * 1.1} height={14 * k} fill={hd} opacity={0.6} />
          </g>
        </g>
        {/* hood bunched behind the neck + strings (hoodie only) */}
        {(L.outfit ?? "hoodie") === "hoodie" && <><path d={`M${-62 * k},${8 * k} Q${-70 * k},${-34 * k} 0,${-30 * k} Q${70 * k},${-34 * k} ${62 * k},${8 * k} Q0,${30 * k} ${-62 * k},${8 * k}Z`} fill={hd} stroke={S.ink} strokeWidth={6 * k} />
        <path d={`M${-52 * k},${6 * k} Q0,${24 * k} ${52 * k},${6 * k}`} stroke={hc} strokeWidth={8 * k} fill="none" />
        {[-1, 1].map((sd) => <g key={sd}><path d={`M${sd * 16 * k},${14 * k} Q${sd * 18 * k + sway * 0.3},${50 * k} ${sd * 14 * k + sway},${78 * k}`} stroke="#f4f1ea" strokeWidth={4.5 * k} fill="none" strokeLinecap="round" /><rect x={sd * 14 * k + sway - 3 * k} y={76 * k} width={6 * k} height={11 * k} rx={2 * k} fill="#bfc6d1" stroke={S.ink} strokeWidth={2 * k} /></g>)}</>}
        {/* chin shadow */}
        <ellipse cx={0} cy={10 * k} rx={46 * k} ry={12 * k} fill="rgba(0,0,0,0.25)" />
        {/* head */}
        <g transform={`translate(0,${-R * 0.86}) rotate(${pose.tilt ?? 0}) scale(${pop})`}>
          {/* hair back mass */}
          {L.hair === "bob" && <path d={`M${-112 * k},${10 * k} Q${-122 * k},${-125 * k} 0,${-122 * k} Q${122 * k},${-125 * k} ${112 * k},${10 * k} L${116 * k},${100 * k} L${-116 * k},${100 * k} Z`} fill={L.hairColor} stroke={S.ink} strokeWidth={7 * k} />}
          {[-1, 1].map((sd) => <g key={sd}><ellipse cx={sd * R * 0.97} cy={R * 0.08} rx={R * 0.15} ry={R * 0.2} fill={skin[1]} stroke={S.ink} strokeWidth={5 * k} /><path d={`M${sd * R * 0.95},${-R * 0.02} q${sd * 7 * k},${10 * k} 0,${20 * k}`} stroke={skin[2]} strokeWidth={4 * k} fill="none" /></g>)}
          <circle r={R} fill={`url(#hd${id})`} stroke={S.ink} strokeWidth={7 * k} />
          <path d={`M${R * 0.55},${-R * 0.82} A${R},${R} 0 0 1 ${R * 0.35},${R * 0.94} Q${R * 0.92},${R * 0.1} ${R * 0.55},${-R * 0.82}Z`} fill={skin[2]} opacity={0.35} />
          <path d={`M${R * 0.74},${-R * 0.6} A${R * 0.97},${R * 0.97} 0 0 1 ${R * 0.6},${R * 0.76}`} stroke={rim} strokeWidth={6 * k} fill="none" opacity={0.75} strokeLinecap="round" />
          <ellipse cx={-R * 0.42} cy={-R * 0.5} rx={R * 0.22} ry={R * 0.11} fill="rgba(255,255,255,0.38)" transform={`rotate(-32 ${-R * 0.42} ${-R * 0.5})`} />
          {L.beard && <path d={`M${-R * 0.82},${R * 0.1} Q${-R * 0.7},${R * 0.98} 0,${R * 1.02} Q${R * 0.7},${R * 0.98} ${R * 0.82},${R * 0.1} Q${R * 0.5},${R * 0.62} 0,${R * 0.66} Q${-R * 0.5},${R * 0.62} ${-R * 0.82},${R * 0.1}Z`} fill={L.hairColor} stroke={S.ink} strokeWidth={5 * k} />}
          <Face e={e} k={k} R={R} blink={blink} lx={lx} ly={ly} talk={talk} skin={skin} brow={L.brow ?? L.hairColor} s={s} />
          {L.wrinkles && <g stroke={skin[2]} strokeWidth={3.5 * k} fill="none" strokeLinecap="round" opacity={0.8}><path d={`M${-30 * k},${-R * 0.62} Q0,${-R * 0.67} ${30 * k},${-R * 0.62}`} /><path d={`M${-22 * k},${-R * 0.52} Q0,${-R * 0.56} ${22 * k},${-R * 0.52}`} /><path d={`M${-R * 0.62},${-R * 0.02} l${-8 * k},${-6 * k} M${-R * 0.62},${R * 0.06} l${-9 * k},${2 * k} M${R * 0.62},${-R * 0.02} l${8 * k},${-6 * k} M${R * 0.62},${R * 0.06} l${9 * k},${2 * k}`} /></g>}
          {L.mustache && <path d={`M${-30 * k},${R * 0.36} Q${-14 * k},${R * 0.24} 0,${R * 0.32} Q${14 * k},${R * 0.24} ${30 * k},${R * 0.36} Q${14 * k},${R * 0.44} 0,${R * 0.38} Q${-14 * k},${R * 0.44} ${-30 * k},${R * 0.36}Z`} fill={L.hairColor} stroke={S.ink} strokeWidth={3.5 * k} />}
          {L.lips && <path d={`M${-20 * k},${R * 0.45} Q0,${R * 0.38} ${20 * k},${R * 0.45} Q0,${R * 0.56} ${-20 * k},${R * 0.45}Z`} fill={L.lips} opacity={0.85} />}
          {L.earrings && [-1, 1].map((sd) => <circle key={sd} cx={sd * R * 0.98} cy={R * 0.32} r={8 * k} fill={L.earrings} stroke={S.ink} strokeWidth={3 * k} />)}
          {L.glasses === "round" && <g fill="rgba(200,230,255,0.14)" stroke={S.ink} strokeWidth={4.5 * k}><rect x={-R * 0.36 - 30 * k} y={-28 * k} width={60 * k} height={46 * k} rx={14 * k} /><rect x={R * 0.36 - 30 * k} y={-28 * k} width={60 * k} height={46 * k} rx={14 * k} /><line x1={-R * 0.36 + 30 * k} y1={-10 * k} x2={R * 0.36 - 30 * k} y2={-10 * k} /><path d={`M${-R * 0.36 - 18 * k},${-18 * k} l${14 * k},${-4 * k}`} stroke="rgba(255,255,255,0.7)" /></g>}
          {L.glasses === "rect" && <g fill="rgba(200,230,255,0.12)" stroke={S.ink} strokeWidth={4 * k}><rect x={-R * 0.36 - 32 * k} y={-24 * k} width={64 * k} height={40 * k} rx={6 * k} /><rect x={R * 0.36 - 32 * k} y={-24 * k} width={64 * k} height={40 * k} rx={6 * k} /><line x1={-R * 0.36 + 32 * k} y1={-8 * k} x2={R * 0.36 - 32 * k} y2={-8 * k} /></g>}
          {L.glasses === "sun" && <g><path d={`M${-R * 0.36 - 32 * k},${-20 * k} h${64 * k} q0,${36 * k} ${-32 * k},${36 * k} q${-32 * k},0 ${-32 * k},${-36 * k}Z M${R * 0.36 - 32 * k},${-20 * k} h${64 * k} q0,${36 * k} ${-32 * k},${36 * k} q${-32 * k},0 ${-32 * k},${-36 * k}Z`} fill="#0e0e12" stroke={S.ink} strokeWidth={4 * k} /><line x1={-R * 0.36 + 32 * k} y1={-16 * k} x2={R * 0.36 - 32 * k} y2={-16 * k} stroke={S.ink} strokeWidth={5 * k} /><path d={`M${-R * 0.36 - 20 * k},${-12 * k} l${18 * k},0`} stroke="rgba(255,255,255,0.55)" strokeWidth={4 * k} /></g>}
          <Hair L={L} k={k} R={R} bounce={hairBounce} />
          {sweat && [0, 1].map((i) => { const ph = (s * 1.2 + i * 0.5) % 1; return <path key={i} d={`M0,0 Q${-11 * k},${17 * k} 0,${26 * k} Q${11 * k},${17 * k} 0,0Z`} transform={`translate(${(R * 0.8 + i * 16 * k) * (i ? 1 : -1)},${-R * 0.5 + ph * 64 * k})`} fill="#a9ddff" stroke={S.ink} strokeWidth={3 * k} opacity={1 - ph * 0.6} />; })}
          {e === "shock" && [0, 1, 2].map((i) => <path key={i} d={`M${(R * 1.15 + i * 4 * k)},${(-R * 0.6 + i * 22 * k)} l${18 * k},${-6 * k}`} stroke={S.ink} strokeWidth={5 * k} strokeLinecap="round" opacity={interpolate(s, [expr.at, expr.at + 0.1], [0, 1], clamp)} />)}
        </g>
      </g>
      {/* arms + hands (never clipped) */}
      <g transform={`rotate(${pose.lean ?? 0} 0 ${bh})`}>
        {tube(la, "l")}{tube(ra, "r")}
        <Hand x={la.hx} y={la.hy} ang={la.ang} k={k} shape={pose.lh ?? "fist"} skin={skin} flip={-1} />
        <Hand x={ra.hx} y={ra.hy} ang={ra.ang} k={k} shape={pose.rh ?? "fist"} skin={skin} flip={1} />
        {prop && <g transform={`translate(${ra.hx},${ra.hy})`}>{prop}</g>}
      </g>
    </g>;
  };

const Face: React.FC<{ e: Expr; k: number; R: number; blink: boolean; lx: number; ly: number; talk: number; skin: [string, string, string]; brow: string; s: number }> = ({ e, k, R, blink, lx, ly, talk, skin, brow }) => {
  const ex = R * 0.36, ey = -R * 0.04;
  const eye = (x: number, big = false, lid = 0) => { const rx = (big ? 25 : 20) * k, ry = (big ? 29 : 24) * k; if (blink) return <path key={x} d={`M${x - rx},${ey + 2 * k} Q${x},${ey + 12 * k} ${x + rx},${ey + 2 * k}`} stroke={S.ink} strokeWidth={6 * k} fill="none" strokeLinecap="round" />; return <g key={x}>
    <ellipse cx={x} cy={ey} rx={rx} ry={ry} fill="#fff" stroke={S.ink} strokeWidth={4.5 * k} />
    <circle cx={x + lx} cy={ey + ly + 2 * k} r={(big ? 6.5 : 9.5) * k} fill="#1a1410" /><circle cx={x + lx + 3 * k} cy={ey + ly - 2 * k} r={3 * k} fill="#fff" />
    {lid > 0 && <path d={`M${x - rx - 2 * k},${ey - ry - 2 * k} L${x + rx + 2 * k},${ey - ry - 2 * k} L${x + rx + 2 * k},${ey - ry + (lid * ry)} Q${x},${ey - ry + lid * ry * 1.3} ${x - rx - 2 * k},${ey - ry + lid * ry}Z`} fill={skin[1]} stroke={S.ink} strokeWidth={4 * k} />}
  </g>; };
  const arc = (x: number) => <path key={x} d={`M${x - 16 * k},${ey + 5 * k} Q${x},${ey - 15 * k} ${x + 16 * k},${ey + 5 * k}`} stroke={S.ink} strokeWidth={6.5 * k} fill="none" strokeLinecap="round" />;
  const browP = (x: number, inner: number, outer: number, side: number) => <path key={`b${x}`} d={`M${x - side * 20 * k},${ey + inner * k} Q${x},${ey + (Math.min(inner, outer) - 6) * k} ${x + side * 20 * k},${ey + outer * k}`} stroke={brow} strokeWidth={8 * k} fill="none" strokeLinecap="round" />;
  // brows: (inner y, outer y) relative to eye centre; side = -1 for left eye (inner end is +x)
  const brows = (inner: number, outer: number) => <g>{browP(-ex, inner, outer, -1)}{browP(ex, inner, outer, 1)}</g>;
  const m = R * 0.42;
  const mouth = (() => {
    if (e === "laugh" || (e === "happy" && talk > 0.3)) return <g><path d={`M${-34 * k},${m - 8 * k} Q0,${m + 52 * k} ${34 * k},${m - 8 * k} Z`} fill="#5a1e1a" stroke={S.ink} strokeWidth={5 * k} strokeLinejoin="round" /><path d={`M${-26 * k},${m - 4 * k} L${26 * k},${m - 4 * k} L${22 * k},${m + 6 * k} L${-22 * k},${m + 6 * k}Z`} fill="#fff" /><path d={`M${-15 * k},${m + 26 * k} Q0,${m + 12 * k} ${15 * k},${m + 26 * k} Q0,${m + 36 * k} ${-15 * k},${m + 26 * k}`} fill="#ff7d7d" /></g>;
    if (e === "happy") return <path d={`M${-28 * k},${m - 2 * k} Q0,${m + 26 * k} ${28 * k},${m - 2 * k}`} stroke={S.ink} strokeWidth={6.5 * k} fill="none" strokeLinecap="round" />;
    if (e === "shock") return <g><ellipse cx={0} cy={m + 10 * k} rx={22 * k} ry={(28 + talk * 6) * k} fill="#5a1e1a" stroke={S.ink} strokeWidth={5 * k} /><path d={`M${-16 * k},${m - 8 * k} Q0,${m - 14 * k} ${16 * k},${m - 8 * k} L${14 * k},${m - 1 * k} L${-14 * k},${m - 1 * k}Z`} fill="#fff" /><ellipse cx={0} cy={m + 28 * k} rx={12 * k} ry={6 * k} fill="#ff7d7d" /></g>;
    if (e === "worried") return <g><rect x={-32 * k} y={m - 8 * k} width={64 * k} height={26 * k} rx={9 * k} fill="#fff" stroke={S.ink} strokeWidth={5 * k} /><line x1={-32 * k} y1={m + 5 * k} x2={32 * k} y2={m + 5 * k} stroke={S.ink} strokeWidth={3 * k} />{[-16, 0, 16].map((xx) => <line key={xx} x1={xx * k} y1={m - 8 * k} x2={xx * k} y2={m + 18 * k} stroke={S.ink} strokeWidth={3 * k} />)}</g>;
    if (e === "sad") return <path d={`M${-24 * k},${m + 16 * k} Q${-8 * k},${m - 2 * k} 0,${m + 2 * k} Q${10 * k},${m - 4 * k} ${24 * k},${m + 16 * k}`} stroke={S.ink} strokeWidth={6.5 * k} fill="none" strokeLinecap="round" />;
    if (e === "angry") return <path d={`M${-22 * k},${m + 10 * k} Q0,${m - 2 * k} ${22 * k},${m + 10 * k}`} stroke={S.ink} strokeWidth={6.5 * k} fill="none" strokeLinecap="round" />;
    if (e === "smirk") return <path d={`M${-20 * k},${m + 6 * k} Q${8 * k},${m + 20 * k} ${28 * k},${m - 4 * k}`} stroke={S.ink} strokeWidth={6.5 * k} fill="none" strokeLinecap="round" />;
    if (e === "focused") return <path d={`M${-14 * k},${m + 6 * k} L${14 * k},${m + 4 * k}`} stroke={S.ink} strokeWidth={6 * k} strokeLinecap="round" />;
    return <path d={`M${-24 * k},${m + 2 * k} Q0,${m + 18 * k} ${24 * k},${m + 2 * k}`} stroke={S.ink} strokeWidth={6.5 * k} fill="none" strokeLinecap="round" />;
  })();
  const eyes = (() => {
    if (e === "happy" || e === "laugh") return <g>{arc(-ex)}{arc(ex)}{brows(-38, -40)}</g>;
    if (e === "shock") return <g>{eye(-ex, true)}{eye(ex, true)}{brows(-52, -46)}</g>;
    if (e === "worried") return <g>{eye(-ex, true)}{eye(ex, true)}{brows(-50, -36)}</g>;
    if (e === "sad") return <g>{eye(-ex, false, 0.55)}{eye(ex, false, 0.55)}{brows(-44, -30)}</g>;
    if (e === "angry") return <g>{eye(-ex, false, 0.35)}{eye(ex, false, 0.35)}{brows(-24, -42)}</g>;
    if (e === "focused") return <g>{eye(-ex, false, 0.3)}{eye(ex, false, 0.3)}{brows(-32, -36)}</g>;
    if (e === "smirk") return <g>{eye(-ex, false, 0.4)}{eye(ex)}{brows(-34, -40)}</g>;
    return <g>{eye(-ex)}{eye(ex)}{brows(-38, -38)}</g>;
  })();
  return <g>
    <g fill="rgba(255,105,105,0.28)"><ellipse cx={-R * 0.56} cy={R * 0.3} rx={17 * k} ry={10 * k} /><ellipse cx={R * 0.56} cy={R * 0.3} rx={17 * k} ry={10 * k} /></g>
    {eyes}
    <path d={`M${-4 * k},${R * 0.16} Q${6 * k},${R * 0.24} ${-2 * k},${R * 0.3}`} stroke={skin[2]} strokeWidth={4.5 * k} fill="none" strokeLinecap="round" />
    {mouth}
  </g>;
};
const Hair: React.FC<{ L: Look2; k: number; R: number; bounce: number }> = ({ L, k, bounce }) => {
  const c = L.hairColor, hl = L.hairLight;
  if (L.hair === "bald") return null;
  if (L.hair === "side") return <g><path d={`M${-104 * k},${10 * k} Q${-124 * k},${-90 * k} ${-50 * k},${-116 * k} Q${30 * k},${-140 * k} ${96 * k},${-86 * k} Q${118 * k},${-54 * k} ${106 * k},${6 * k} Q${96 * k},${-40 * k} ${70 * k},${-58 * k} Q${10 * k},${-40 * k} ${-50 * k},${-70 * k} Q${-86 * k},${-50 * k} ${-104 * k},${10 * k}Z`} fill={c} stroke={S.ink} strokeWidth={6 * k} />{[[-80, -84, -20, -110], [-30, -96, 50, -112], [20, -100, 90, -70], [-96, -40, -70, -86]].map(([a, b, c2, d], i) => <path key={i} d={`M${a * k},${b * k} Q${(a + c2) / 2 * k},${(Math.min(b, d) - 16) * k} ${c2 * k},${d * k}`} stroke={hl} strokeWidth={6 * k} fill="none" strokeLinecap="round" opacity={0.75} />)}</g>;
  if (L.hair === "bob") return <g><path d={`M${-106 * k},${-6 * k} Q${-94 * k},${-118 * k} 0,${-116 * k} Q${96 * k},${-116 * k} ${106 * k},${-4 * k} Q${44 * k},${-78 * k} ${-30 * k},${-68 * k} Q${-84 * k},${-56 * k} ${-106 * k},${-6 * k} Z`} fill={c} stroke={S.ink} strokeWidth={6 * k} /><path d={`M${-60 * k},${-96 * k} Q${-10 * k},${-112 * k} ${40 * k},${-98 * k}`} stroke={hl} strokeWidth={7 * k} fill="none" strokeLinecap="round" opacity={0.7} /></g>;
  if (L.hair === "swoop") return <g><path d={`M${-104 * k},${4 * k} Q${-122 * k},${-96 * k} ${-40 * k},${-118 * k} Q${44 * k},${-138 * k} ${100 * k},${-72 * k} Q${114 * k},${-40 * k} ${102 * k},${-8 * k} Q${62 * k},${-84 * k} ${-10 * k},${-74 * k} Q${-62 * k},${-66 * k} ${-104 * k},${4 * k} Z`} fill={c} stroke={S.ink} strokeWidth={6 * k} />
    {[[-70, -90, 0, -112], [-40, -96, 40, -110], [10, -92, 80, -76]].map(([a, b, c2, d], i) => <path key={i} d={`M${a * k},${b * k} Q${(a + c2) / 2 * k},${(Math.min(b, d) - 14) * k} ${c2 * k},${d * k}`} stroke={hl} strokeWidth={6 * k} fill="none" strokeLinecap="round" opacity={0.7} />)}</g>;
  // spiky
  const spikes = [[-104, -6], [-118, -66], [-86, -64], [-96, -122], [-50, -94], [-34, -140], [0, -102], [36, -138], [52, -96], [100, -116], [92, -64], [116, -30], [70, -66], [10, -70], [-56, -56]];
  const d = "M" + spikes.map(([x, y], i) => `${x * k + (y < -90 ? Math.sin(i) * bounce * k : 0)},${y * k}`).join("L") + "Z";
  return <g><path d={d} fill={c} stroke={S.ink} strokeWidth={6 * k} strokeLinejoin="round" />
    <path d={`M${-80 * k},${-70 * k} L${-60 * k},${-100 * k} M${-20 * k},${-80 * k} L${-6 * k},${-118 * k} M${30 * k},${-82 * k} L${44 * k},${-116 * k} M${70 * k},${-74 * k} L${88 * k},${-98 * k}`} stroke={hl} strokeWidth={6 * k} strokeLinecap="round" opacity={0.75} />
    <path d={`M${-90 * k},${-40 * k} Q${-40 * k},${-58 * k} ${10 * k},${-60 * k}`} stroke={hl} strokeWidth={4 * k} fill="none" opacity={0.4} /></g>;
};
