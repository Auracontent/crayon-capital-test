// Vidéo longue « Le Fric en Clair » (16:9, 30 i/s) rendue depuis public/video/story.json (écrit par tools/timeline.py).
// Seuls le plan en cours et ses voisins sont montés : une vidéo de 15 min reste aussi légère qu'un plan.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Finish, Shot, useSec } from "../styles/stickstory/core";
import { BarresBeat, ChapterCard, ChiffreBeat, CitationBeat, CompareBeat, EndCard, FriseBeat, ListeBeat, PersoBeat } from "./beats";
import { Beat, Story } from "./types";

const kindOf = (b: Beat) => (b.type === "perso" ? "perso:" + (b.lieu ?? "bureau") : b.type);

const BeatView: React.FC<{ b: Beat }> = ({ b }) => {
  switch (b.type) {
    case "perso": return <PersoBeat b={b} />;
    case "chiffre": return <ChiffreBeat b={b} />;
    case "barres": return <BarresBeat b={b} />;
    case "compare": return <CompareBeat b={b} />;
    case "citation": return <CitationBeat b={b} />;
    case "frise": return <FriseBeat b={b} />;
    case "liste": return <ListeBeat b={b} />;
  }
};

export const FricLong: React.FC<{ story: Story }> = ({ story }) => {
  const { s } = useSec(); const B = story.beats;
  // the shot shown at time s: the last beat that has started (a beat holds until the next one starts, so pauses never go black)
  let i = 0; for (let k = 0; k < B.length; k++) if (B[k].t0 - 0.3 <= s) i = k;
  const end = B.length ? B[B.length - 1].t1 : 0;
  const near = [i - 1, i, i + 1].filter((k) => k >= 0 && k < B.length);
  return <AbsoluteFill style={{ background: "#050403" }}>
    {near.map((k) => { const b = B[k], prev = B[k - 1], next = B[k + 1];
      const a = k === 0 ? 0 : b.t0, z = next ? next.t0 : story.total + 1;
      const inTr = !prev ? "cut" : kindOf(prev) === kindOf(b) ? "cut" : prev.chap !== b.chap ? "cut" : "whip";
      const outTr = !next ? "cut" : kindOf(next) === kindOf(b) ? "cut" : next.chap !== b.chap ? "cut" : "whip";
      return <Shot key={b.id} id={b.id} a={a} b={z} inTr={inTr} outTr={outTr} dir={k % 2 ? 1 : -1}><BeatView b={b} /></Shot>; })}
    {story.chapters.filter((c) => s >= c.t0 - 0.1 && s <= c.t1 + 0.1).map((c) => <ChapterCard key={c.n} c={c} />)}
    <Finish />
    <EndCard t={end + 0.2} total={story.total} />
    {story.audio && <Audio src={staticFile(story.audio)} />}
  </AbsoluteFill>;
};
