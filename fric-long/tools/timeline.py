#!/usr/bin/env python3
"""Cale le storyboard sur la voix et prépare le rendu : videos/<slug>/story.json + work/ch_XX.wav ->
  engine/public/video/props.json   (l'histoire minutée que lit la composition FricLong)
  engine/public/video/mix.wav      (voix + bruitages, -16 LUFS)
  videos/<slug>/timeline.json      (copie des temps, pour relecture)

usage : python3 tools/timeline.py videos/<slug> [--engine engine]
Calage : faster-whisper (mots horodatés) s'il est installé, sinon au prorata des caractères à l'intérieur de la parole
de chaque chapitre (chaque chapitre a son propre fichier, donc l'erreur reste petite). Les chapitres 2 et suivants
commencent par une carte de chapitre de 1,8 s posée dans un silence ajouté ; le premier chapitre (l'accroche) démarre tout de suite.
Bruitages : discrets, sous la voix (pop, whoosh, compteur...), pris dans engine/public/sfx."""
import json, os, re, subprocess, sys, unicodedata
import numpy as np, soundfile as sf

SR, LEAD, CARD, TAIL = 48000, 0.4, 1.8, 2.8


def load(p):
    a, r = sf.read(p, always_2d=False)
    if a.ndim > 1: a = a.mean(1)
    if r != SR: a = np.interp(np.linspace(0, len(a) - 1, int(len(a) * SR / r)), np.arange(len(a)), a)
    return a.astype(np.float32)


def speech_span(a):
    f = int(0.02 * SR); n = len(a) // f
    e = np.sqrt((a[: n * f].reshape(n, f) ** 2).mean(1) + 1e-12); th = max(e.max() * 0.04, 1e-4)
    on = np.where(e > th)[0]
    return (on[0] * f / SR, (on[-1] + 1) * f / SR) if len(on) else (0, len(a) / SR)


def norm(w):
    w = unicodedata.normalize("NFD", w.lower()); w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)


def whisper_words(path):
    try:
        from faster_whisper import WhisperModel
    except Exception:
        return None
    m = WhisperModel(os.environ.get("WHISPER_MODEL", "small"), compute_type="int8")
    segs, _ = m.transcribe(path, language="fr", word_timestamps=True, vad_filter=False)
    return [(norm(w.word), w.start) for s in segs for w in s.words if norm(w.word)]


def starts_for(plans, path, dur):
    """start time (s, inside the chapter file) of each plan"""
    a0, a1 = speech_span(load(path))
    words = [[norm(w) for w in p["text"].split() if norm(w)] for p in plans]
    ww = whisper_words(path)
    if ww:
        flat = [w for ws in words for w in ws]; k = len(ww) / max(1, len(flat)); out, idx = [], 0
        for ws in words:
            j = min(len(ww) - 1, int(idx * k))
            if ws:   # refine: the first word of the plan, searched near the expected index
                cand = [jj for jj in range(max(0, j - 6), min(len(ww), j + 7)) if ww[jj][0] == ws[0]]
                if cand: j = min(cand, key=lambda jj: abs(jj - j))
            out.append(ww[j][1]); idx += len(ws)
        out[0] = min(out[0], a0)
        return [max(a, b) for a, b in zip(out, [0] + out[:-1])], "whisper"
    chars = [max(1, len(p["text"])) for p in plans]; tot = sum(chars); cum = np.cumsum([0] + chars[:-1])
    return [a0 + (a1 - a0) * c / tot for c in cum], "prorata"


SFX = {"pop": 0.25, "whoosh": 0.22, "whip": 0.22, "powerup": 0.22, "boom": 0.18, "tick": 0.16, "blip": 0.16, "marker": 0.2, "riser": 0.16, "sparkle": 0.2, "thud": 0.2}


