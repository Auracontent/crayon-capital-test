import React from "react";
import { Composition } from "remotion";
import { FricLong } from "./fric/FricLong";
import { Story } from "./fric/types";

// La vidéo lit l'histoire passée en props (npx remotion render FricLong out.mp4 --props=public/video/story.json) ;
// sa durée vient de story.total (+ rien : la carte de fin est dans la durée).
const DEMO: Story = { title: "démo", total: 3, chapters: [], beats: [{ id: "b0", t0: 0, t1: 3, chap: 0, text: "", type: "chiffre", valeur: 1000, suffixe: " €", label: "démo", nature: "exemple" }] };

export const Root: React.FC = () => <>
  <Composition id="FricLong" component={FricLong as any} width={1920} height={1080} fps={30} durationInFrames={90} defaultProps={{ story: DEMO }}
    calculateMetadata={async ({ props }) => ({ durationInFrames: Math.max(30, Math.ceil(((props as any).story?.total ?? 3) * 30)) })} />
</>;
