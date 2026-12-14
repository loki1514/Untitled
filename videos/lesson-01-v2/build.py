#!/usr/bin/env python3
"""
GAME Lesson 1 v2 — "Riya's Street" (proof: the opening 24 s).

Look: hand-drawn ink on warm paper. Every line is a wobbled pen stroke that "boils"
(re-poses every 3 frames, seeded — seek-safe). Colour arrives as marker fills, slightly
mis-registered, only when the narrator names the thing. One continuous camera move.

Timings come from ElevenLabs character alignment (assets/vo/*.alignment.json), so every
visual lands on the spoken word.
"""
import json, math, random
from pathlib import Path

ROOT = Path(__file__).parent
INK = "#1B2A5E"
PAPER = "#F4EFE4"
HUE = {"chai": "#F5A524", "copy": "#2F9BD6", "phone": "#E5484D", "riya": "#2BB673", "gold": "#E3A42B", "violet": "#7C5CFF"}
VO_AT = {"s02": 1.2, "s03": 10.25}
GROUND = 860


# ───────────────────────── timing from alignment ─────────────────────────
def words(sid):
    a = json.load(open(ROOT / "assets/vo" / f"{sid}.alignment.json"))
    out, w, t0 = [], "", None
    for c, t in zip(a["characters"], a["character_start_times_seconds"]):
        if c.isspace():
            if w:
                out.append((w, t0)); w = ""
        else:
            if not w:
                t0 = t
            w += c
    if w:
        out.append((w, t0))
    return [(w, t) for w, t in out if not w.startswith("<") and not w.startswith("time=")]


def T(sid, word, nth=0):
    hits = [t for w, t in words(sid) if w.lower().strip(".,").startswith(word.lower())]
    return round(VO_AT[sid] + hits[nth], 2)


def adur(name):
    import subprocess
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ROOT / "assets/sfx" / f"{name}.mp3")]))


def vo_len(sid):
    import subprocess
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ROOT / "assets/vo" / f"{sid}.wav")]))


# ───────────────────────── hand-drawn geometry ─────────────────────────
R = random.Random(2027)


def j(a=2.2):
    return R.uniform(-a, a)


def line(x1, y1, x2, y2, wob=2.4):
    """A pen stroke: slight overshoot, bowed through a jittered midpoint."""
    L = math.hypot(x2 - x1, y2 - y1) or 1
    ox, oy = (x2 - x1) / L * 3, (y2 - y1) / L * 3
    mx, my = (x1 + x2) / 2 + j(wob), (y1 + y2) / 2 + j(wob)
    return f"M{x1 - ox + j(1):.1f} {y1 - oy + j(1):.1f} Q{mx:.1f} {my:.1f} {x2 + ox + j(1):.1f} {y2 + oy + j(1):.1f}"


def rect(x, y, w, h, wob=2.4):
    return " ".join([line(x, y, x + w, y, wob), line(x + w, y, x + w, y + h, wob), line(x + w, y + h, x, y + h, wob), line(x, y + h, x, y, wob)])


def poly(pts, closed=False, wob=2):
    segs = [line(*pts[i], *pts[i + 1], wob) for i in range(len(pts) - 1)]
    if closed:
        segs.append(line(*pts[-1], *pts[0], wob))
    return " ".join(segs)


def ellipse(cx, cy, rx, ry, wob=3, n=14):
    pts = []
    for i in range(n):
        a = i / n * math.tau
        k = 1 + R.uniform(-wob, wob) / 100
        pts.append((cx + math.cos(a) * rx * k, cy + math.sin(a) * ry * k))
    d = f"M{(pts[0][0] + pts[-1][0]) / 2:.1f} {(pts[0][1] + pts[-1][1]) / 2:.1f}"
    for i in range(n):
        p, q = pts[i], pts[(i + 1) % n]
        d += f" Q{p[0]:.1f} {p[1]:.1f} {(p[0] + q[0]) / 2:.1f} {(p[1] + q[1]) / 2:.1f}"
    return d


def scallop(x, y, w, n, depth=26):
    step = w / n
    d = f"M{x:.1f} {y:.1f}"
    for i in range(n):
        d += f" q{step / 2 + j(1):.1f} {depth + j(2):.1f} {step:.1f} 0"
    return d


def marker_fill(id_, d, color, dx=7, dy=5):
    """A flat marker fill, mis-registered against the ink like a print."""
    return f'<path id="{id_}" class="mk" d="{d}" fill="{color}" stroke="none" transform="translate({dx} {dy})"/>'