def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    ep = sys.argv[1]; root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    eng = os.path.join(root, sys.argv[sys.argv.index("--engine") + 1] if "--engine" in sys.argv else "engine")
    story = json.load(open(os.path.join(ep, "story.json"), encoding="utf-8"))
    voice, beats, chapters, t, how, cues = [np.zeros(int(LEAD * SR), np.float32)], [], [], LEAD, set(), []
    for ci, c in enumerate(story["chapitres"]):
        path = os.path.join(ep, "work", f"ch_{ci:02d}.wav"); a = load(path); dur = len(a) / SR
        if ci > 0:
            chapters.append({"n": ci, "titre": c["titre"], "t0": round(t, 3), "t1": round(t + CARD, 3)}); cues += [("whoosh", t), ("sparkle", t + 0.8)]
            voice.append(np.zeros(int(CARD * SR), np.float32)); t += CARD
        st, m = starts_for(c["plans"], path, dur); how.add(m)
        for pi, (p, s0) in enumerate(zip(c["plans"], st)):
            s1 = st[pi + 1] if pi + 1 < len(st) else dur
            b = {k: v for k, v in p.items()}; b.update(id=f"c{ci}p{pi}", chap=ci, t0=round(t + s0, 3), t1=round(t + s1, 3)); beats.append(b)
        voice.append(a); t += dur
    total = round(t + TAIL, 3)
    # sound cues from the shots
    prev = None
    for b in beats:
        t0 = b["t0"]; kind = b["type"] + ":" + b.get("lieu", "")
        if prev and prev != kind: cues.append(("whip", t0 - 0.15))
        if b["type"] == "chiffre": cues += [("powerup", t0 + 0.1), ("boom", t0 + 0.35)]
        elif b["type"] == "barres": cues += [("tick", t0 + 0.3 + i * min(0.35, (b["t1"] - t0) * 0.5 / len(b["valeurs"]))) for i in range(len(b["valeurs"]))]
        elif b["type"] == "compare": cues += [("pop", t0 + 0.2), ("pop", t0 + 0.55)]
        elif b["type"] == "liste": cues += [("pop", t0 + 0.4 + i / len(b["items"]) * (b["t1"] - t0) * 0.7) for i in range(len(b["items"]))]
        elif b["type"] == "frise": cues += [("blip", t0 + 0.2 + i / len(b["points"]) * (b["t1"] - t0) * 0.75) for i in range(len(b["points"]))]
        elif b["type"] == "citation": cues.append(("marker", t0 + 0.2))
        elif b.get("legende"): cues.append(("marker", t0 + 0.25))
        prev = kind
    cues.append(("boom", beats[-1]["t1"] + 0.2))
    v = np.concatenate(voice); mix = np.zeros(int(total * SR) + SR, np.float32); mix[: len(v)] += v / max(1e-6, np.abs(v).max()) * 0.8
    sfxdir = os.path.join(eng, "public", "sfx")
    for name, at in cues:
        p = os.path.join(sfxdir, name + ".wav")
        if not os.path.exists(p) or at < 0: continue
        s = load(p); i = int(at * SR); s = s[: max(0, len(mix) - i)]; mix[i: i + len(s)] += s * SFX.get(name, 0.2) * 0.8
    mix = mix[: int(total * SR)]; mix /= max(1.0, np.abs(mix).max() / 0.95)
    out = os.path.join(eng, "public", "video"); os.makedirs(out, exist_ok=True)
    raw = os.path.join(out, "mix_raw.wav"); sf.write(raw, np.stack([mix, mix], 1), SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), os.path.join(out, "mix.wav")], check=True)
    os.remove(raw)
    timed = {"title": story.get("titre", ""), "total": total, "audio": "video/mix.wav", "chapters": chapters, "beats": beats}
    json.dump({"story": timed}, open(os.path.join(out, "props.json"), "w", encoding="utf-8"), ensure_ascii=False)
    json.dump(timed, open(os.path.join(ep, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(beats)} plans, {len(chapters)} cartes de chapitre, {total:.1f} s ({total / 60:.1f} min), calage : {', '.join(sorted(how))}")


if __name__ == "__main__":
    main()
