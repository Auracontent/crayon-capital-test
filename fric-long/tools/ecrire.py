#!/usr/bin/env python3
"""Recherche + script + storyboard d'une vidéo longue « Le Fric en Clair », avec Gemini (clé GEMINI_API_KEY).

usage : python3 tools/ecrire.py "<sujet>" videos/<slug> [--minutes 10]
Écrit dans videos/<slug>/ :
  recherche.md  le dossier de faits (avec liens), fait par Gemini avec la recherche Google
  story.json    le storyboard : chapitres -> plans (texte dit + modèle visuel), lu par tools/voix.py et tools/timeline.py
  script.md     le texte à lire, chapitre par chapitre (pour relecture humaine)
Règles de la chaîne (aussi dans le prompt) : tutoiement, « sans langue de bois », chiffres sourcés (source / calcul / exemple),
aucun produit financier recommandé, aucun ordre d'achat ou de vente, jamais « abonne-toi », personnes réelles = faits sourcés seulement.
"""
import json, os, re, sys, urllib.request

MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.8-flash")
KEY = os.environ.get("GEMINI_API_KEY")
TYPES = {"perso", "chiffre", "barres", "compare", "citation", "frise", "liste"}
ROLES = ["moi", "banquier", "escroc", "client", "investisseur", "policier", "patron", "journaliste", "juge", "employe"]
GESTES = ["idle", "point", "shrug", "headGrab", "holdLook", "leanIn", "slump", "recoil", "deskRest"]
OBJETS = ["aucun", "piece", "billet", "liasse", "telephone", "sac", "document", "graphique", "cle"]
LIEUX = ["bureau", "banque", "bourse", "rue", "maison", "tribunal", "usine"]
EXPRS = ["neutral", "happy", "laugh", "shock", "sad", "smirk", "worried", "angry", "focused"]


def gemini(prompt, tools=None, json_out=False, temperature=0.7):
    body = {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"temperature": temperature}}
    if tools: body["tools"] = tools
    if json_out: body["generationConfig"]["responseMimeType"] = "application/json"
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
                                 data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": KEY})
    with urllib.request.urlopen(req, timeout=600) as r: res = json.load(r)
    cand = res["candidates"][0]
    text = "".join(p.get("text", "") for p in cand["content"]["parts"])
    links = [c["web"]["uri"] + " — " + c["web"].get("title", "") for c in cand.get("groundingMetadata", {}).get("groundingChunks", []) if "web" in c]
    return text, links


RECHERCHE = """Tu prépares une vidéo YouTube documentaire de {minutes} minutes en français sur : « {sujet} ».
Fais une vraie recherche et rédige un DOSSIER DE FAITS (pas le script) :
- résumé en 5 lignes ; frise datée des événements ; personnes clés (rôle, ce qu'elles ont fait, d'après les sources) ;
- tous les chiffres utiles (montants, pourcentages, durées), chacun avec sa source (nom du média ou de l'institution + date) ;
- les points contestés (donne les deux versions) ; ce qui reste une légende ou une rumeur (à ne pas présenter comme un fait) ;
- 3 à 5 mécanismes à expliquer simplement (comment ça marche, avec un exemple de la vie courante).
Sources sérieuses de préférence : institutions (AMF, BCE, Banque de France, SEC, tribunaux), grands médias, livres. Pas d'invention."""