def g(id_, inner, cls="ink"):
    return f'<g id="{id_}" class="{cls}">{inner}</g>'


def path(d, extra=""):
    return f'<path d="{d}" {extra}/>'


# ───────────────────────── the street ─────────────────────────
def shop(key, x, w, h, sign, color, inner):
    """A one-room shop: building, scalloped awning, counter. Colour floods in when named."""
    top = GROUND - h
    aw_y = top + 120
    awning = f"M{x - 20} {aw_y} L{x + 20} {aw_y - 70} L{x + w - 20} {aw_y - 70} L{x + w + 20} {aw_y} Z"
    ink = (path(rect(x, top, w, h)) + path(poly([(x - 20, aw_y), (x + 20, aw_y - 70), (x + w - 20, aw_y - 70), (x + w + 20, aw_y)])) +
           path(scallop(x - 20, aw_y, w + 40, 7)) +
           "".join(path(line(x + 20 + i * (w - 40) / 6, aw_y - 70, x - 20 + i * (w + 40) / 7 + (w + 40) / 14, aw_y)) for i in range(1, 6)) +
           path(rect(x + 40, top - 110, w - 80, 80)) +  # sign board
           path(line(x + 30, GROUND - 160, x + w - 30, GROUND - 160)) + path(rect(x + 30, GROUND - 160, w - 60, 160)))  # counter
    fills = (marker_fill(f"{key}-mk-aw", awning + f" M{x - 20} {aw_y} {scallop(x - 20, aw_y, w + 40, 7)[1:].split(' ',2)[2] if False else ''}", color) +
             marker_fill(f"{key}-mk-sign", f"M{x + 40} {top - 110} h{w - 80} v80 h{-(w - 80)} Z", "#FFFFFF", 0, 0) +
             marker_fill(f"{key}-mk-ctr", f"M{x + 30} {GROUND - 160} h{w - 60} v160 h{-(w - 60)} Z", color, 9, 4))
    sign_el = f'<text id="{key}-sign" x="{x + w / 2}" y="{top - 52}" text-anchor="middle" class="hand" font-size="50" fill="{INK}">{sign}</text>'
    return (f'<g id="{key}-fills" class="fills">{fills}</g>' +
            g(f"{key}-ink", ink + inner) + f'<g id="{key}-signw">{sign_el}</g>')


