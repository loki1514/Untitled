#!/usr/bin/env python3
"""
Re-voice a lesson with ElevenLabs, then rebuild its timing.

  1. Put your key in videos/.env  (git-ignored):   ELEVENLABS_API_KEY=...
     Optional: ELEVENLABS_VOICE_ID=...  (default below)  ELEVENLABS_MODEL=eleven_multilingual_v2
  2. python3 videos/tts_elevenlabs.py videos/lesson-01-awareness
  3. cd videos/lesson-01-awareness && python3 build.py && npx hyperframes check && npx hyperframes render

Writes assets/vo/<scene>.wav (48 kHz mono) and assets/vo/<scene>.alignment.json (character timings).
"""
import json, os, subprocess, sys, urllib.request, urllib.error, base64
from pathlib import Path

HERE = Path(__file__).parent
env = {}
envf = HERE / ".env"
if envf.exists():
    for line in envf.read_text().splitlines():
        if "=" in line and not line.strip().startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
KEY = os.environ.get("ELEVENLABS_API_KEY") or env.get("ELEVENLABS_API_KEY")
VOICE = os.environ.get("ELEVENLABS_VOICE_ID") or env.get("ELEVENLABS_VOICE_ID")
VOICE_NAME = os.environ.get("ELEVENLABS_VOICE_NAME") or env.get("ELEVENLABS_VOICE_NAME") or "Alka"  # GAME's lesson voice
MODEL = os.environ.get("ELEVENLABS_MODEL") or env.get("ELEVENLABS_MODEL") or "eleven_multilingual_v2"
if not KEY:
    sys.exit("No ELEVENLABS_API_KEY in environment or videos/.env")

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"xi-api-key": KEY})) as r:
        return json.load(r)

if not VOICE:
    # 1) the account's own library  2) the public voice library
    mine = get(f"https://api.elevenlabs.io/v2/voices?search={VOICE_NAME}&page_size=50").get("voices", [])
    hit = [v for v in mine if v["name"].lower().startswith(VOICE_NAME.lower())]
    if hit:
        VOICE = hit[0]["voice_id"]
        print("using", hit[0]["name"], VOICE, "(your library)")
    else:
        shared = get(f"https://api.elevenlabs.io/v1/shared-voices?search={VOICE_NAME}&page_size=20").get("voices", [])
        for v in shared:
            print("  library match:", v.get("name"), v.get("voice_id"), v.get("accent"), v.get("language"), v.get("descriptive"))
        sys.exit(f"'{VOICE_NAME}' is not in your ElevenLabs library yet. Add it in ElevenLabs (Voice Library → Add), "
                 "or set ELEVENLABS_VOICE_ID in videos/.env to one of the ids above.")

proj = Path(sys.argv[1] if len(sys.argv) > 1 else HERE / "lesson-01-awareness")
script = json.load(open(proj / "script.json"))
only = set(sys.argv[2:])
if only:
    script = [x for x in script if x[0] in only]
out = proj / "assets" / "vo"
out.mkdir(parents=True, exist_ok=True)
prev = None
for sid, text in script:
    body = {
        "text": text,
        "model_id": MODEL,
        "voice_settings": {"stability": 0.55, "similarity_boost": 0.8, "style": 0.2, "use_speaker_boost": True,
                           "speed": float(env.get("ELEVENLABS_SPEED", os.environ.get("ELEVENLABS_SPEED", "0.82")))},
    }
    if prev:
        body["previous_text"] = prev  # keeps intonation continuous across scenes
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(),
        headers={"xi-api-key": KEY, "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req) as r:
            res = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {e.code} on {sid}: {e.read().decode()[:600]}")
    mp3 = out / f"{sid}.mp3"
    mp3.write_bytes(base64.b64decode(res["audio_base64"]))
    (out / f"{sid}.alignment.json").write_text(json.dumps(res.get("alignment"), indent=0))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ar", "48000", "-ac", "1", str(out / f"{sid}.wav")], check=True)
    mp3.unlink()
    print("voiced", sid)
    prev = text
print("done — now run build.py in", proj)