SCRIPT = """Tu es le scénariste de la chaîne YouTube « Le Fric en Clair » : la finance et l'argent expliqués sans langue de bois,
en tutoyant le spectateur, comme un ami qui raconte une histoire incroyable mais vraie. Mascotte : un bonhomme blanc (rôle « moi »).

Sujet : « {sujet} ». Durée visée : {minutes} minutes, soit {mots} mots parlés (± 5 %), en {chap} chapitres.
Utilise UNIQUEMENT les faits du dossier ci-dessous. Un fait contesté se dit avec prudence (« selon… », « on estime… »). Pas d'invention.

STRUCTURE
- Accroche (premier chapitre court, ~20 s) : la scène la plus forte ou une contradiction, sans contexte ni date.
- Puis chapitres : l'origine, la montée, le mécanisme expliqué simplement (avec une comparaison de la vie courante), les signaux ignorés,
  l'effondrement, les conséquences, et une fin qui relie à aujourd'hui avec une dernière phrase marquante (pas de morale, pas d'« abonne-toi »).
- Relance l'attention toutes les 60-90 s (« Et ce n'était pas le pire. »).
RÈGLES : tutoiement ; phrases de 8 à 18 mots ; nombres ÉCRITS EN LETTRES dans « texte » (c'est ce que la voix lit) ; jamais de conseil
d'investissement, jamais d'ordre d'achat/vente, aucun produit financier recommandé ; personnes réelles : seulement ce que disent les sources.

STORYBOARD : chaque chapitre est une liste de PLANS ; un plan = 1 ou 2 phrases du texte (5 à 12 secondes de voix) + un visuel :
- "perso" : des personnages JOUENT la phrase. "lieu" parmi {lieux}. "a" (et "b" optionnel) = {{"role": un de {roles}, "nom": nom affiché si
  c'est une vraie personne ou un rôle précis, "expr": une de {exprs}, "geste": un de {gestes}, "objet": un de {objets}}}.
  Le rôle « moi » est le narrateur-bonhomme : il réagit, explique, compte, s'étonne.
- "chiffre" : un nombre qui claque : "valeur" (nombre), "prefixe", "suffixe" (ex. " Md$", " %", " €"), "decimales", "label" (≤ 6 mots),
  "nature" ("source" | "calcul" | "exemple"), "source" (média + date, ou le calcul), "reaction" (une expr).
- "barres" : graphique 3D : "titre", "valeurs" (2 à 8 nombres), "etiquettes" (mêmes nombre, ≤ 2 mots), "suffixe", "nature", "source".
- "compare" : "a": {{"label","valeur"}}, "b": {{"label","valeur"}}, "suffixe", "nature", "source".
- "citation" : "citation" (vraie citation sourcée, ≤ 25 mots), "auteur", "source".
- "frise" : "points": [{{"annee","label"}}] (2 à 5).
- "liste" : "titre", "items" (3 ou 4, ≤ 6 mots chacun).
Chaque plan peut avoir "legende" (≤ 7 mots, manuscrite en haut de l'écran). Répartition : ~55 % perso, ~20 % chiffre, ~25 % le reste.
Deux plans « perso » qui se suivent changent de geste ou d'expression ; change de lieu quand l'histoire change de lieu.

RÉPONDS EN JSON, rien d'autre :
{{"titre": "titre YouTube ≤ 60 caractères", "description": "2-3 phrases", "chapitres": [{{"titre": "≤ 4 mots", "plans": [{{"texte": "...", "type": "perso", ...}}]}}]}}

DOSSIER DE FAITS :
{dossier}"""