def street_svg():
    parts = []
    # distant layer (parallax): tree blobs, water tank, rooftops, temple gopuram silhouette
    far = ""
    for i, bx in enumerate(range(-200, 5600, 420)):
        hh = 260 + (i * 71) % 180
        far += path(rect(bx, GROUND - 120 - hh, 300, hh))
        for wy in range(GROUND - 80 - hh, GROUND - 140, 70):
            far += path(rect(bx + 40, wy, 46, 36)) + path(rect(bx + 190, wy, 46, 36))
        if i % 3 == 1:  # Sintex-style water tank on the roof
            far += path(rect(bx + 110, GROUND - 120 - hh - 70, 80, 70)) + path(ellipse(bx + 150, GROUND - 120 - hh - 70, 40, 10))
        if i % 4 == 2:
            far += path(ellipse(bx + 360, GROUND - 260, 90, 110, 6)) + path(line(bx + 360, GROUND - 160, bx + 360, GROUND - 40))
    parts.append(f'<g id="far" class="ink far">{far}</g>')

    # ground + kerb
    near = path(line(-200, GROUND, 4800, GROUND, 4)) + path(line(-200, GROUND + 70, 4800, GROUND + 70, 4))
    for kx in range(-200, 4800, 160):
        near += path(line(kx, GROUND + 70, kx + 30, GROUND + 140))
    # electric poles with drooping cables — every Indian street has them
    poles = [700, 1900, 2800, 3900]
    for px in poles:
        near += path(line(px, GROUND, px, 250, 3)) + path(line(px - 50, 290, px + 50, 290))
    for a, b in zip(poles, poles[1:]):
        for k, yy in enumerate((290, 300)):
            mid = (a + b) / 2
            near += path(f"M{a} {yy} Q{mid} {yy + 90 + k * 14} {b} {yy}")
    parts.append(f'<g id="near" class="ink">{near}</g>')

    # chai stall: kettle, glasses, bench, steam
    cx, cw = 1150, 520
    chai_in = (path(ellipse(cx + 150, GROUND - 205, 46, 40)) + path(line(cx + 196, GROUND - 212, cx + 240, GROUND - 240)) +
               "".join(path(rect(cx + 280 + i * 44, GROUND - 216, 26, 44)) for i in range(4)) +
               path(rect(cx - 220, GROUND - 90, 200, 24)) + path(line(cx - 200, GROUND - 66, cx - 200, GROUND)) + path(line(cx - 40, GROUND - 66, cx - 40, GROUND)))
    parts.append(shop("chai", cx, cw, 440, "CHAI · ₹10", HUE["chai"], chai_in))
    parts.append('<g id="chai-steam" class="ink thin">' + "".join(path(f"M{cx + 150 + k * 18} {GROUND - 250} q-18 -30 0 -60 q18 -30 0 -60") for k in range(3)) + "</g>")

    # photocopy shop: copier, paper stack, light bar
    px, pw = 2050, 520
    copy_in = (path(rect(px + 150, GROUND - 260, 220, 100)) + path(rect(px + 170, GROUND - 290, 180, 30)) +
               path(rect(px + 60, GROUND - 210, 70, 50)) + path(line(px + 60, GROUND - 200, px + 130, GROUND - 200)))
    parts.append(shop("copy", px, pw, 460, "XEROX · PRINT", HUE["copy"], copy_in))
    parts.append(f'<rect id="copy-light" x="{px + 175}" y="{GROUND - 286}" width="14" height="22" fill="{HUE["copy"]}" opacity="0"/>')

    # phone repair: shelf of phones, the repairer behind the counter
    fx, fw = 2950, 520
    phone_in = "".join(path(rect(fx + 70 + i * 90, GROUND - 400, 50, 86)) for i in range(4))
    phone_in += path(line(fx + 50, GROUND - 300, fx + fw - 50, GROUND - 300))
    parts.append(shop("phone", fx, fw, 480, "MOBILE REPAIR", HUE["phone"], phone_in))
    # repairer (head, shoulders, hands, phone) — his own boil group
    man = (path(ellipse(fx + 300, GROUND - 238, 34, 38)) + path(f"M{fx + 268} {GROUND - 255} q32 -40 66 -6") +
           path(f"M{fx + 240} {GROUND - 160} q60 -70 120 0") + path(rect(fx + 285, GROUND - 190, 30, 50)))
    parts.append(f'<g id="man-w" style="opacity:0"><g id="man" class="ink">{man}</g></g>')

    # three tiny owners for the pull-back ("every one of them")
    for k, (ox, col) in enumerate(((cx + 380, HUE["chai"]), (px + 400, HUE["copy"]), (fx + 120, HUE["phone"]))):
        o = path(ellipse(ox, GROUND - 230, 22, 24)) + path(f"M{ox - 34} {GROUND - 160} q34 -50 68 0")
        parts.append(f'<g id="own{k}-w" style="opacity:0"><g id="own{k}" class="ink">{o}<circle cx="{ox + 30}" cy="{GROUND - 262}" r="9" fill="{col}" stroke="none"/></g></g>')
    return parts


def riya_svg():
    """Riya: a final-year student. Ink rig; kurta in marker green; holds a job application."""
    c = INK
    body = f'''
    <g id="riya-bob">
      <g id="r-legL" class="ink"><path d="M0 0 L-6 120" /><path d="M-6 120 l22 4"/></g>
      <g id="r-legR" class="ink"><path d="M0 0 L6 120" /><path d="M6 120 l22 4"/></g>
      <g id="r-torso">
        <path class="mk" d="M-42 -150 L42 -150 L58 6 L-58 6 Z" fill="{HUE['riya']}" stroke="none" transform="translate(6 4)"/>
        <g class="ink"><path d="{poly([(-42, -150), (42, -150), (58, 6), (-58, 6)], closed=True)}"/>
          <path d="M-36 -146 Q0 -100 40 -60 Q20 -20 52 0"/></g>
        <g class="ink"><path d="M-40 -148 L-50 -40"/></g>
      </g>
      <g id="r-armB" class="ink"><path d="M-36 -140 Q-52 -90 -44 -40"/></g>
      <g id="r-head">
        <path class="mk" d="{ellipse(0, -196, 36, 40, 2)}" fill="#F6C9A8" stroke="none" transform="translate(4 3)"/>
        <g class="ink"><path d="{ellipse(0, -196, 36, 40, 2)}"/>
          <path d="M-38 -204 Q-30 -246 6 -240 Q40 -236 38 -200"/>
          <path d="{ellipse(-26, -236, 16, 14, 4)}"/>
        </g>
        <g id="r-eyes"><circle cx="-12" cy="-198" r="3.6" fill="{c}"/><circle cx="14" cy="-198" r="3.6" fill="{c}"/></g>
        <g class="ink thin"><path d="M-8 -176 Q2 -170 12 -176"/></g>
      </g>
      <g id="r-armF">
        <g class="ink"><path d="M34 -140 Q56 -96 64 -60"/></g>
        <g id="r-paper">
          <path class="mk" d="M50 -98 l70 -6 l6 92 l-70 6 Z" fill="#FFFFFF" stroke="none"/>
          <g class="ink thin"><path d="{poly([(50, -98), (120, -104), (126, -12), (56, -6)], closed=True)}"/>
            <path d="M62 -84 l46 -4"/><path d="M63 -70 l50 -4"/><path d="M64 -56 l44 -4"/><path d="M65 -42 l48 -4"/></g>
        </g>
      </g>
    </g>'''
    return f'<g id="riya-w"><g id="riya">{body}</g></g>'


