"""
Scene engine for GAME hand-drawn lessons.

A lesson is a list of Scene objects. Each scene owns one or more narration lines; its length is
its narration plus breathing room, and every cue inside it is placed on a spoken word using the
ElevenLabs alignment. The engine writes compositions/<id>.html, index.html (voice, music bed,
ambience, effects) and chapters.json.
"""
import json
from pathlib import Path
from .handdrawn import INK, PAPER, HUE, HELPERS, media_len, word_times

LEAD, GAP, TAIL = 0.6, 0.8, 1.1


class Scene:
    def __init__(self, id, vos=(), extra=0.0, hold=None, enter="blur", ground=PAPER, exit="blur", push=1.03):
        self.id, self.vos, self.extra, self.hold, self.enter, self.ground = id, list(vos), extra, hold, enter, ground
        self.exit, self.push = exit, push
        self.svg, self.html, self.js, self.boils, self.sfx = "", "", [], [], []

    # timing ---------------------------------------------------------
    def bind(self, root):
        self.root = root
        t = getattr(self, "lead", LEAD)
        self.vo_at = {}
        for v in self.vos:
            self.vo_at[v] = t
            t += media_len(root / "assets/vo" / f"{v}.wav") + GAP
        self.length = round((t - GAP + TAIL + self.extra) if self.vos else (self.hold or 3.0), 2)

    def T(self, word, vo=None, nth=0, after=0.0):
        """Scene-local time the narrator says `word` (first match after `after`)."""
        for v in ([vo] if vo else self.vos):
            hits = [t for w, t in word_times(self.root / "assets/vo" / f"{v}.alignment.json")
                    if w.lower().strip(".,?!'’").startswith(word.lower()) and self.vo_at[v] + t >= after]
            if len(hits) > nth:
                return round(self.vo_at[v] + hits[nth], 2)
        raise SystemExit(f"{self.id}: word not found: {word}")

    def end_of(self, vo):
        return round(self.vo_at[vo] + media_len(self.root / "assets/vo" / f"{vo}.wav"), 2)

    # authoring ------------------------------------------------------
    def a(self, line):
        self.js.append(line)

    def rise(self, sel, t, d=0.7, blur=8):
        """Arrival: blur → sharp, no slide (titles land and stay still)."""
        self.a(f'tl.fromTo("{sel}", {{ opacity: 0, filter: "blur({blur}px)" }}, {{ opacity: 1, filter: "blur(0px)", duration: {d}, ease: "expo.out" }}, {t:.2f});')

    def write(self, sel, t, d=0.7):
        """Handwriting reveal: a left-to-right wipe, like a pen moving."""
        self.a(f'tl.fromTo("{sel}", {{ clipPath: "inset(-20% 100% -20% 0)", opacity: 1 }}, {{ clipPath: "inset(-20% 0% -20% 0)", opacity: 1, duration: {d}, ease: "power1.inOut" }}, {t:.2f});')

    def draw(self, sel, t, d=0.6, ease="power2.inOut"):
        """Stroke draw-on for paths that carry pathLength=1 and dasharray=1."""
        self.a(f'tl.fromTo("{sel}", {{ strokeDashoffset: 1 }}, {{ strokeDashoffset: 0, duration: {d}, ease: "{ease}" }}, {t:.2f});')

    def pop(self, sel, t, d=0.6, from_scale=0.6):
        self.a(f'tl.fromTo("{sel}", {{ opacity: 0, scale: {from_scale} }}, {{ opacity: 1, scale: 1, duration: {d}, ease: "back.out(1.7)" }}, {t:.2f});')

    def flood(self, sel, t, d=0.55):
        """Marker colour arriving left → right."""
        self.a(f'tl.fromTo("{sel}", {{ clipPath: "inset(0 100% 0 0)" }}, {{ clipPath: "inset(0 0% 0 0)", duration: {d}, ease: "power2.out" }}, {t:.2f});')

    def count(self, sel, t, frm, to, d=1.6, fmt="int", prefix="", suffix=""):
        var = "c" + str(abs(hash((sel, t))) % 10**6)
        f = {"int": "Math.round(o.v).toLocaleString('en-IN')", "2": "o.v.toFixed(2)", "1": "o.v.toFixed(1)"}[fmt]
        self.a(f'const {var} = {{ v: {frm} }}; tl.fromTo({var}, {{ v: {frm} }}, {{ v: {to}, duration: {d}, ease: "expo.out", onUpdate: function () {{ const o = {var}; document.querySelector("{sel}").textContent = "{prefix}" + {f} + "{suffix}"; }} }}, {t:.2f});')

    def boil(self, sel, seed, amp=1.6, rot=0.4):
        self.boils.append(f'hwBoil(tl, {json.dumps(sel)}, {{ amp: {amp}, rot: {rot}, seed: {seed} }});')

    def fx(self, name, t, vol=0.5):
        self.sfx.append((name, t, vol))

    # output ---------------------------------------------------------
    def render(self):
        L = self.length
        enter = {
            "blur": f'tl.fromTo("#{self.id}-wrap", {{ opacity: 0, filter: "blur(10px)" }}, {{ opacity: 1, filter: "blur(0px)", duration: .45, ease: "power2.out" }}, 0);',
            "cut": f'tl.set("#{self.id}-wrap", {{ opacity: 1 }}, 0);',
            "push": f'tl.fromTo("#{self.id}-wrap", {{ opacity: 0, scale: 1.06, filter: "blur(12px)" }}, {{ opacity: 1, scale: 1, filter: "blur(0px)", duration: .6, ease: "power3.out" }}, 0);',
            # a whip pan lands from the right, smeared, and sharpens in ~0.13 s
            "whip": f'tl.fromTo("#{self.id}-wrap", {{ x: 420, filter: "blur(18px)", opacity: 1 }}, {{ x: 0, filter: "blur(0px)", duration: .32, ease: "power3.out" }}, 0);',
            # a page slides up into frame, like turning to the next sheet
            "page": f'tl.fromTo("#{self.id}-wrap", {{ y: 1080 }}, {{ y: 0, duration: .65, ease: "power3.out" }}, 0);',
            "dip": f'tl.fromTo("#{self.id}-wrap", {{ opacity: 0 }}, {{ opacity: 1, duration: .5, ease: "power1.out" }}, .25);',
        }[self.enter]
        push_in = f'tl.fromTo("#{self.id}-cam", {{ scale: 1 }}, {{ scale: {self.push}, duration: {L:.2f}, ease: "none" }}, 0);' if self.push != 1 else ""
        exit_ = {
            "blur": f'tl.to("#{self.id}-wrap", {{ opacity: 0, filter: "blur(8px)", duration: .22, ease: "power2.in" }}, {L - 0.24:.2f});',
            "cut": "",
            "whip": f'tl.to("#{self.id}-wrap", {{ x: -420, filter: "blur(18px)", duration: .22, ease: "power3.in" }}, {L - 0.22:.2f});',
            "dip": f'tl.to("#{self.id}-wrap", {{ opacity: 0, duration: .35, ease: "power1.in" }}, {L - 0.36:.2f});',
        }[self.exit] if (self.hold is None or self.vos) else ""
        return f'''<template>
  <style>
    @font-face {{ font-family: "Caveat"; src: url("assets/fonts/Caveat-700-latin.woff2") format("woff2"); font-weight: 700; font-display: block; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; font-family: Inter, sans-serif; color: {INK}; }}
    #{self.id}-ground {{ position: absolute; inset: 0; background: {self.ground}; }}
    #{self.id}-wrap {{ position: absolute; inset: 0; transform-origin: 50% 50%; }}
    .ink path, path.ink {{ fill: none; stroke: {INK}; stroke-width: 4.5; stroke-linecap: round; stroke-linejoin: round; }}
    .ink .mk, path.mk {{ stroke: none !important; }}
    .thin path {{ stroke-width: 3; }}
    .far path {{ stroke: rgba(27,42,94,.28); stroke-width: 3.5; }}
    .accent, path.accent {{ stroke: {HUE['phone']} !important; stroke-width: 6 !important; fill: none; }}
    .mk {{ mix-blend-mode: multiply; opacity: .92; }}
    .hand {{ font-family: "Caveat", cursive; font-weight: 700; }}
    .src {{ position: absolute; left: 96px; bottom: 54px; font-size: 28px; color: #4A5470; letter-spacing: .01em; }}
    .tag {{ position: absolute; left: 96px; top: 64px; font-size: 28px; letter-spacing: .16em; color: #4A5470; text-transform: uppercase; }}
    svg.stage {{ position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; overflow: visible; }}
    {getattr(self, "css", "")}
  </style>
  <div id="root" data-composition-id="{self.id}" data-width="1920" data-height="1080">
    <div id="{self.id}-ground"></div>
    <div id="{self.id}-wrap" data-layout-allow-overflow>
      <div id="{self.id}-cam" style="position:absolute;inset:0;transform-origin:50% 50%">
      <svg class="stage" viewBox="0 0 1920 1080">{self.svg}</svg>
      {self.html}
      </div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {HELPERS}
    {enter}
    {push_in}
    {chr(10).join("    " + j for j in self.js)}
    {chr(10).join("    " + b for b in self.boils)}
    {exit_}
    window.__timelines["{self.id}"] = tl;
  </script>
</template>
'''