def clean_story(raw):
    """keep only what the engine understands; fill safe defaults"""
    ch_out = []
    for c in raw.get("chapitres", []):
        plans = []
        for p in c.get("plans", []):
            t = (p.get("texte") or "").strip()
            if not t: continue
            ty = p.get("type") if p.get("type") in TYPES else "perso"
            q = {"text": t, "type": ty}
            if p.get("legende"): q["legende"] = str(p["legende"])[:60]
            pick = lambda v, opts, d: v if v in opts else d
            if ty == "perso":
                q["lieu"] = pick(p.get("lieu"), LIEUX, "bureau")
                for k in ("a", "b"):
                    a = p.get(k)
                    if isinstance(a, dict):
                        q[k] = {"role": pick(a.get("role"), ROLES, "moi"), "expr": pick(a.get("expr"), EXPRS, "neutral"),
                                "geste": pick(a.get("geste"), GESTES, "idle"), "objet": pick(a.get("objet"), OBJETS, "aucun")}
                        if a.get("nom"): q[k]["nom"] = str(a["nom"])[:28]
                q.setdefault("a", {"role": "moi", "expr": "focused", "geste": "point", "objet": "aucun"})
            elif ty == "chiffre":
                try: q["valeur"] = float(p.get("valeur"))
                except Exception: q.update(type="perso", lieu="bureau", a={"role": "moi", "expr": "focused", "geste": "point", "objet": "aucun"}); plans.append(q); continue
                for k in ("prefixe", "suffixe", "label", "source"):
                    if p.get(k): q[k] = str(p[k])
                q["decimales"] = int(p.get("decimales") or 0); q["nature"] = pick(p.get("nature"), ["source", "calcul", "exemple"], "source")
                q["reaction"] = pick(p.get("reaction"), EXPRS, "shock")
            elif ty == "barres":
                v = [float(x) for x in p.get("valeurs", []) if isinstance(x, (int, float))][:8]; e = [str(x) for x in p.get("etiquettes", [])][:len(v)]
                if len(v) < 2: q.update(type="perso", lieu="bureau", a={"role": "moi", "expr": "focused", "geste": "point", "objet": "graphique"}); plans.append(q); continue
                q.update(valeurs=v, etiquettes=e + [""] * (len(v) - len(e)), titre=str(p.get("titre", "")), suffixe=str(p.get("suffixe", "")),
                         nature=pick(p.get("nature"), ["source", "calcul", "exemple"], "source"), source=str(p.get("source", "")))
            elif ty == "compare":
                try: q.update(a={"label": str(p["a"]["label"]), "valeur": float(p["a"]["valeur"])}, b={"label": str(p["b"]["label"]), "valeur": float(p["b"]["valeur"])})
                except Exception: q.update(type="perso", lieu="bureau", a={"role": "moi", "expr": "focused", "geste": "shrug", "objet": "aucun"}); plans.append(q); continue
                q.update(suffixe=str(p.get("suffixe", "")), nature=pick(p.get("nature"), ["source", "calcul", "exemple"], "source"), source=str(p.get("source", "")))
            elif ty == "citation":
                q.update(citation=str(p.get("citation", t))[:220], auteur=str(p.get("auteur", "")), source=str(p.get("source", "")))
            elif ty == "frise":
                pts = [{"annee": str(x.get("annee", "")), "label": str(x.get("label", ""))[:30]} for x in p.get("points", []) if isinstance(x, dict)][:5]
                if not pts: q.update(type="perso", lieu="bureau", a={"role": "moi", "expr": "focused", "geste": "point", "objet": "document"}); plans.append(q); continue
                q["points"] = pts
            elif ty == "liste":
                q.update(titre=str(p.get("titre", ""))[:40], items=[str(x)[:40] for x in p.get("items", [])][:4] or ["…"])
            plans.append(q)
        if plans: ch_out.append({"titre": str(c.get("titre", ""))[:40], "plans": plans})
    return {"titre": raw.get("titre", ""), "description": raw.get("description", ""), "chapitres": ch_out}


def main():
    if len(sys.argv) < 3: sys.exit(__doc__)
    if not KEY: sys.exit("GEMINI_API_KEY manquant")
    sujet, out = sys.argv[1], sys.argv[2]
    minutes = float(sys.argv[sys.argv.index("--minutes") + 1]) if "--minutes" in sys.argv else 10
    os.makedirs(out, exist_ok=True)
    dossier, links = gemini(RECHERCHE.format(sujet=sujet, minutes=minutes), tools=[{"google_search": {}}], temperature=0.3)
    open(os.path.join(out, "recherche.md"), "w", encoding="utf-8").write(f"# Dossier : {sujet}\n\n{dossier}\n\n## Liens consultés\n" + "\n".join(f"- {l}" for l in links) + "\n")
    mots, chap = int(minutes * 150), max(4, min(8, round(minutes / 2) + 2))
    txt, _ = gemini(SCRIPT.format(sujet=sujet, minutes=minutes, mots=mots, chap=chap, dossier=dossier, lieux=LIEUX, roles=ROLES, exprs=EXPRS, gestes=GESTES, objets=OBJETS), json_out=True)
    raw = json.loads(re.sub(r"^```(json)?|```$", "", txt.strip(), flags=re.M))
    story = clean_story(raw)
    story["sujet"] = sujet
    json.dump(story, open(os.path.join(out, "story.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    n = sum(len(p["text"].split()) for c in story["chapitres"] for p in c["plans"])
    with open(os.path.join(out, "script.md"), "w", encoding="utf-8") as f:
        f.write(f"# {story['titre']}\n\n{story['description']}\n\n{n} mots (~{n / 150:.1f} min)\n")
        for i, c in enumerate(story["chapitres"]): f.write(f"\n## {i + 1}. {c['titre']}\n\n" + "\n".join(p["text"] for p in c["plans"]) + "\n")
    print(f"{out} : {len(story['chapitres'])} chapitres, {sum(len(c['plans']) for c in story['chapitres'])} plans, {n} mots (~{n / 150:.1f} min)")


if __name__ == "__main__":
    main()
