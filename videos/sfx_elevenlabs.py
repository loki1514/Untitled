#!/usr/bin/env python3
"""Generate sound effects / music beds with ElevenLabs.
usage: python3 videos/sfx_elevenlabs.py <out.mp3> <seconds> "<prompt>" [--music]
Key comes from videos/.env (ELEVENLABS_API_KEY)."""
import json, sys, urllib.request, urllib.error
from pathlib import Path
env = dict(l.split("=", 1) for l in (Path(__file__).parent / ".env").read_text().splitlines() if "=" in l and not l.startswith("#"))
KEY = env["ELEVENLABS_API_KEY"].strip()
out, secs, prompt = sys.argv[1], float(sys.argv[2]), sys.argv[3]
music = "--music" in sys.argv
if music:
    url = "https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128"
    body = {"prompt": prompt, "music_length_ms": int(secs * 1000)}
else:
    url = "https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128"
    body = {"text": prompt, "duration_seconds": secs, "prompt_influence": 0.45}
req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
try:
    with urllib.request.urlopen(req, timeout=300) as r:
        Path(out).write_bytes(r.read())
    print("wrote", out)
except urllib.error.HTTPError as e:
    sys.exit(f"ElevenLabs {e.code}: {e.read().decode()[:400]}")