def assemble(root: Path, title: str, scenes, bed="bed.mp3", amb=None, amb_scenes=()):
    root = Path(root)
    comp = root / "compositions"
    comp.mkdir(exist_ok=True)
    for f in comp.glob("*.html"):
        f.unlink()
    t, hosts, audio, sfx, chapters = 0.0, [], [], [], []
    for sc in scenes:
        sc.bind(root)
    # second pass: authoring needs bind() done (T() uses vo_at)
    for sc in scenes:
        sc.author(sc) if hasattr(sc, "author") else None
    for sc in scenes:
        (comp / f"{sc.id}.html").write_text(sc.render())
        hosts.append(f'      <div id="{sc.id}" data-composition-id="{sc.id}" data-composition-src="compositions/{sc.id}.html" data-start="{t:.2f}" data-duration="{sc.length:.2f}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>')
        for v, at in sc.vo_at.items():
            audio.append(f'      <audio id="vo-{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t + at:.2f}" data-duration="{media_len(root / "assets/vo" / f"{v}.wav"):.2f}" data-track-index="3" data-volume="1"></audio>')
        for name, at, vol in sc.sfx:
            p = root / "assets/sfx" / f"{name}.mp3"
            sfx.append(f'      <audio id="fx-{len(sfx)}" class="clip" src="assets/sfx/{name}.mp3" data-start="{t + at:.2f}" data-duration="{media_len(p):.2f}" data-track-index="5" data-volume="{vol}"></audio>')
        chapters.append({"id": sc.id, "start": round(t, 2), "length": sc.length})
        t += sc.length
    total = round(t, 2)
    bed_len = media_len(root / "assets/sfx" / bed)
    beds, bt, k = [], 0.0, 0
    while bt < total:  # loop the bed in full-length pieces, crossfaded
        d = min(bed_len, total - bt)
        beds.append(f'      <audio id="bed{k}" class="clip" src="assets/sfx/{bed}" data-start="{bt:.2f}" data-duration="{d:.2f}" data-track-index="{4 if k % 2 == 0 else 6}" data-volume="0.13" data-fade-in="{1.5 if k == 0 else 1.2}" data-fade-out="1.5"></audio>')
        bt += bed_len - 1.2
        k += 1
    if amb:
        for sc_id in amb_scenes:
            ch = next(c for c in chapters if c["id"] == sc_id)
            beds.append(f'      <audio id="amb-{sc_id}" class="clip" src="assets/sfx/{amb}" data-start="{ch["start"]:.2f}" data-duration="{min(ch["length"], media_len(root / "assets/sfx" / amb)):.2f}" data-track-index="7" data-volume="0.22" data-fade-in="0.6" data-fade-out="0.8"></audio>')
    index = f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>{title}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: {PAPER}; }}
      #root {{ position: relative; width: 100%; height: 100%; background: {PAPER}; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1920" data-height="1080">
{chr(10).join(hosts)}
{chr(10).join(audio)}
{chr(10).join(beds)}
{chr(10).join(sfx)}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
'''
    (root / "index.html").write_text(index)
    (root / "chapters.json").write_text(json.dumps(chapters, indent=1))
    print(f"{title}: {len(scenes)} scenes · {total:.1f}s ({int(total // 60)}:{int(total % 60):02d})")
    return total
