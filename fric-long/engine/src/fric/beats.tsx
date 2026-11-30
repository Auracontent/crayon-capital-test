// Les modèles de plans de « Le Fric en Clair ». Chaque plan suit sa phrase de voix (b.t0 -> b.t1, secondes globales).
// perso : un ou deux personnages qui JOUENT la phrase dans un lieu ; chiffre : un nombre qui claque ; barres : graphique 3D ;
// compare : A contre B ; citation ; frise ; liste ; + la carte de chapitre et la carte de fin.
import React from "react";
import { Easing, interpolate } from "remotion";
import { Cam, clamp, Flash, K, prog, S, useSec } from "../styles/stickstory/core";
import { Character, usePose2, useExpr2 } from "../styles/stickstory/rig2";
import { HandText, Shock, Sparkle, Tag } from "../styles/stickstory/fx";
import { Box3D, Standee } from "../styles/stickstory/fx2";
import { ANTON, GOLD, GOLD_D, INK, LOOKS, natureLabel, Prop, Room } from "./kit";
import { Beat, Chapter, ExprName, Perso } from "./types";

type B<T extends Beat["type"]> = Extract<Beat, { type: T }>;
const fmt = (v: number, d = 0) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const push = (b: Beat, z0 = 1.0, z1 = 1.06, x = 960, y = 540): K[] => [{ t: b.t0, x, y, z: z0 }, { t: b.t1, x, y, z: z1 }];

/** légende manuscrite dorée en haut (≤ 8 mots) */
const Legende: React.FC<{ b: Beat; y?: number }> = ({ b, y = 70 }) => b.legende ? <HandText x={960} y={y} text={b.legende} t={b.t0 + 0.25} wps={4.5} size={64} align="center" color={GOLD} glow="rgba(0,0,0,0.7)" /> : null;
/** ligne de source en bas, discrète : chaque chiffre dit d'où il vient */
const SourceLine: React.FC<{ b: Beat; nature?: string; source?: string }> = ({ b, nature, source }) => {
  const { s } = useSec(); if (!source && !nature) return null;
  return <div style={{ position: "absolute", left: 70, bottom: 34, fontFamily: S.bold, fontWeight: 800, fontSize: 20, color: "rgba(255,255,255,0.6)", opacity: prog(s, b.t0 + 0.6, 0.4) }}>
    <span style={{ color: GOLD, marginRight: 10 }}>{natureLabel(nature)}</span>{source || ""}</div>;
};

const Actor: React.FC<{ p: Perso; x: number; t0: number; t1: number; id: string; R?: number; face?: number }> = ({ p, x, t0, t1, id, R = 125, face = 0 }) => {
  const g = p.geste ?? "idle";
  const { pose, impact } = usePose2([{ t: t0 - 1, p: "idle" }, { t: t0 + 0.2, p: g, stiff: g === "headGrab" || g === "recoil" ? 230 : 160 }]);
  const e = (p.expr ?? "neutral") as ExprName;
  const expr = useExpr2([{ t: t0 - 1, e: "neutral" }, { t: t0 + 0.15, e }]);
  const { s } = useSec();
  const talk = s > t0 && s < t1 && p.role === "moi" ? 0 : 0;
  return <>
    <ellipse cx={x} cy={940} rx={R * 1.8} ry={R * 0.28} fill="#000" opacity={0.45} />
    <g transform={face < 0 ? `translate(${2 * x},0) scale(-1,1)` : undefined}>
      <Character id={id} x={x} y={640} R={R} L={LOOKS[p.role] ?? LOOKS.moi} pose={pose} impact={impact} expr={expr} talk={talk} sweat={e === "worried" || e === "shock"} prop={p.objet && p.objet !== "aucun" ? <Prop o={p.objet} /> : undefined} rim="rgba(255,194,61,0.8)" />
    </g>
  </>;
};

export const PersoBeat: React.FC<{ b: B<"perso"> }> = ({ b }) => {
  const two = !!b.b, xa = two ? 700 : 900, xb = 1260;
  return <Cam keys={push(b, 1.0, 1.07, two ? 980 : 940, 520)}>
    <Room lieu={b.lieu} />
    <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
      <Actor p={b.a} x={xa} t0={b.t0} t1={b.t1} id={b.id + "a"} />
      {two && <Actor p={b.b!} x={xb} t0={b.t0 + 0.15} t1={b.t1} id={b.id + "b"} face={-1} />}
    </svg>
    {b.a.nom && <Tag x={xa - 160} y={860} text={b.a.nom} t={b.t0 + 0.3} cps={22} color={GOLD} size={34} />}
    {b.b?.nom && <Tag x={xb - 120} y={860} text={b.b.nom} t={b.t0 + 0.45} cps={22} color={GOLD} size={34} />}
    <Legende b={b} />
  </Cam>;
};