# ───────────────────────── scene: street ─────────────────────────
def street_scene():
    s02, s03 = vo_len("s02"), vo_len("s03")
    t_chai, t_copy, t_phone = T("s02", "chai"), T("s02", "photocopy"), T("s02", "phone")
    t_every, t_same = T("s03", "every"), T("s03", "same")
    t_someone, t_problem, t_decided, t_solve = T("s03", "someone"), T("s03", "problem"), T("s03", "decided"), T("s03", "solve")
    end = round(VO_AT["s03"] + s03 + 2.4, 2)
    cam_keys = [(1.4, 0), (t_chai, 260), (t_copy, 1160), (t_phone, 2060), (t_phone + 2.0, 2380)]

    # thought cloud over the repairer + cracked phone sketch + the fix
    fx = 2950
    cloud = ellipse(fx + 560, 250, 230, 120, 5, 18)
    cracked = path(rect(fx + 470, 200, 60, 104)) + path(poly([(fx + 482, 214), (fx + 500, 240), (fx + 488, 262), (fx + 512, 292)]))
    cloud_svg = f'''
      <g id="cloud-w" style="opacity:0"><g id="cloud" class="ink">
        <path class="mk" d="{cloud}" fill="#FFFFFF" stroke="none"/>
        <path d="{cloud}"/>
        <path d="{ellipse(fx + 380, 400, 22, 16)}"/><path d="{ellipse(fx + 348, 440, 12, 9)}"/>
        {cracked}
      </g></g>
      <text id="cloud-txt" x="{fx + 590}" y="250" class="hand" font-size="46" fill="{INK}" style="opacity:0">screens keep</text>
      <text id="cloud-txt2" x="{fx + 590}" y="300" class="hand" font-size="46" fill="{INK}" style="opacity:0">cracking…</text>
      <g id="ring-w"><path id="ring" class="ink accent" d="{ellipse(fx + 500, 252, 70, 84, 5)}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></g>
      <g id="fix-arrow-w"><path id="fix-arrow" class="ink accent" d="M{fx + 700} 360 C {fx + 760} 470, {fx + 640} 560, {fx + 470} 560 M{fx + 470} 560 l 30 -24 M{fx + 470} 560 l 34 16" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></g>
      <text id="fix-txt" x="{fx + 720}" y="560" class="hand" font-size="54" fill="{HUE['phone']}" style="opacity:0">fixed by evening</text>
      <path id="fix-ul" class="ink accent" d="M{fx + 720} 578 q160 10 330 -4" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
    '''

    svg = f'''
    <svg id="world" viewBox="0 0 4800 1080" width="4800" height="1080" style="position:absolute;left:0;top:0;overflow:visible">
      <g id="far-w">{street_svg()[0]}</g>
      {''.join(street_svg()[1:])}
      {cloud_svg}
      {riya_svg()}
    </svg>'''

    js = []
    A = js.append
    # camera: one continuous move; the far layer drifts at 45 %
    for (t0, x0), (t1, x1) in zip(cam_keys, cam_keys[1:]):
        ease = "power2.in" if t0 == 1.4 else ("power3.out" if x1 == 2380 else "none")
        A(f'tl.fromTo("#cam", {{ x: {-x0} }}, {{ x: {-x1}, duration: {t1 - t0:.2f}, ease: "{ease}", immediateRender: false }}, {t0});')
        A(f'tl.fromTo("#far-w", {{ x: {x0 * 0.55} }}, {{ x: {x1 * 0.55}, duration: {t1 - t0:.2f}, ease: "{ease}", immediateRender: false }}, {t0});')
        A(f'tl.fromTo("#riya-w", {{ x: {380 + x0} }}, {{ x: {380 + x1}, duration: {t1 - t0:.2f}, ease: "{ease}", immediateRender: false }}, {t0});')
    A(f'tl.set("#riya-w", {{ x: 380, y: {GROUND - 124} }}, 0);')
    A('tl.set("#paperflood", { scale: 0, rotation: -6 }, 0);')
    # pull back to show all three shops ("every one of them"), then push in on the repairer
    A(f'tl.fromTo("#zoom", {{ scale: 1, x: 0, y: 0 }}, {{ scale: 0.56, x: 560, y: 110, duration: 1.6, ease: "power2.inOut" }}, {t_every - 0.2});')
    for k in range(3):
        A(f'tl.fromTo("#own{k}-w", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: .5, ease: "back.out(2)" }}, {t_every + 0.5 + k * 0.22:.2f});')
    A(f'tl.to("#zoom", {{ scale: 1.15, x: -50, y: 20, duration: 1.4, ease: "power3.inOut" }}, {t_someone - 0.55:.2f});')
    A(f'tl.to(["#own0-w","#own1-w","#own2-w"], {{ opacity: 0, duration: .3 }}, {t_someone - 0.4:.2f});')
    A(f'tl.fromTo("#man-w", {{ opacity: 0 }}, {{ opacity: 1, duration: .4 }}, {t_someone - 0.4:.2f});')
    # colour floods in as each shop is named (marker wipes left → right)
    for key, t in (("chai", t_chai), ("copy", t_copy), ("phone", t_phone)):
        A(f'tl.fromTo("#{key}-fills .mk", {{ clipPath: "inset(0 100% 0 0)" }}, {{ clipPath: "inset(0 0% 0 0)", duration: .55, ease: "power2.out", stagger: .12 }}, {t - 0.08:.2f});')
        A(f'tl.fromTo("#{key}-sign", {{ clipPath: "inset(0 100% 0 0)" }}, {{ clipPath: "inset(0 0% 0 0)", duration: .7, ease: "power1.inOut" }}, {t + 0.15:.2f});')
    A(f'tl.fromTo("#chai-steam path", {{ opacity: 0, y: 20 }}, {{ opacity: .8, y: -10, duration: 1.4, ease: "sine.out", stagger: .2 }}, {t_chai + 0.3:.2f});')
    A(f'tl.fromTo("#copy-light", {{ opacity: 0, x: 0 }}, {{ opacity: 1, x: 150, duration: .9, ease: "power1.inOut" }}, {t_copy + 0.4:.2f});')
    A(f'tl.to("#copy-light", {{ opacity: 0, duration: .2 }}, {t_copy + 1.3:.2f});')
    # the problem: thought cloud, ring, the fix
    A(f'tl.fromTo("#cloud-w", {{ opacity: 0, scale: .6, transformOrigin: "{fx + 380}px 400px" }}, {{ opacity: 1, scale: 1, duration: .7, ease: "back.out(1.6)" }}, {t_someone + 0.1:.2f});')
    A(f'tl.fromTo("#cloud-txt", {{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}, {{ opacity: 1, clipPath: "inset(0 0% 0 0)", duration: .6 }}, {t_someone + 0.5:.2f});')
    A(f'tl.fromTo("#cloud-txt2", {{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}, {{ opacity: 1, clipPath: "inset(0 0% 0 0)", duration: .5 }}, {t_someone + 1.0:.2f});')
    A(f'tl.to("#ring", {{ strokeDashoffset: 0, duration: .6, ease: "power2.inOut" }}, {t_problem - 0.05:.2f});')
    A(f'tl.to("#fix-arrow", {{ strokeDashoffset: 0, duration: .8, ease: "power2.inOut" }}, {t_decided - 0.1:.2f});')
    A(f'tl.fromTo("#fix-txt", {{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}, {{ opacity: 1, clipPath: "inset(0 0% 0 0)", duration: .8 }}, {t_solve - 0.25:.2f});')
    A(f'tl.to("#fix-ul", {{ strokeDashoffset: 0, duration: .5, ease: "power2.out" }}, {t_solve + 0.5:.2f});')
    # Riya: walk while the camera travels; look up at the shop; look down at her application
    walk_on, walk_off = 1.4, t_phone + 1.9
    A(f'const WALK = [{walk_on}, {walk_off:.2f}];')
    A(f'tl.to("#r-head", {{ rotation: -9, transformOrigin: "0px -170px", duration: .6, ease: "power2.inOut" }}, {t_problem:.2f});')
    A(f'tl.to("#r-eyes", {{ y: -4, x: 4, duration: .4 }}, {t_problem:.2f});')
    t_look = round(end - 2.6, 2)
    A(f'tl.to("#r-head", {{ rotation: 10, duration: .7, ease: "power2.inOut" }}, {t_look});')
    A(f'tl.to("#r-eyes", {{ y: 5, x: 6, duration: .5 }}, {t_look});')
    # the application becomes the next world: it grows until it is the page
    A(f'tl.fromTo("#paperflood", {{ scale: 0.028, rotation: -6, opacity: 0 }}, {{ scale: 1.1, rotation: 0, opacity: 1, duration: .95, ease: "power3.in", immediateRender: false }}, {end - 1.05:.2f});')
    A(f'tl.to("#zoom", {{ scale: 1.6, x: 420, y: -180, duration: .95, ease: "power3.in" }}, {end - 1.05:.2f});')

    script = "\n    ".join(js)
    html = f'''<template>
  <style>
    @font-face {{ font-family: "Caveat"; src: url("assets/fonts/Caveat-700-latin.woff2") format("woff2"); font-weight: 700; font-display: block; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; }}
    #ground {{ position: absolute; inset: 0; background: {PAPER}; }}
    #vignette {{ position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,40,10,.10) 100%); pointer-events: none; }}
    .ink path, path.ink {{ fill: none; stroke: {INK}; stroke-width: 4.5; stroke-linecap: round; stroke-linejoin: round; }}
    .ink.thin path, .thin path {{ stroke-width: 3; }}
    .far path {{ stroke: rgba(27,42,94,.28); stroke-width: 3.5; }}
    path.accent, .accent {{ stroke: {HUE['phone']} !important; stroke-width: 6 !important; fill: none; }}
    .mk {{ mix-blend-mode: multiply; opacity: .92; }}
    .hand {{ font-family: "Caveat", cursive; font-weight: 700; }}
    #zoom {{ position: absolute; inset: 0; transform-origin: 50% 50%; }}
    #cam {{ position: absolute; left: 0; top: 0; }}
    #paperflood {{ position: absolute; left: 344px; top: 728px; width: 2600px; height: 2600px; margin: -1300px 0 0 -1300px; background: #FFFDF8; border-radius: 12px; }}
  </style>
  <div id="root" data-composition-id="street" data-width="1920" data-height="1080">
    <div id="ground"></div>
    <div id="zoom" data-layout-allow-overflow>
      <div id="cam" data-layout-allow-overflow>{svg}</div>
    </div>
    <div id="paperflood"></div>
    <div id="vignette"></div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {HELPERS}
    {script}
    // walk cycle: a pure function of timeline time (seek-safe)
    const legs = (t) => {{
      const on = Math.min(1, Math.max(0, (t - WALK[0]) / .4)) * Math.min(1, Math.max(0, (WALK[1] - t) / .5));
      const ph = (t - WALK[0]) * Math.PI * 2 * 1.55;
      const s = Math.sin(ph) * on;
      gsap.set("#r-legL", {{ rotation: s * 24, transformOrigin: "0px 0px" }});
      gsap.set("#r-legR", {{ rotation: -s * 24, transformOrigin: "0px 0px" }});
      gsap.set("#r-armB", {{ rotation: -s * 16, transformOrigin: "-36px -140px" }});
      gsap.set("#riya-bob", {{ y: -Math.abs(Math.cos(ph)) * 7 * on }});
      // blink at authored moments
      const blink = [2.9, 6.6, 12.1, 16.4].some(b => t > b && t < b + .12);
      gsap.set("#r-eyes", {{ scaleY: blink ? .15 : 1, transformOrigin: "0px -198px" }});
    }};
    hwOnUpdate(tl, () => legs(tl.time()));
    // the boil: every ink group re-poses every 3 frames, each with its own seed
    hwBoil(tl, "#far", {{ amp: 1.2, rot: .12, seed: 3 }});
    hwBoil(tl, "#near", {{ amp: 1.4, rot: .08, seed: 5 }});
    ["#chai-ink","#copy-ink","#phone-ink"].forEach((s, i) => hwBoil(tl, s, {{ amp: 1.6, rot: .25, seed: 11 + i }}));
    hwBoil(tl, "#man", {{ amp: 1.8, rot: .6, seed: 21 }});
    hwBoil(tl, "#cloud", {{ amp: 2.2, rot: .5, seed: 23 }});
    hwBoil(tl, ["#own0","#own1","#own2"], {{ amp: 1.8, rot: .8, seed: 27 }});
    hwBoil(tl, "#riya", {{ amp: 1.3, rot: .35, seed: 31 }});
    window.__timelines["street"] = tl;
  </script>
</template>
'''
    return html, end


