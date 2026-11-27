import os
import wave
from google import genai
from google.genai import types

client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])

# Instruction de style + texte de voix off (environ 20-25 secondes)
prompt_tts = """
Lis ce texte en français avec une voix d'homme posée, calme et pédagogique,
comme un narrateur de documentaire financier qui explique un mécanisme simple :

Pendant près de vingt ans, Bernard Madoff a affiché des gains réguliers et presque
trop beaux pour être vrais. Le secret n'était pas une stratégie secrète de trading,
mais un système simple : utiliser l'argent des nouveaux clients pour payer les
anciens. Tant que l'argent rentrait, la machine tenait. Le jour où trop d'investisseurs
ont demandé leur argent en même temps, l'illusion s'est effondrée.
"""

response = client.models.generate_content(
    model="gemini-2.5-flash-tts",
    contents=prompt_tts.strip(),
    config=types.GenerateContentConfig(
        response_modalities=["AUDIO"],
        speech_config=types.SpeechConfig(
            voice_config=types.VoiceConfig(
                prebuilt_voice_config=types.PrebuiltVoiceConfig(
                    voice_name="Charon"
                )
            )
        ),
    ),
)

audio_bytes = response.candidates[0].content.parts[0].inline_data.data

with wave.open("voiceover.wav", "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(24000)
    wf.writeframes(audio_bytes)

print("OK : voiceover.wav généré avec la voix Charon.")