export const ChiffreBeat: React.FC<{ b: B<"chiffre"> }> = ({ b }) => {
  const { s } = useSec(); const tS = b.t0 + 0.35, tE = tS + Math.min(1.1, (b.t1 - b.t0) * 0.35);
  const sc = interpolate(s, [tS, tS + 0.12, tS + 0.3], [0.3, 1.12, 1], clamp);
  return <Cam keys={push(b, 1.0, 1.05)}>
    <Room lieu="studio" />
    <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
      <Actor p={{ role: "moi", expr: b.reaction ?? "shock", geste: (b.reaction ?? "shock") === "shock" ? "headGrab" : "point" }} x={330} t0={tE} t1={b.t1} id={b.id + "m"} R={95} />
      <Shock x={1100} y={460} t={tS + 0.05} r={600} color={GOLD} />
    </svg>
    <div style={{ position: "absolute", left: 560, right: 60, top: 300, textAlign: "center", whiteSpace: "nowrap", fontFamily: ANTON, fontSize: 190, lineHeight: 1, color: GOLD, WebkitTextStroke: "7px #2a1c00", paintOrder: "stroke fill", textShadow: "0 0 50px rgba(255,194,61,0.55)", transform: `scale(${sc})`, opacity: s > tS ? 1 : 0 }}>
      {(b.prefixe ?? "") + fmt(b.valeur * interpolate(s, [tS, tE], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }), b.decimales ?? 0) + (b.suffixe ?? "")}
    </div>
    {b.label && <HandText x={1240} y={560} text={b.label} t={tE} wps={4} size={60} align="center" w={1250} />}
    <Legende b={b} />
    <SourceLine b={b} nature={b.nature} source={b.source} />
    <Flash t={tS} d={0.25} color="255,210,120" max={0.25} />
  </Cam>;
};

export const BarresBeat: React.FC<{ b: B<"barres"> }> = ({ b }) => {
  const { s } = useSec(); const n = b.valeurs.length, max = Math.max(...b.valeurs.map(Math.abs), 1e-9), gap = Math.min(220, 1500 / n), bw = gap * 0.62;
  const tilt = interpolate(s, [b.t0, b.t1], [56, 47], clamp), z = interpolate(s, [b.t0, b.t1], [0.86, 0.97], clamp);
  return <div style={{ position: "absolute", inset: 0, perspective: 1400, perspectiveOrigin: "50% 30%" }}>
    <Room lieu="studio" />
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transformStyle: "preserve-3d", transform: `translate(960px,760px) rotateX(${tilt}deg) scale(${z})` }}>
      {b.valeurs.map((v, i) => { const x = -((n - 1) * gap) / 2 + i * gap, ti = b.t0 + 0.3 + i * Math.min(0.35, (b.t1 - b.t0) * 0.5 / n), h = 620 * (Math.abs(v) / max) * prog(s, ti, 0.4), last = i === n - 1;
        return <Standee key={i} x={x} y={0}>
          {h > 2 && <Box3D w={bw} dpt={bw} h={h} glow={last ? "rgba(255,194,61,0.85)" : undefined}
            front={last ? "linear-gradient(to top, #8a5a00, #ffc23d 70%, #fff1b8)" : "linear-gradient(to top, #3a3a44, #d9d9e2 80%, #ffffff)"}
            side={last ? "linear-gradient(to top, #5a3a00, #b8860b)" : "linear-gradient(to top, #24242c, #8a8a96)"} top={last ? "#fff1b8" : "#ffffff"} />}
          <div style={{ position: "absolute", left: -bw, width: bw * 3, top: -h - 140, textAlign: "center", opacity: prog(s, ti + 0.3, 0.2), textShadow: "0 3px 8px #000" }}>
            <div style={{ fontFamily: ANTON, fontSize: 48, lineHeight: 1.05, color: last ? GOLD : "#fff" }}>{fmt(v)}{b.suffixe ?? ""}</div>
            <div style={{ fontFamily: S.hand, fontWeight: 700, fontSize: 34, color: "#fff", whiteSpace: "nowrap" }}>{b.etiquettes[i] ?? ""}</div></div>
        </Standee>; })}
    </div>
    {b.titre && <Tag x={70} y={70} text={b.titre} t={b.t0 + 0.1} cps={22} color={GOLD} size={40} />}
    <Legende b={b} y={b.titre ? 170 : 70} />
    <SourceLine b={b} nature={b.nature} source={b.source} />
  </div>;
};

