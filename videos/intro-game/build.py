#!/usr/bin/env python3
"""
GAME intro film (~48 s, music only) — plays after ENTER on the home page, then hands over to the site.

Story: one spark of an idea → the small beginnings that became big things → most of us are taught to
answer, not to build → GAME's six stages light the brain → GAME®.
Edit grammar: builds in quietly (room tone, one dot, music enters at 3 s), cuts land on bar lines of the
120 bpm bed (every 2 s), and every scene is entered through the object already on screen (the spark).
"""
import sys
from pathlib import Path

ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT.parent))
from lib.handdrawn import INK, HUE, path, rect, line, poly, ellipse
from lib.engine import Scene, assemble
import lib.engine as eng

BAR = 2.0
scenes = []


def scene(id, hold, **k):
    s = Scene(id, [], hold=hold, ground="transparent", **k)
    scenes.append(s)
    return s


def drawn(id_, d, w=4.5, color=INK):
    return f'<path id="{id_}" d="{d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="fill:none;stroke:{color};stroke-width:{w};stroke-linecap:round;stroke-linejoin:round"/>'


GLOW = '<radialGradient id="g-glow"><stop offset="0" stop-color="#FFD58A"/><stop offset="1" stop-color="#FFD58A" stop-opacity="0"/></radialGradient>'

# ── i1 · the spark (0–6 s) ─────────────────────────────────────────
# WHY: build in, don't shout. One warm dot on paper and silence; music enters at 3 s under it.
s = scene("i1", 6.0, enter="cut")
s.svg = f'<defs>{GLOW}</defs><circle id="sp-g" cx="960" cy="540" r="90" fill="url(#g-glow)" opacity="0"/><circle id="sp" cx="960" cy="540" r="9" fill="{HUE["gold"]}" opacity="0"/>'
s.html = '<div id="t1" style="position:absolute;left:0;right:0;top:640px;text-align:center;font-size:44px;letter-spacing:-.01em;color:#3A4562;opacity:0">Every big thing</div>'


def _i1(s):
    s.a('tl.fromTo("#sp", { opacity: 0, scale: 0, transformOrigin: "960px 540px" }, { opacity: 1, scale: 1, duration: .6, ease: "back.out(2)" }, 1.0);')
    s.a('tl.fromTo("#sp-g", { opacity: 0, scale: .4, transformOrigin: "960px 540px" }, { opacity: .9, scale: 1, duration: 1.6, ease: "sine.out" }, 1.1);')
    s.a('tl.to("#sp-g", { opacity: .5, scale: .8, duration: 1.2, ease: "sine.inOut" }, 2.8);')
    s.rise("#t1", 3.6, .9, 6)
    s.fx("pop", 1.0, .35)


s.author = _i1

# ── i2 · small beginnings (6–18 s) ─────────────────────────────────
# WHY: show, don't name. Four objects anyone recognises as "where something began" — a chai glass,
# a garage door, a laptop on a hostel bed, a shop shutter — each drawn by the same pen, one per bar,
# the last one erasing as the next draws (a match cut on the stroke, not a fade).
s = scene("i2", 12.0, enter="cut")
cx, cy = 960, 440
objs = {
    "glass": poly([(cx - 110, cy - 170), (cx + 110, cy - 170), (cx + 82, cy + 170), (cx - 82, cy + 170)], closed=True) + " " + line(cx - 96, cy - 110, cx + 96, cy - 110) + f" M{cx - 30} {cy - 200} q-24 -40 0 -80 q24 -40 0 -80 M{cx + 30} {cy - 200} q-24 -40 0 -80",
    "garage": rect(cx - 260, cy - 190, 520, 360) + " " + rect(cx + 120, cy + 70, 70, 40) + " " + " ".join(line(cx - 230, cy - 140 + i * 46, cx + 230, cy - 140 + i * 46) for i in range(5)) + " " + poly([(cx - 300, cy - 190), (cx, cy - 330), (cx + 300, cy - 190)]),
    "laptop": rect(cx - 220, cy - 210, 440, 280) + " " + poly([(cx - 290, cy + 70), (cx + 290, cy + 70), (cx + 330, cy + 130), (cx - 330, cy + 130)], closed=True) + " " + " ".join(line(cx - 180, cy - 170 + i * 36, cx - 180 + (300 - (i * 53) % 170), cy - 170 + i * 36) for i in range(6)),
    "shop": rect(cx - 260, cy - 140, 520, 320) + " " + rect(cx - 200, cy - 240, 400, 80) + " " + " ".join(line(cx - 260, cy - 100 + i * 36, cx + 260, cy - 100 + i * 36) for i in range(8)) + " " + line(cx - 50, cy + 180, cx + 50, cy + 180),
}
s.svg = f'<defs>{GLOW}</defs>' + "".join(drawn(f"o-{k}", d, 5) for k, d in objs.items()) + f'<circle id="sp2" cx="{cx}" cy="{cy + 240}" r="9" fill="{HUE["gold"]}"/>'
s.html = '''<div id="t2a" style="position:absolute;left:0;right:0;top:850px;text-align:center;font-size:44px;color:#3A4562">Every big thing</div>
<div id="t2b" style="position:absolute;left:0;right:0;top:905px;text-align:center;font-size:60px;font-weight:600;letter-spacing:-.03em;color:#0B1530;opacity:0">started as one <span style="font-family:'Playfair Display',serif;font-style:italic;font-weight:400">small idea.</span></div>'''