HELPERS = '''
    window.hwOnUpdate = function (tl, fn) {
      if (!tl.__hwRenders) { tl.__hwRenders = []; tl.eventCallback("onUpdate", function () { for (var i = 0; i < tl.__hwRenders.length; i++) tl.__hwRenders[i](); }); }
      tl.__hwRenders.push(fn); fn();
    };
    window.hwHash = function (n, seed) { var x = Math.sin(n * 127.1 + (seed || 1) * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
    window.hwBoil = function (tl, target, o) {
      o = o || {}; var amp = o.amp ?? 1.6, rot = o.rot ?? .5, drop = o.frameDrop || 3, seed = o.seed || 1;
      var els = gsap.utils.toArray(target);
      hwOnUpdate(tl, function () {
        var step = Math.floor((tl.time() * 30) / drop);
        for (var i = 0; i < els.length; i++) gsap.set(els[i], { x: hwHash(step * 3 + i * 97, seed) * amp, y: hwHash(step * 3 + 1 + i * 97, seed) * amp, rotation: hwHash(step * 3 + 2 + i * 97, seed) * rot });
      });
    };'''


# ───────────────────────── scene: title (the application, turned into the page) ─────────────────────────
def title_scene(L):
    ul = "M 0 0 q 260 14 560 -6"
    strike = "M -10 6 q 200 -16 420 4"
    html = f'''<template>
  <style>
    @font-face {{ font-family: "Caveat"; src: url("assets/fonts/Caveat-700-latin.woff2") format("woff2"); font-weight: 700; font-display: block; }}
    #root {{ position: absolute; inset: 0; background: #FFFDF8; font-family: Inter, sans-serif; color: {INK}; }}
    #page {{ position: absolute; inset: 0; background: #FFFDF8; }}
    .rule {{ position: absolute; left: 0; right: 0; height: 2px; background: rgba(47,155,214,.16); }}
    #margin {{ position: absolute; top: 0; bottom: 0; left: 250px; width: 3px; background: rgba(229,72,77,.28); }}
    .hand {{ font-family: "Caveat", cursive; font-weight: 700; }}
    svg path {{ fill: none; stroke-linecap: round; stroke-linejoin: round; }}
  </style>
  <div id="root" data-composition-id="title" data-width="1920" data-height="1080">
    <div id="page">{''.join(f'<div class="rule" style="top:{y}px"></div>' for y in range(150, 1080, 72))}<div id="margin"></div></div>
    <div id="t-ey" style="position:absolute;left:330px;top:222px;font-size:30px;letter-spacing:.18em;color:#4A5470">LESSON 1 · AWARENESS · AN-IDEA</div>
    <div id="t-tile" style="position:absolute;left:1480px;top:180px;width:170px;height:170px;border-radius:44px;background:{HUE['chai']};color:#fff;display:flex;align-items:center;justify-content:center;font-family:'Playfair Display',serif;font-weight:700;font-size:110px;transform:rotate(4deg)">A</div>
    <div style="position:absolute;left:330px;top:330px;font-size:150px;font-weight:700;letter-spacing:-.05em;line-height:1">From job-<span id="t-seek" style="position:relative;display:inline-block">seeker
      <svg style="position:absolute;left:0;top:50%;overflow:visible" width="10" height="10"><path id="t-strike" d="{strike}" stroke="{HUE['phone']}" stroke-width="12" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg></span></div>
    <div id="t-creator" class="hand" style="position:absolute;left:330px;top:520px;font-size:200px;line-height:1;color:#B86400">to job-creator.</div>
    <svg style="position:absolute;left:340px;top:745px;overflow:visible" width="10" height="10"><path id="t-ul" d="{ul}" stroke="{INK}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>
    <div id="t-note" class="hand" style="position:absolute;left:1200px;top:800px;font-size:58px;color:#4A5470;transform:rotate(-3deg)">— Riya, day one</div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#page", {{ opacity: 1 }}, {{ opacity: 1, duration: .01 }}, 0);
    tl.fromTo("#t-ey", {{ opacity: 0, filter: "blur(6px)" }}, {{ opacity: 1, filter: "blur(0px)", duration: .5 }}, .25);
    tl.fromTo("#t-tile", {{ scale: .3, rotation: -20, opacity: 0 }}, {{ scale: 1, rotation: 4, opacity: 1, duration: .9, ease: "back.out(1.7)" }}, .35);
    tl.fromTo("#t-seek", {{ opacity: 0, filter: "blur(8px)" }}, {{ opacity: 1, filter: "blur(0px)", duration: .4 }}, .5);
    tl.to("#t-strike", {{ strokeDashoffset: 0, duration: .45, ease: "power2.inOut" }}, 1.5);
    tl.fromTo("#t-creator", {{ clipPath: "inset(0 100% 0 0)" }}, {{ clipPath: "inset(0 0% 0 0)", duration: 1.3, ease: "power1.inOut" }}, 1.9);
    tl.to("#t-ul", {{ strokeDashoffset: 0, duration: .6, ease: "power2.out" }}, 3.1);
    tl.fromTo("#t-note", {{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}, {{ opacity: 1, clipPath: "inset(0 0% 0 0)", duration: .8 }}, 3.4);
    window.__timelines["title"] = tl;
  </script>
</template>
'''
    return html


