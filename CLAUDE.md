# Le Fric en Clair : guide du dépôt

Chaîne YouTube française : la finance et l'argent expliqués **sans langue de bois**, en tutoyant le spectateur. Mascotte : un bonhomme blanc
(grosse tête ronde, corps plein), charte **noir / blanc / or**, titres en Anton, légendes manuscrites.

## Deux projets dans ce dépôt
- `fric-long/` (**par défaut**, 30/11/2026) : vidéos **longues** 16:9 (5 à 20 min) sur des histoires financières, moteur Remotion du pack
  StickStory adapté à la chaîne. Tout est automatique : workflow **« Vidéo longue (Le Fric en Clair) »** (`.github/workflows/video-longue.yml`).
- `crayon-capital-explainer/` : l'ancien moteur style « crayon » (Canvas2D). Gardé pour mémoire, plus utilisé.

## Règles de contenu (toujours)
- Tout en français, tutoiement, phrases courtes, nombres écrits en lettres dans le texte lu.
- **Chaque chiffre a sa nature** : `source` (média ou institution + date), `calcul` (le calcul est montré) ou `exemple` (montant fictif dit comme tel).
- **Jamais** de conseil d'investissement, d'ordre d'achat ou de vente, ni de produit financier recommandé. Jamais d'« abonne-toi ».
- Personnes réelles : seulement ce que disent les sources ; un fait contesté se dit avec prudence ; pas de diffamation. Elles apparaissent
  comme des **rôles génériques** (`banquier`, `escroc`, `patron`...) avec leur nom en étiquette, jamais avec leur visage.
- Ne jamais copier le script, les personnages ou les visuels d'une autre chaîne.

## Fabriquer une vidéo longue (`fric-long/`)
1. `tools/ecrire.py "<sujet>" videos/<slug> --minutes 10` : recherche Google via Gemini (`recherche.md`), puis script + storyboard (`story.json`, `script.md`).
   Le storyboard = chapitres -> plans ; chaque plan = 1 ou 2 phrases + un modèle visuel : `perso` (personnages qui jouent la phrase dans un lieu :
   bureau, banque, bourse, rue, maison, tribunal, usine, studio), `chiffre`, `barres` (graphique 3D), `compare`, `citation`, `frise`, `liste`.
   On peut corriger `story.json` à la main avant la voix.
2. `tools/voix.py videos/<slug>` : Gemini TTS (voix Charon par défaut), un fichier par chapitre dans `work/`.
3. `tools/timeline.py videos/<slug>` : calage des plans sur la voix (faster-whisper, sinon prorata), cartes de chapitre, bruitages discrets,
   mix à -16 LUFS -> `engine/public/video/props.json` + `mix.wav`.
4. Rendu : `cd engine && npx remotion render FricLong out.mp4 --props=public/video/props.json` (le workflow coupe en 8 morceaux parallèles).
5. Avant de publier : relire `script.md` et `recherche.md` (chiffres, noms, dates) et regarder la planche du workflow.
Modèles visuels : `engine/src/fric/beats.tsx` ; personnages, objets et lieux : `engine/src/fric/kit.tsx` ; composants du pack : `engine/src/styles/stickstory/`.