def _i2(s):
    keys = list(objs)
    for i, k in enumerate(keys):
        t = 0.15 + i * 3.0
        s.draw(f"#o-{k}", t, 1.1, "power2.inOut")
        s.fx("marker" if i % 2 == 0 else "marker2", t, .3)
        if i < len(keys) - 1:
            s.a(f'tl.to("#o-{k}", {{ strokeDashoffset: -1, duration: .7, ease: "power2.in" }}, {t + 2.4:.2f});')
    s.rise("#t2b", 1.8, .8, 6)
    s.a('tl.fromTo("#sp2", { x: 0 }, { x: 0, duration: .01 }, 0);')


s.author = _i2

# ── i3 · taught to answer (18–28 s) ────────────────────────────────
# WHY: the problem, felt rather than told: an exam hall of identical desks from above; one desk holds
# the spark, and it dims as the rows fill. Two short lines carry the argument.
s = scene("i3", 10.0, enter="cut")
desks = ""
for r in range(5):
    for c in range(9):
        x, y = 330 + c * 150, 210 + r * 120
        desks += f'<g class="desk" id="dk{r}{c}" style="opacity:0"><g class="ink thin"><path d="{rect(x, y, 104, 64, 1.5)}"/></g></g>'
s.svg = f'<defs>{GLOW}</defs>' + desks + f'<circle id="sp3g" cx="{330 + 4 * 150 + 52}" cy="{210 + 2 * 120 + 32}" r="60" fill="url(#g-glow)"/><circle id="sp3" cx="{330 + 4 * 150 + 52}" cy="{210 + 2 * 120 + 32}" r="9" fill="{HUE["gold"]}"/>'
s.html = '''<div id="t3a" style="position:absolute;left:0;right:0;top:850px;text-align:center;font-size:56px;font-weight:600;letter-spacing:-.02em;opacity:0">Most of us are taught to answer.</div>
<div id="t3b" style="position:absolute;left:0;right:0;top:930px;text-align:center;font-size:56px;font-weight:600;letter-spacing:-.02em;color:#0B1530;opacity:0"><span style="font-family:'Playfair Display',serif;font-style:italic;font-weight:400">Not to build.</span></div>'''


def _i3(s):
    s.a('tl.fromTo(".desk", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .35, ease: "power2.out", stagger: { each: .03, grid: [5, 9], from: "center" } }, .1);')
    s.rise("#t3a", 1.6, .7, 6)
    s.a('tl.to("#sp3, #sp3g", { opacity: .15, duration: 2.5, ease: "power1.in" }, 3.5);')
    s.rise("#t3b", 5.6, .6, 6)
    s.fx("page", .1, .3)
    # the spark wakes again: it becomes the next scene's spark
    s.a('tl.to("#sp3, #sp3g", { opacity: 1, duration: .5, ease: "power2.out" }, 8.6);')
    s.a(f'tl.to("#sp3, #sp3g", {{ x: {960 - (330 + 4 * 150 + 52)}, y: {540 - (210 + 2 * 120 + 32)}, duration: .9, ease: "power3.inOut" }}, 8.9);')
    s.a('tl.to(".desk, #t3a, #t3b", { opacity: 0, duration: .5 }, 8.9);')


s.author = _i3