export const CompareBeat: React.FC<{ b: B<"compare"> }> = ({ b }) => {
  const { s } = useSec(); const max = Math.max(Math.abs(b.a.valeur), Math.abs(b.b.valeur), 1e-9);
  const card = (side: { label: string; valeur: number }, x: number, gold: boolean, t: number) => { const p = prog(s, t, 0.45, Easing.out(Easing.back(1.6))), h = 460 * Math.abs(side.valeur) / max * prog(s, t + 0.3, 0.6);
    return <div style={{ position: "absolute", left: x, top: 200, width: 560, height: 720, transform: `translateY(${(1 - p) * 300}px)`, opacity: p }}>
      <div style={{ position: "absolute", left: 140, bottom: 160, width: 280, height: h, background: gold ? "linear-gradient(#fff1b8, #ffc23d 40%, #8a5a00)" : "linear-gradient(#ffffff, #c9c9d2 60%, #5a5a64)", border: `6px solid ${INK}`, borderRadius: 10, boxShadow: gold ? "0 0 60px rgba(255,194,61,0.5)" : "none" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 160 + h + 16, textAlign: "center", fontFamily: ANTON, fontSize: 84, color: gold ? GOLD : "#fff", textShadow: "0 4px 10px #000" }}>{fmt(side.valeur)}{b.suffixe ?? ""}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: S.hand, fontWeight: 700, fontSize: 48, color: "#fff" }}>{side.label}</div>
    </div>; };
  return <Cam keys={push(b, 1.0, 1.04)}>
    <Room lieu="studio" />
    {card(b.a, 330, false, b.t0 + 0.2)}{card(b.b, 1030, true, b.t0 + 0.55)}
    <div style={{ position: "absolute", left: 900, top: 520, width: 120, textAlign: "center", fontFamily: ANTON, fontSize: 90, color: "#fff", opacity: prog(s, b.t0 + 0.4, 0.3), textShadow: "0 0 30px rgba(255,194,61,0.6)" }}>VS</div>
    <Legende b={b} />
    <SourceLine b={b} nature={b.nature} source={b.source} />
  </Cam>;
};

export const CitationBeat: React.FC<{ b: B<"citation"> }> = ({ b }) => {
  const { s } = useSec();
  return <Cam keys={push(b, 1.02, 1.08)}>
    <Room lieu="bureau" />
    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)" }} />
    <div style={{ position: "absolute", left: 180, top: 160, fontFamily: ANTON, fontSize: 260, color: GOLD, opacity: prog(s, b.t0, 0.3), lineHeight: 1 }}>«</div>
    <HandText x={960} y={330} text={b.citation} t={b.t0 + 0.3} wps={Math.max(3, b.citation.split(" ").length / Math.max(1, (b.t1 - b.t0) * 0.7))} size={70} align="center" w={1400} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontFamily: S.bold, fontWeight: 900, fontSize: 36, color: GOLD, letterSpacing: "0.05em", opacity: prog(s, b.t0 + 0.8, 0.4) }}>— {b.auteur.toUpperCase()}</div>
    <SourceLine b={b} source={b.source} nature="source" />
  </Cam>;
};

export const FriseBeat: React.FC<{ b: B<"frise"> }> = ({ b }) => {
  const { s } = useSec(); const n = b.points.length, x0 = 220, x1 = 1700, step = (x1 - x0) / Math.max(1, n - 1), line = prog(s, b.t0, Math.min(1.2, (b.t1 - b.t0) * 0.5), Easing.inOut(Easing.cubic));
  return <Cam keys={[{ t: b.t0, x: 960, y: 540, z: 1.0 }, { t: b.t1, x: 1010, y: 540, z: 1.04 }]}>
    <Room lieu="studio" />
    <div style={{ position: "absolute", left: x0, top: 560, width: (x1 - x0) * line, height: 10, background: GOLD, borderRadius: 5, boxShadow: "0 0 24px rgba(255,194,61,0.7)" }} />
    {b.points.map((p, i) => { const t = b.t0 + 0.2 + (i / n) * (b.t1 - b.t0) * 0.75, q = prog(s, t, 0.35, Easing.out(Easing.back(2))), x = n === 1 ? 960 : x0 + i * step, up = i % 2 === 0;
      return <React.Fragment key={i}>
        <div style={{ position: "absolute", left: x - 22, top: 543, width: 44, height: 44, borderRadius: 22, background: "#fff", border: `7px solid ${INK}`, transform: `scale(${q})` }} />
        <div style={{ position: "absolute", left: x - 200, width: 400, top: up ? 400 : 620, textAlign: "center", opacity: q }}>
          <div style={{ fontFamily: ANTON, fontSize: 70, color: GOLD, lineHeight: 1 }}>{p.annee}</div>
          <div style={{ fontFamily: S.hand, fontWeight: 700, fontSize: 38, color: "#fff", lineHeight: 1.1 }}>{p.label}</div>
        </div></React.Fragment>; })}
    <Legende b={b} />
  </Cam>;
};

