// Story « Le Fric en Clair » : ce que tools/timeline.py écrit dans public/video/story.json et que FricLong rend.
// Tout est en secondes (t0 / t1 = début / fin de la phrase dans la voix).
export type Nature = "source" | "calcul" | "exemple";
export type Role = "moi" | "banquier" | "escroc" | "client" | "investisseur" | "policier" | "patron" | "journaliste" | "juge" | "employe";
export type Geste = "idle" | "point" | "shrug" | "headGrab" | "holdLook" | "leanIn" | "slump" | "recoil" | "deskRest";
export type Objet = "aucun" | "piece" | "billet" | "liasse" | "telephone" | "sac" | "document" | "graphique" | "cle";
export type Lieu = "bureau" | "banque" | "bourse" | "rue" | "maison" | "tribunal" | "usine" | "studio";
export type ExprName = "neutral" | "happy" | "laugh" | "shock" | "sad" | "smirk" | "worried" | "angry" | "focused";

export type Perso = { role: Role; nom?: string; expr?: ExprName; geste?: Geste; objet?: Objet };
type Base = { id: string; t0: number; t1: number; chap: number; text: string; legende?: string };
export type Beat = Base & (
  | { type: "perso"; lieu?: Lieu; a: Perso; b?: Perso }
  | { type: "chiffre"; valeur: number; prefixe?: string; suffixe?: string; decimales?: number; label?: string; nature?: Nature; source?: string; reaction?: ExprName }
  | { type: "barres"; titre?: string; valeurs: number[]; etiquettes: string[]; suffixe?: string; nature?: Nature; source?: string }
  | { type: "compare"; a: { label: string; valeur: number }; b: { label: string; valeur: number }; suffixe?: string; nature?: Nature; source?: string }
  | { type: "citation"; citation: string; auteur: string; source?: string }
  | { type: "frise"; points: { annee: string; label: string }[] }
  | { type: "liste"; titre: string; items: string[] }
);
export type Chapter = { n: number; titre: string; t0: number; t1: number };
export type Story = { title: string; total: number; audio?: string; chapters: Chapter[]; beats: Beat[] };
