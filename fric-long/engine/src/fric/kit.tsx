// Kit visuel « Le Fric en Clair » : couleurs, rôles (personnages génériques, jamais le visage d'une vraie personne),
// objets tenus en main, lieux peints en couches (aplats + dégradés, noir / blanc / or).
import React from "react";
import "@fontsource/anton/400.css";
import { Look2 } from "../styles/stickstory/rig2";
import { S, useSec } from "../styles/stickstory/core";
import { Particles } from "../styles/stickstory/fx";
import { Lieu, Objet, Role } from "./types";

export const GOLD = "#ffc23d", GOLD_D = "#b8860b", INK = "#17110d", ANTON = "Anton, Impact, sans-serif";

const W3 = (a: string, b: string, c: string): [string, string, string] => [a, b, c];
const SKIN: [string, string, string] = ["#ffffff", "#f1f1f4", "#c9c9d2"];   // la chaîne : visages blancs comme le bonhomme du logo
export const LOOKS: Record<Role, Look2> = {
  moi: { hair: "bald", hairColor: INK, hairLight: INK, hoodie: W3("#ffffff", "#d9d9de", "#ffffff"), outfit: "tshirt", skin: SKIN, brow: INK },
  banquier: { hair: "side", hairColor: "#3a2a1e", hairLight: "#6a4a32", hoodie: W3("#1f2a44", "#141c30", "#2c3a5c"), outfit: "suit", tie: GOLD, skin: SKIN, brow: INK },
  escroc: { hair: "swoop", hairColor: "#1a1410", hairLight: "#4a3a2a", glasses: "sun", hoodie: W3("#2a2a2e", "#18181c", "#3a3a40"), outfit: "suit", tie: "#b3261e", skin: SKIN, brow: INK },
  client: { hair: "bob", hairColor: "#7a4a22", hairLight: "#a8703a", hoodie: W3("#3f9ad8", "#2a6a9a", "#6ab8e8"), outfit: "hoodie", skin: SKIN, brow: INK },
  investisseur: { hair: "spiky", hairColor: "#2a2018", hairLight: "#5a4430", glasses: "rect", hoodie: W3("#6a4a8a", "#4a3266", "#8a6aaa"), outfit: "jacket", skin: SKIN, brow: INK },
  policier: { hair: "side", hairColor: "#1a1410", hairLight: "#3a2a20", hoodie: W3("#22346a", "#16224a", "#33488a"), outfit: "jacket", skin: SKIN, brow: INK, mustache: true },
  patron: { hair: "bald", hairColor: "#888", hairLight: "#aaa", hoodie: W3("#4a4a52", "#32323a", "#62626c"), outfit: "suit", tie: GOLD, skin: SKIN, brow: INK, mustache: true, wrinkles: true },
  journaliste: { hair: "bob", hairColor: "#c8902a", hairLight: "#e8b84a", glasses: "round", hoodie: W3("#d8573a", "#a83a22", "#f07a5a"), outfit: "jacket", skin: SKIN, brow: INK },
  juge: { hair: "side", hairColor: "#e8e8e8", hairLight: "#ffffff", hoodie: W3("#1a1a1e", "#0e0e12", "#2a2a30"), outfit: "suit", tie: "#ffffff", skin: SKIN, brow: "#999", wrinkles: true },
  employe: { hair: "spiky", hairColor: "#4a3a2a", hairLight: "#7a6048", hoodie: W3("#2f9a6a", "#1f6a48", "#4fc08a"), outfit: "tshirt", skin: SKIN, brow: INK },
};