export const ListeBeat: React.FC<{ b: B<"liste"> }> = ({ b }) => {
  const { s } = useSec(); const n = b.items.length;
  return <Cam keys={push(b, 1.0, 1.04)}>
    <Room lieu="studio" />
    <div style={{ position: "absolute", left: 220, top: 120, width: 1600, whiteSpace: "nowrap", fontFamily: ANTON, fontSize: 84, color: "#fff", opacity: prog(s, b.t0, 0.3) }}>{b.titre.toUpperCase()}</div>
    {b.items.map((it, i) => { const t = b.t0 + 0.4 + (i / n) * (b.t1 - b.t0) * 0.7, q = prog(s, t, 0.4, Easing.out(Easing.back(1.6)));
      return <div key={i} style={{ position: "absolute", left: 230, top: 290 + i * 150, display: "flex", alignItems: "center", gap: 34, opacity: q, transform: `translateX(${(1 - q) * -200}px)` }}>
        <svg width={86} height={86}><circle cx={43} cy={43} r={36} fill={GOLD} stroke={INK} strokeWidth={6} /><text x={43} y={58} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill={INK}>{i + 1}</text></svg>
        <div style={{ fontFamily: S.hand, fontWeight: 700, fontSize: 62, color: "#fff", whiteSpace: "nowrap", textShadow: "0 4px 10px #000" }}>{it}</div></div>; })}
  </Cam>;
};

/** carte de chapitre : fond noir, « CHAPITRE n » doré, titre en Anton blanc, trait doré qui se dessine */
export const ChapterCard: React.FC<{ c: Chapter }> = ({ c }) => {
  const { s } = useSec(); const a = prog(s, c.t0, 0.35), out = 1 - prog(s, c.t1 - 0.3, 0.3), line = prog(s, c.t0 + 0.3, 0.6, Easing.inOut(Easing.cubic));
  return <div style={{ position: "absolute", inset: 0, background: "#050403", opacity: Math.min(a, out) }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", fontFamily: S.bold, fontWeight: 900, fontSize: 38, letterSpacing: "0.3em", color: GOLD }}>CHAPITRE {c.n}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center", fontFamily: ANTON, fontSize: 130, color: "#fff", transform: `scale(${0.92 + 0.08 * a})` }}>{c.titre.toUpperCase()}</div>
    <div style={{ position: "absolute", left: 960 - 300 * line, top: 600, width: 600 * line, height: 8, background: GOLD, borderRadius: 4 }} />
    <svg width={1920} height={1080} style={{ position: "absolute" }}><Sparkle x={960 + 300 * line} y={604} t={c.t0 + 0.8} size={40} color={GOLD} /></svg>
  </div>;
};

/** carte de fin : le nom de la chaîne, blanc + or (jamais d'« abonne-toi ») */
export const EndCard: React.FC<{ t: number; total: number }> = ({ t, total }) => {
  const { s } = useSec(); if (s < t) return null; const a = prog(s, t, 0.4), sc = interpolate(s, [t, t + 0.15, t + 0.35], [0.4, 1.08, 1], clamp);
  return <div style={{ position: "absolute", inset: 0, background: `rgba(5,4,3,${0.97 * a})` }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: ANTON, fontSize: 150, transform: `scale(${sc})`, textShadow: "8px 8px 0 #000" }}>
      <span style={{ color: "#fff" }}>LE FRIC </span><span style={{ color: GOLD }}>EN CLAIR</span></div>
    <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(s, [total - 0.5, total], [0, 1], clamp) }} />
  </div>;
};