def build():
    comp = ROOT / "compositions"
    street, s_end = street_scene()
    (comp / "street.html").write_text(street.replace("{HELPERS}", HELPERS))
    TL = 5.6
    (comp / "title.html").write_text(title_scene(TL))
    total = round(s_end + TL, 2)
    t_chai, t_copy, t_phone = T("s02", "chai"), T("s02", "photocopy"), T("s02", "phone")
    t_problem, t_solve = T("s03", "problem"), T("s03", "solve")
    sfx = [("chai", t_chai + 0.25, 0.55), ("shutter", t_phone - 0.15, 0.45), ("marker2", t_problem - 0.05, 0.6),
           ("marker", t_solve + 0.45, 0.55), ("whoosh", s_end - 0.6, 0.5), ("marker", s_end + 1.45, 0.5), ("pop", s_end + 0.4, 0.5)]
    sfx_html = "\n".join(
        f'      <audio id="sfx{i}" class="clip" src="assets/sfx/{n}.mp3" data-start="{t:.2f}" data-duration="{adur(n):.2f}" data-track-index="5" data-volume="{v}"></audio>'
        for i, (n, t, v) in enumerate(sfx))
    index = f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>GAME · Lesson 1 v2 · Riya's Street (proof)</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: {PAPER}; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1920" data-height="1080">
      <div id="street" data-composition-id="street" data-composition-src="compositions/street.html" data-start="0" data-duration="{s_end:.2f}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <div id="title" data-composition-id="title" data-composition-src="compositions/title.html" data-start="{s_end:.2f}" data-duration="{TL}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <audio id="vo-s02" class="clip" src="assets/vo/s02.wav" data-start="{VO_AT['s02']}" data-duration="{vo_len('s02'):.2f}" data-track-index="3" data-volume="1"></audio>
      <audio id="vo-s03" class="clip" src="assets/vo/s03.wav" data-start="{VO_AT['s03']}" data-duration="{vo_len('s03'):.2f}" data-track-index="3" data-volume="1"></audio>
      <audio id="bed" class="clip" src="assets/sfx/bed.mp3" data-start="0" data-duration="{total}" data-track-index="4" data-volume="0.16" data-fade-in="1.5" data-fade-out="1.5"></audio>
      <audio id="amb" class="clip" src="assets/sfx/street.mp3" data-start="0" data-duration="{s_end:.2f}" data-track-index="6" data-volume="0.32" data-fade-in="0.6" data-fade-out="0.8"></audio>
{sfx_html}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
'''
    (ROOT / "index.html").write_text(index)
    print(f"built · street {s_end:.1f}s + title {TL}s = {total:.1f}s")


if __name__ == "__main__":
    build()
