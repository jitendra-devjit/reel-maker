"""Awaaz: .env me ELEVENLABS_API_KEY ho to ElevenLabs, warna laptop wala Supertonic.

python voice.py      ElevenLabs ki kuch awaazon ke sample out/voices/ me banata hai
"""
import hashlib
import os
import re
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
API = "https://api.elevenlabs.io/v1/text-to-speech/"
# ElevenLabs ki premade awaazein (free plan par API se yahi chalti hain)
VOICES = {
    "jessica": "cgSgspJ2msm6clMCkdW9",  # chulbuli, bright
    "laura": "FGY2WhTYpPnrIDTdsKH5",  # josheeli
    "sarah": "EXAVITQu4vr4xnSDxMaL",  # narm
}


def env(name, default=None):
    path = ROOT / ".env"
    if path.exists():
        for line in path.read_text(encoding="utf-8-sig").splitlines():
            key, _, value = line.partition("=")
            if key.strip() == name and value.strip():
                return value.strip().strip("\"'")
    return os.environ.get(name, default)


def plain(text):
    """[excited] jaise mood tags sirf eleven_v3 samajhta hai, baaki ke liye hata do."""
    return re.sub(r"\[[^\]]*\]\s*", "", text)


def eleven(text, voice):
    """Ek vaakya. Cache hota hai, taaki dobara render par credits na katein."""
    import requests

    voice_id = VOICES.get(voice.lower(), voice)
    model = env("ELEVENLABS_MODEL", "eleven_v3")
    v3 = model == "eleven_v3"
    if not v3:
        text = plain(text)
    # v3 me stability 0.0 = sabse zyada feeling
    settings = {"stability": 0.0, "similarity_boost": 0.8} if v3 else {"stability": 0.4, "similarity_boost": 0.8, "style": 0.35}
    cache = ROOT / "out" / "cache"
    cache.mkdir(parents=True, exist_ok=True)
    path = cache / (hashlib.sha1(f"{voice_id}|{model}|{text}".encode()).hexdigest() + ".mp3")
    if not path.exists():
        r = requests.post(
            API + voice_id,
            params={"output_format": "mp3_44100_128"},
            headers={"xi-api-key": env("ELEVENLABS_API_KEY")},
            json={"text": text, "model_id": model, "voice_settings": settings},
            timeout=120,
        )
        if r.status_code != 200:
            sys.exit(f"ElevenLabs error {r.status_code}: {r.text[:300]}")
        path.write_bytes(r.content)
    return path


def synthesizer(voice=None):
    """(function text -> float32 mono wav, sample rate) deta hai."""
    local = bool(voice) and len(voice) == 2 and voice[0] in "FM"  # F1..F5, M1..M5
    if env("ELEVENLABS_API_KEY") and not local:
        from faster_whisper import decode_audio

        voice = voice or env("ELEVENLABS_VOICE", "jessica")
        print("awaaz: ElevenLabs", voice)
        return lambda text: decode_audio(str(eleven(text, voice)), sampling_rate=44100), 44100

    from supertonic import TTS

    if voice and not local:
        sys.exit("ElevenLabs ke liye .env me ELEVENLABS_API_KEY daalo.")
    tts = TTS(auto_download=True)
    style = tts.get_voice_style(voice_name=voice or "F1")
    print("awaaz: Supertonic", voice or "F1")
    return lambda text: tts.synthesize(plain(text), voice_style=style, lang="hi", speed=1.12)[0].squeeze(), tts.sample_rate


def join(clips, rate, gap, wav_path):
    import soundfile as sf

    parts, spans, t = [], [], 0.0
    silence = np.zeros(int(gap * rate), dtype=np.float32)
    for wav in clips:
        length = len(wav) / rate
        spans.append((t, t + length))
        parts += [wav, silence]
        t += length + len(silence) / rate
    sf.write(str(wav_path), np.concatenate(parts), rate)
    return spans, t


if __name__ == "__main__":
    if not env("ELEVENLABS_API_KEY"):
        sys.exit("Pehle .env me ELEVENLABS_API_KEY=... likho.")
    out = ROOT / "out" / "voices"
    out.mkdir(parents=True, exist_ok=True)
    line = "रुको! क्लॉड कोड की लिमिट फिर खत्म हो गई? ये फ्री टूल अभी देखो!"
    for name in VOICES:
        (out / f"eleven-{name}.mp3").write_bytes(eleven(line, name).read_bytes())
        print(out / f"eleven-{name}.mp3")