/** objet tenu en main (dessiné dans le repère de la main du personnage) */
export const Prop: React.FC<{ o?: Objet }> = ({ o }) => {
  const { s } = useSec();
  switch (o) {
    case "piece": return <g transform={`translate(0,-36) scale(${Math.cos(s * 3)},1)`}><circle r={30} fill={GOLD} stroke={INK} strokeWidth={5} /><circle r={22} fill="none" stroke={GOLD_D} strokeWidth={4} /><text y={11} textAnchor="middle" fontFamily={ANTON} fontSize={32} fill={GOLD_D}>€</text></g>;
    case "billet": return <g transform="translate(-6,-46) rotate(-10)"><rect x={-44} y={-22} width={88} height={44} rx={5} fill="#a8d08a" stroke={INK} strokeWidth={4} /><circle r={13} fill="#7cb85a" stroke={INK} strokeWidth={3} /><text y={6} textAnchor="middle" fontFamily={ANTON} fontSize={16} fill={INK}>€</text></g>;
    case "liasse": return <g transform="translate(-6,-50) rotate(-8)">{[0, 1, 2].map((k) => <rect key={k} x={-46 + k * 3} y={-20 - k * 7} width={92} height={40} rx={4} fill={["#8fbf72", "#a8d08a", "#b9d9a0"][k]} stroke={INK} strokeWidth={3.5} />)}<rect x={-8} y={-38} width={16} height={46} fill={GOLD} stroke={INK} strokeWidth={3} /></g>;
    case "telephone": return <g transform="translate(-4,-64) rotate(-10)"><rect x={-30} y={-54} width={60} height={108} rx={10} fill={INK} /><rect x={-24} y={-46} width={48} height={88} rx={5} fill="#1d2030" /><path d="M-16,20 L-6,6 L4,14 L18,-12" stroke={GOLD} strokeWidth={5} fill="none" /></g>;
    case "sac": return <g transform="translate(0,-60)"><path d="M-40,40 Q-52,-10 -18,-30 L-24,-44 L24,-44 L18,-30 Q52,-10 40,40 Z" fill="#c8a468" stroke={INK} strokeWidth={5} /><text y={22} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill={GOLD_D}>€</text></g>;
    case "document": return <g transform="translate(-4,-66) rotate(-6)"><rect x={-36} y={-48} width={72} height={96} rx={4} fill="#f4efe0" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3, 4].map((k) => <rect key={k} x={-24} y={-32 + k * 15} width={k === 4 ? 26 : 48} height={5} fill="#b9ae94" />)}</g>;
    case "graphique": return <g transform="translate(-4,-66)"><rect x={-46} y={-40} width={92} height={80} rx={6} fill="#14141a" stroke={INK} strokeWidth={4} /><path d="M-34,24 L-12,6 L6,14 L34,-24" stroke={GOLD} strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
    case "cle": return <g transform="translate(0,-50) rotate(-30)"><circle r={18} fill="none" stroke={GOLD} strokeWidth={9} /><rect x={14} y={-5} width={50} height={10} fill={GOLD} stroke={INK} strokeWidth={2} /><rect x={48} y={5} width={8} height={12} fill={GOLD} /></g>;
    default: return null;
  }
};

const fill = (style: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...style });
const Windows: React.FC<{ x: number; y: number; w: number; h: number; col?: string }> = ({ x, y, w, h, col = "#ffd36b" }) => (
  <div style={fill({ left: x, top: y, width: w, height: h, borderRadius: 10, border: "10px solid #1b1710", background: "linear-gradient(#0a1230, #1a2450)", overflow: "hidden" })}>
    {Array.from({ length: Math.round(w / 22) }, (_, i) => <div key={i} style={fill({ left: (i * 47) % (w - 20) + 6, top: h * 0.35 + ((i * 37) % (h * 0.55)), width: 12, height: 16, background: i % 3 ? col : "#3a4470", opacity: 0.85 })} />)}
  </div>);

