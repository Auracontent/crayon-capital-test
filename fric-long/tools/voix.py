#!/usr/bin/env python3
"""Voix off d'une vidéo longue avec Gemini TTS (clé GEMINI_API_KEY), un fichier par chapitre (le calage reste exact
chapitre par chapitre, et une erreur ne fait refaire qu'un chapitre).

usage : python3 tools/voix.py videos/<slug> [--voice Charon] [--model gemini-3.8-flash-tts] [--force]
Lit videos/<slug>/story.json, écrit videos/<slug>/work/ch_00.wav, ch_01.wav... (PCM 16 bits mono 24 kHz).
Un chapitre de plus de ~350 mots est lu en plusieurs morceaux (coupés entre deux plans), puis recollé.
Consigne de jeu : videos/<slug>/style.txt si présent, sinon celle de la chaîne (STYLE ci-dessous)."""
import base64, json, os, sys, time, urllib.request, urllib.error, wave

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voicefix import clean_pcm

STYLE = ("Narrateur français de documentaire financier sur YouTube : voix d'homme posée, claire et complice, un peu d'humour "
         "pince-sans-rire, rythme vivant sans précipitation, une courte respiration entre les phrases.")
MAXW = 350


def tts(text, voice, model, key, style):
    prompt = ("Lis à voix haute UNIQUEMENT le texte de la section TRANSCRIPTION, mot pour mot, en français. "
              "Ne prononce jamais les notes de jeu ni les titres de section.\n\n"
              f"### NOTES DE JEU (à appliquer, pas à lire)\n{style}\n\n### TRANSCRIPTION\n{text}\n")
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                                 data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
    for k in range(4):
        try:
            with urllib.request.urlopen(req, timeout=600) as r: res = json.load(r)
            pcm = base64.b64decode(res["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
            return clean_pcm(pcm, 24000)[0]
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:300]
            if e.code in (429, 500, 503) and k < 3: print(f"  attente ({e.code}) {msg[:120]}"); time.sleep(30 * (k + 1)); continue
            sys.exit(f"erreur {e.code} : {msg}")


def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    ep = sys.argv[1]; a = sys.argv
    voice = a[a.index("--voice") + 1] if "--voice" in a else os.environ.get("TTS_VOICE", "Charon")
    model = a[a.index("--model") + 1] if "--model" in a else os.environ.get("TTS_MODEL", "gemini-3.8-flash-tts")
    key = os.environ.get("GEMINI_API_KEY") or sys.exit("GEMINI_API_KEY manquant")
    sp = os.path.join(ep, "style.txt"); style = open(sp, encoding="utf-8").read().strip() if os.path.exists(sp) else STYLE
    story = json.load(open(os.path.join(ep, "story.json"), encoding="utf-8"))
    work = os.path.join(ep, "work"); os.makedirs(work, exist_ok=True)
    for i, c in enumerate(story["chapitres"]):
        dst = os.path.join(work, f"ch_{i:02d}.wav")
        if os.path.exists(dst) and "--force" not in a: print(dst, "déjà là"); continue
        parts, cur = [], []
        for p in c["plans"]:
            if cur and sum(len(x.split()) for x in cur) + len(p["text"].split()) > MAXW: parts.append(cur); cur = []
            cur.append(p["text"])
        if cur: parts.append(cur)
        pcm = b""
        for pt in parts:
            pcm += tts(" ".join(pt), voice, model, key, style) + b"\x00\x00" * int(0.35 * 24000)
        with wave.open(dst, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
        print(f"{dst} : {len(pcm) / 48000:.1f} s ({len(parts)} morceau(x), voix {voice})")


if __name__ == "__main__":
    main()
