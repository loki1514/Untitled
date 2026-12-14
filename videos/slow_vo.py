#!/usr/bin/env python3
"""Slow existing narration without new TTS credits: ffmpeg atempo (pitch preserved) + rescaled alignment.
usage: python3 videos/slow_vo.py <lesson_dir> [tempo=0.93]   (originals kept in assets/vo-orig)"""
import json, shutil, subprocess, sys
from pathlib import Path
d = Path(sys.argv[1]); tempo = float(sys.argv[2]) if len(sys.argv) > 2 else 0.93
vo, orig = d / "assets/vo", d / "assets/vo-orig"
if not orig.exists():
    shutil.copytree(vo, orig)
for w in sorted(orig.glob("*.wav")):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(w), "-af", f"atempo={tempo}", "-ar", "48000", "-ac", "1", str(vo / w.name)], check=True)
    a = orig / (w.stem + ".alignment.json")
    if a.exists():
        al = json.load(open(a))
        for k in ("character_start_times_seconds", "character_end_times_seconds"):
            if k in al:
                al[k] = [t / tempo for t in al[k]]
        json.dump(al, open(vo / a.name, "w"))
print("slowed", d.name, "by", tempo)