# ── i4 · the six stages light the brain (28–40 s) ──────────────────
# WHY: GAME's answer is the AN-IDEA model — the same brain as the home page, so the film and the site
# speak one language. One region per beat pair; one verb per region; no paragraphs.
s = scene("i4", 12.0, enter="cut")
OUT = "M190 330 C168 252 200 170 270 125 C340 80 440 70 520 90 C600 110 662 160 682 230 C696 285 680 330 650 355 C630 372 600 378 575 372 C555 398 520 410 490 400 C458 420 420 425 380 415 C340 425 298 418 268 400 C230 385 200 365 190 330 Z"
CB = "M556 382 C600 374 642 390 648 420 C652 452 616 472 576 466 C546 461 530 441 535 415 C538 399 546 386 556 382 Z"
regions = [("See", HUE["chai"], 632, 270, 62), ("Hear", HUE["riya"], 395, 372, 58), ("Explore", HUE["copy"], 535, 165, 72),
           ("Want", HUE["phone"], 450, 268, 44), ("Practise", HUE["violet"], 592, 424, 50), ("Do", HUE["navy"], 275, 235, 84)]
inner = f'<clipPath id="bclip"><path d="{OUT}"/><path d="{CB}"/></clipPath>'
blobs = "".join(f'<path id="rg{i}" d="{ellipse(x, y, r * 1.15, r * .9, 9, 12)}" fill="{c}" style="mix-blend-mode:multiply;opacity:0"/>' for i, (_, c, x, y, r) in enumerate(regions))
s.svg = (f'<defs>{GLOW}{inner}</defs><g transform="translate(470 120) scale(1.55) translate(-150 -50)">'
         f'<g clip-path="url(#bclip)">{blobs}</g>{drawn("b-out", OUT, 3)}{drawn("b-cb", CB, 3)}{drawn("b-st", "M468 404 C478 440 484 482 478 524 M446 410 C452 446 452 484 446 524", 3)}'
         f'<circle id="sp4" cx="{regions[0][2]}" cy="{regions[0][3]}" r="7" fill="{HUE["gold"]}"/></g>')
def _scr(x, y):  # region centre → screen (same transform as the svg group)
    return 470 + (x - 150) * 1.55, 120 + (y - 50) * 1.55
# labels sit outside the brain, joined to their region by an ink leader — a diagram you can read
SIDE = {"Do": ("L", 380), "Want": ("L", 500), "Hear": ("L", 640), "Explore": ("R", 270), "See": ("R", 450), "Practise": ("R", 700)}
lab, leaders = "", ""
for i, (w, c, x, y, r) in enumerate(regions):
    side, ly = SIDE[w]
    sx, sy = _scr(x, y)
    lx = 470 if side == "L" else 1350
    lab += f'<div id="w{i}" style="position:absolute;left:{180 if side == "L" else 1370}px;top:{ly - 38}px;width:270px;text-align:{"right" if side == "L" else "left"};font-size:60px;font-weight:600;letter-spacing:-.03em;color:{c};opacity:0">{w}</div>'
    leaders += f'<path id="ld{i}" d="M{lx} {ly} L{sx:.0f} {sy:.0f}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="fill:none;stroke:{c};stroke-width:2.5"/><circle id="lc{i}" cx="{sx:.0f}" cy="{sy:.0f}" r="6" fill="{c}" opacity="0"/>'
s.html = lab + f'<svg style="position:absolute;inset:0;width:1920px;height:1080px;overflow:visible" viewBox="0 0 1920 1080">{leaders}</svg>'


def _i4(s):
    s.draw("#b-out", .05, 1.4)
    s.draw("#b-cb", .6, .9)
    s.draw("#b-st", .9, .8)
    for i, (w, c, x, y, r) in enumerate(regions):
        t = 1.6 + i * 1.5
        if i:
            px, py = regions[i - 1][2], regions[i - 1][3]
            s.a(f'tl.to("#sp4", {{ x: {x - regions[0][2]}, y: {y - regions[0][3]}, duration: .55, ease: "power3.inOut" }}, {t - .55:.2f});')
        s.a(f'tl.fromTo("#rg{i}", {{ opacity: 0, scale: .5, transformOrigin: "{x}px {y}px" }}, {{ opacity: .45, scale: 1, duration: .6, ease: "expo.out" }}, {t:.2f});')
        s.draw(f"#ld{i}", t + .05, .4)
        s.a(f'tl.to("#lc{i}", {{ opacity: 1, duration: .2 }}, {t + .4:.2f});')
        s.rise(f"#w{i}", t + .3, .45, 6)
        s.fx("pop", t, .3)


s.author = _i4

