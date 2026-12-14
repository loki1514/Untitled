"""Shared hand-drawn kit for GAME lesson films (ink on paper, boiling lines, marker fills)."""
import json, math, random, subprocess
from pathlib import Path

INK = "#1B2A5E"
PAPER = "#F4EFE4"
HUE = {"chai": "#F5A524", "copy": "#2F9BD6", "phone": "#E5484D", "riya": "#2BB673", "gold": "#E3A42B", "violet": "#7C5CFF", "navy": "#14235C"}
GROUND = 860


def media_len(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))


def word_times(alignment_path):
    a = json.load(open(alignment_path))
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



HELPERS = '\n    window.hwOnUpdate = function (tl, fn) {\n      if (!tl.__hwRenders) { tl.__hwRenders = []; tl.eventCallback("onUpdate", function () { for (var i = 0; i < tl.__hwRenders.length; i++) tl.__hwRenders[i](); }); }\n      tl.__hwRenders.push(fn); fn();\n    };\n    window.hwHash = function (n, seed) { var x = Math.sin(n * 127.1 + (seed || 1) * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };\n    window.hwBoil = function (tl, target, o) {\n      o = o || {}; var amp = o.amp ?? 1.6, rot = o.rot ?? .5, drop = o.frameDrop || 3, seed = o.seed || 1;\n      var els = gsap.utils.toArray(target);\n      hwOnUpdate(tl, function () {\n        var step = Math.floor((tl.time() * 30) / drop);\n        for (var i = 0; i < els.length; i++) gsap.set(els[i], { x: hwHash(step * 3 + i * 97, seed) * amp, y: hwHash(step * 3 + 1 + i * 97, seed) * amp, rotation: hwHash(step * 3 + 2 + i * 97, seed) * rot });\n      });\n    };'