/** décor peint par lieu : mur, sol, éléments du lieu, halo doré, poussière lumineuse */
export const Room: React.FC<{ lieu?: Lieu }> = ({ lieu = "bureau" }) => {
  const wall: Record<Lieu, string> = {
    bureau: "radial-gradient(ellipse at 45% 40%, #2a2210 0%, #0d0b06 60%, #050403 100%)",
    banque: "linear-gradient(#24201a, #120f0a)", bourse: "radial-gradient(ellipse at 50% 30%, #0e2030 0%, #060a12 70%)",
    rue: "linear-gradient(#0a0e24 0%, #1a1e3a 60%, #24203a 100%)", maison: "radial-gradient(ellipse at 40% 40%, #3a2818 0%, #140c06 75%)",
    tribunal: "linear-gradient(#2a1a10, #120a06)", usine: "linear-gradient(#1c1e22, #0c0d10)", studio: "radial-gradient(ellipse at 50% 20%, #3a2c0c 0%, #120d04 55%, #040302 100%)",
  };
  const floor: Record<Lieu, string> = {
    bureau: "linear-gradient(#2b2112, #120e07)", banque: "repeating-linear-gradient(90deg, #d8ccb0 0 120px, #c8bc9e 120px 240px)", bourse: "linear-gradient(#0c1420, #05080e)",
    rue: "linear-gradient(#2a2a30, #121216)", maison: "repeating-linear-gradient(90deg, #6a4424 0 90px, #5a381c 90px 180px)", tribunal: "linear-gradient(#4a2a16, #24140a)",
    usine: "linear-gradient(#3a3c40, #1c1d20)", studio: "linear-gradient(#1a1408, #080602)",
  };
  return <>
    <div style={fill({ left: -300, top: -200, width: 2520, height: 1480, background: wall[lieu] })} />
    {lieu === "bureau" && <><Windows x={1260} y={170} w={430} h={300} />
      <div style={fill({ left: 160, top: 250, width: 520, height: 16, background: "#3a2a14", boxShadow: "0 6px 0 #1b1309" })} />
      {["#e8e2d0", "#f4efe0", "#d8d0bc", "#efe8d4"].map((c, i) => <div key={i} style={fill({ left: 190 + i * 110, top: 170 - (i % 2) * 14, width: 80, height: 82 + (i % 2) * 14, background: c, border: `4px solid ${INK}`, transform: `rotate(${(i - 1.5) * 4}deg)` })} />)}</>}
    {lieu === "banque" && <>{[180, 520, 1360, 1700].map((x) => <div key={x} style={fill({ left: x, top: 60, width: 90, height: 720, background: "linear-gradient(90deg, #cfc4a8, #f4ecd4 40%, #b8ad92)", border: `5px solid ${INK}` })} />)}
      <div style={fill({ left: 760, top: 200, width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(#8a8a92, #4a4a52)", border: `12px solid ${INK}`, boxShadow: `inset 0 0 0 26px #6a6a72` })} />
      <div style={fill({ left: 0, top: 40, width: 1920, height: 40, background: GOLD_D, borderBottom: `5px solid ${INK}` })} /></>}
    {lieu === "bourse" && <>{[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <div key={r + "_" + c} style={fill({ left: 140 + c * 430, top: 70 + r * 210, width: 400, height: 180, background: "#05070c", border: "6px solid #22262e", overflow: "hidden" })}>
        <svg width={400} height={180}><path d={`M0,${120 - r * 10} ${Array.from({ length: 10 }, (_, i) => `L${i * 44},${90 + Math.sin(i * 1.7 + r + c * 2) * 50 * ((r + c) % 2 ? 1 : -1)}`).join(" ")}`} stroke={(r + c) % 2 ? "#3ad27a" : "#e2483a"} strokeWidth={6} fill="none" /></svg></div>))}</>}
    {lieu === "rue" && <>{[[60, 260, 300], [380, 180, 260], [660, 300, 340], [1020, 220, 280], [1320, 150, 330], [1670, 280, 300]].map(([x, top, w], i) => <div key={i} style={fill({ left: x, top, width: w, height: 900, background: ["#1e2240", "#262a4a", "#1a1e38"][i % 3], border: `5px solid ${INK}` })}>
        {Array.from({ length: 14 }, (_, k) => <div key={k} style={fill({ left: 20 + (k % 3) * (w / 3.4), top: 30 + Math.floor(k / 3) * 90, width: w / 5, height: 50, background: (k * 7 + i) % 3 ? "#ffd36b" : "#2a2f55" })} />)}</div>)}
      <div style={fill({ left: 1500, top: 380, width: 16, height: 420, background: "#2a2a30" })} /><div style={fill({ left: 1470, top: 350, width: 76, height: 40, borderRadius: 10, background: "#ffe8a0", boxShadow: "0 0 60px #ffd36b" })} /></>}
    {lieu === "maison" && <><Windows x={1280} y={150} w={380} h={320} col="#ffe3a0" />
      <div style={fill({ left: 120, top: 520, width: 620, height: 220, borderRadius: "40px 40px 10px 10px", background: "#8a3a2a", border: `6px solid ${INK}` })} />
      <div style={fill({ left: 260, top: 120, width: 300, height: 220, background: "#e8d8b0", border: `10px solid #6a4424` })} /></>}
    {lieu === "tribunal" && <>{Array.from({ length: 9 }, (_, i) => <div key={i} style={fill({ left: i * 220, top: 0, width: 200, height: 780, background: "linear-gradient(90deg, #5a3420, #7a4a2a 50%, #5a3420)", border: `4px solid ${INK}` })} />)}
      <div style={fill({ left: 640, top: 240, width: 640, height: 120, background: GOLD_D, border: `6px solid ${INK}`, textAlign: "center", fontFamily: ANTON, fontSize: 70, color: INK, lineHeight: "120px" })}>TRIBUNAL</div></>}
    {lieu === "usine" && <>{[200, 700, 1200].map((x) => <div key={x} style={fill({ left: x, top: 220, width: 380, height: 420, background: "#3a3c44", border: `6px solid ${INK}` })}><div style={fill({ left: 30, top: 40, width: 320, height: 60, background: GOLD, opacity: 0.8 })} /></div>)}</>}
    {lieu === "studio" && <div style={fill({ left: -300, top: 400, width: 2520, height: 900, transform: "perspective(900px) rotateX(62deg)", background: "repeating-linear-gradient(0deg, rgba(255,194,61,0.18) 0 2px, transparent 2px 110px), repeating-linear-gradient(90deg, rgba(255,194,61,0.18) 0 2px, transparent 2px 110px)" })} />}
    {lieu !== "studio" && <div style={fill({ left: -300, top: 780, width: 2520, height: 500, background: floor[lieu], borderTop: `6px solid ${INK}` })} />}
    <div style={fill({ left: 460, top: 260, width: 1000, height: 700, background: "radial-gradient(ellipse, rgba(255,194,61,0.14), rgba(255,194,61,0) 65%)", mixBlendMode: "screen" })} />
    <svg width={1920} height={1080} style={{ position: "absolute" }}><Particles w={1920} h={1080} n={24} color="rgba(255,194,61,0.3)" seed={lieu} rise={18} /></svg>
  </>;
};

export const natureLabel = (n?: string) => (n === "calcul" ? "CALCUL" : n === "exemple" ? "EXEMPLE" : "SOURCE");
export { S };