# ── i5 · GAME® (40–48 s) ───────────────────────────────────────────
# WHY: the mark lands once, with weight, at the end — carried in by the spark, then held still.
s = scene("i5", 8.0, enter="cut")
s.svg = f'<defs>{GLOW}</defs><circle id="sp5" cx="960" cy="540" r="9" fill="{HUE["gold"]}"/>'
s.html = f'''<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
  <div id="lg" style="font-family:'Playfair Display',serif;font-weight:700;font-size:190px;letter-spacing:.06em;color:#14235C;line-height:1;opacity:0">GAME<sup style="font-family:Inter;font-size:40px;font-weight:400;vertical-align:top;margin-left:6px">®</sup></div>
  <div id="lg-s" style="margin-top:14px;font-size:34px;color:#E1251B;opacity:0">Global Academy of Management and Entrepreneurship</div>
  <div id="lg-t" style="margin-top:70px;font-size:50px;font-weight:600;letter-spacing:-.02em;opacity:0">Find your strength. Play it into the <span style="font-family:'Playfair Display',serif;font-style:italic;font-weight:400">real world.</span></div>
</div>'''


def _i5(s):
    s.a('tl.to("#sp5", { scale: 30, opacity: 0, transformOrigin: "960px 540px", duration: .9, ease: "power3.in" }, .1);')
    s.a('tl.fromTo("#lg", { opacity: 0, filter: "blur(12px)" }, { opacity: 1, filter: "blur(0px)", duration: 1.0, ease: "expo.out" }, .7);')
    s.rise("#lg-s", 1.4, .8, 6)
    s.rise("#lg-t", 2.4, .8, 6)
    s.fx("whoosh", .2, .35)


s.author = _i5

if __name__ == "__main__":
    total = assemble(ROOT, "GAME — intro", scenes)
    # music enters at 3 s (the film builds in from silence) and the bed fades under the logo
    idx = (ROOT / "index.html").read_text()
    idx = idx.replace('data-start="0.00" data-duration="45.04"', 'data-start="2.60" data-duration="45.04"') if False else idx
    import re
    idx = re.sub(r'<audio id="bed0"[^>]*></audio>', f'<audio id="bed0" class="clip" src="assets/sfx/bed.mp3" data-start="2.6" data-duration="{total - 2.6:.2f}" data-track-index="4" data-volume="0.55" data-fade-in="2.5" data-fade-out="3.0"></audio>', idx)
    idx = re.sub(r'\s*<audio id="bed[1-9]"[^>]*></audio>', "", idx)
    # the website's living gradient: four soft inks drifting over #F6F7FB (same hexes as the site)
    bg = ('<div id="bg" data-layout-ignore style="position:absolute;inset:0;background:#F6F7FB;overflow:hidden">'
          '<div id="b1" style="position:absolute;left:-260px;top:-300px;width:1000px;height:1000px;border-radius:50%;background:#9DB8FF;filter:blur(150px);opacity:.55"></div>'
          '<div id="b2" style="position:absolute;left:1150px;top:-240px;width:950px;height:950px;border-radius:50%;background:#C6B5FF;filter:blur(150px);opacity:.55"></div>'
          '<div id="b3" style="position:absolute;left:880px;top:560px;width:1000px;height:1000px;border-radius:50%;background:#FFD3B8;filter:blur(150px);opacity:.5"></div>'
          '<div id="b4" style="position:absolute;left:-160px;top:620px;width:900px;height:900px;border-radius:50%;background:#FFE3A1;filter:blur(150px);opacity:.5"></div>'
          '<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(246,247,251,.55),rgba(246,247,251,0) 70%)"></div></div>')
    idx = idx.replace('data-width="1920" data-height="1080">\n', 'data-width="1920" data-height="1080">\n      ' + bg + "\n", 1)
    drift = (f'tl.fromTo("#b1", {{ x: 0, y: 0 }}, {{ x: 360, y: 200, duration: {total}, ease: "sine.inOut" }}, 0); '
             f'tl.fromTo("#b2", {{ x: 0, y: 0 }}, {{ x: -320, y: 280, duration: {total}, ease: "sine.inOut" }}, 0); '
             f'tl.fromTo("#b3", {{ x: 0, y: 0 }}, {{ x: -400, y: -240, duration: {total}, ease: "sine.inOut" }}, 0); '
             f'tl.fromTo("#b4", {{ x: 0, y: 0 }}, {{ x: 280, y: -180, duration: {total}, ease: "sine.inOut" }}, 0);')
    idx = idx.replace('window.__timelines["main"] = gsap.timeline({ paused: true });', 'const tl = gsap.timeline({ paused: true }); ' + drift + ' window.__timelines["main"] = tl;')
    idx = idx.replace("background: #F4EFE4;", "background: #F6F7FB;")
    (ROOT / "index.html").write_text(idx)
