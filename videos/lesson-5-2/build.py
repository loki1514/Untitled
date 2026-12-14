#!/usr/bin/env python3
"""
GAME · Lesson 5.2 · Sushma's first six months.
Pays off 5.1's cliffhanger. Every scene notes WHY it is drawn the way it is.
Facts: ../lesson-chai-economics/facts.json
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT.parent))
from lib.handdrawn import INK, HUE, GROUND, path, rect, line, poly, ellipse, shop, street_svg
from lib.props import board, note, notebook, road, venn, sushma
from lib.engine import Scene, assemble

F = {f["id"]: f for f in json.load(open(ROOT.parent / "lesson-chai-economics/facts.json"))["facts"]}
scenes = []


def scene(*a, **k):
    s = Scene(*a, **k)
    scenes.append(s)
    return s


# ── b01 · cold open: the inspector ───────────────────────────────
# WHY: we pay off the hook immediately — the viewer asked "what happened?", so the first image
# is the bad day itself. The shutter coming down is the consequence, shown not told.
s = scene("b01", ["b01"], enter="cut")
cx = 640
stall = shop("chai", cx, 620, 470, "CHAI · ₹15", HUE["chai"],
             path(ellipse(cx + 170, GROUND - 205, 46, 40)) + "".join(path(rect(cx + 300 + i * 46, GROUND - 216, 26, 44)) for i in range(4)))
officer = (path(ellipse(0, -214, 34, 38)) + path("M-36 -238 h72 l-8 -22 h-56 Z") + path(poly([(-46, -170), (46, -170), (56, 0), (-56, 0)], closed=True))
           + path(rect(40, -150, 54, 70)) + path("M50 -132 h34 M50 -116 h34 M50 -100 h26"))
s.svg = ('<g transform="translate(-300 0)">' + street_svg()[0] + '</g>'
         + f'<g id="b01-near" class="ink">{path(line(-100, GROUND, 2100, GROUND, 4))}{path(line(-100, GROUND + 70, 2100, GROUND + 70, 4))}</g>'
         + stall + sushma(cx + 280, GROUND - 150, "su")
         + f'<g id="off-w" transform="translate(1500 {GROUND})"><g id="off-in"><g id="off" class="ink"><path class="mk" d="M-46 -170 L46 -170 L56 0 L-56 0 Z" fill="#9AA2B8" stroke="none"/>{officer}</g></g></g>'
         + f'<g id="shutter" transform="translate(0 0)"><path id="sh-fill" d="M{cx - 10} {GROUND - 470 + 50} h640 v420 h-640 Z" fill="#B8BFCC" stroke="{INK}" stroke-width="4"/>'
         + "".join(f'<path d="M{cx - 10} {GROUND - 420 + i * 42} h640" stroke="{INK}" stroke-width="2.5" opacity=".5"/>' for i in range(10)) + '</g>'
         + f'<g id="ob-w" style="opacity:0"><g id="ob" class="ink"><path class="mk" d="{ellipse(1500, 420, 250, 110, 4, 16)}" fill="#FFFFFF" stroke="none"/><path d="{ellipse(1500, 420, 250, 110, 4, 16)}"/><path d="M1480 528 L1500 590 L1530 526"/></g></g>')
s.html = '''
  <div id="b01-tag" class="tag" style="opacity:0">8 months ago · Sushma's first week</div>
  <div id="ob-t" class="hand" style="position:absolute;left:1330px;top:380px;width:360px;text-align:center;font-size:66px;opacity:0">"Your registration?"</div>'''


def _b01(s):
    s.rise("#b01-tag", .2, .6)
    s.a('tl.set("#chai-fills .mk", { clipPath: "inset(0 0% 0 0)" }, 0);')
    s.a(f'tl.set("#shutter", {{ clipPath: "inset(0 0 100% 0)" }}, 0);')
    t_off = s.T("officer")
    s.a(f'tl.fromTo("#off-in", {{ x: 520 }}, {{ x: 0, duration: 1.6, ease: "power2.out" }}, {t_off - 1.0:.2f});')
    s.a(f'tl.fromTo("#ob-w", {{ opacity: 0, scale: .7, transformOrigin: "1500px 560px" }}, {{ opacity: 1, scale: 1, duration: .5, ease: "back.out(1.6)" }}, {s.T("your") - .3:.2f});')
    s.write("#ob-t", s.T("your"), .7)
    t_no = s.T("doesn't")
    s.a(f'tl.to("#su-mouth", {{ scaleY: -1, transformOrigin: "0px -190px", duration: .25 }}, {t_no - .4:.2f});')
    s.a(f'tl.to("#shutter", {{ clipPath: "inset(0 0 0% 0)", duration: .7, ease: "power3.in" }}, {t_no + .4:.2f});')
    s.fx("shutter", t_no + .35, .55)
    s.boil("#chai-ink", 11); s.boil("#b01-near", 5, 1.2, .08); s.boil("#su", 41, 1.4, .3); s.boil("#off", 43, 1.4, .3); s.boil("#ob", 44, 2, .4)


s.author = _b01

# ── b02–b05 · the notice board ───────────────────────────────────
# WHY: licences are a checklist you collect, so they are pinned to one board — each note pins on
# the word that names it, so the board fills up exactly as the list does. Colours match the stage
# hues so later lessons can reuse them. The money (SVANidhi) is a different shape: a stepped note.
s = scene("b02", ["b02", "b03", "b04", "b05"], enter="push", extra=1.4)
notes = [
    ("n1", 200, 230, 480, 300, -3, "#FFE59A", "FSSAI registration", "basic · online · small fee"),
    ("n2", 740, 210, 520, 320, 2, "#CFE6F7", "Permission to sell", "street: certificate of vending<br/>shop: city trade licence"),
    ("n3", 1320, 240, 400, 260, -2, "#CDEFD9", "Udyam", "free · online"),
    ("n4", 260, 600, 520, 250, 3, "#FFFFFF", "GST", "only above ₹20 lakh a year"),
    ("n5", 860, 580, 860, 290, -1, "#F9D5D6", "PM SVANidhi loan", "₹15,000 → ₹25,000 → ₹50,000"),
]
s.svg = board(120, 150, 1680, 780, "bd") + "".join(note(x, y, w, h, r, c, i) for i, x, y, w, h, r, c, *_ in notes)
s.html = "".join(f'''<div id="{i}-t" style="position:absolute;left:{x + 36}px;top:{y + 54}px;width:{w - 70}px;transform:rotate({r}deg);transform-origin:{w / 2}px -40px;opacity:0">
    <div class="hand" style="font-size:62px;line-height:1">{a}</div><div style="font-size:32px;line-height:1.3;margin-top:14px;color:#3A4562">{b}</div></div>''' for i, x, y, w, h, r, c, a, b in notes)
s.html += '''<div class="src" id="b02-src" style="opacity:0">Sources · FSSAI · Street Vendors Act 2014 · Udyam portal · CBIC (GST) · PIB, PM SVANidhi (Dec 2025)</div>
  <div class="tag" id="b02-tag" style="opacity:0">Before you sell a single cup</div>'''


def _b02(s):
    s.rise("#b02-tag", .3, .6)
    s.rise("#b02-src", 1.0, .6)
    cues = [("n1", "fssai", "b02"), ("n2", "permission", "b03"), ("n3", "udyam", "b04"), ("n4", "gst", "b04"), ("n5", "pm", "b05")]
    for i, w, v in cues:
        t = s.T(w, vo=v)
        s.a(f'tl.fromTo("#{i}-w", {{ opacity: 0, scale: 1.25, y: -30 }}, {{ opacity: 1, scale: 1, y: 0, duration: .45, ease: "back.out(2)" }}, {t - .15:.2f});')
        s.rise(f"#{i}-t", t + .2, .45)
        s.fx("pin", t + .1, .55)
        s.boil(f"#{i}", 100 + int(i[1]), 1.4, .3)
    s.boil("#bd", 99, 1.0, .1)


s.author = _b02

# ── b06–b07 · the five questions ─────────────────────────────────
# WHY: a business plan feels like a "thick file"; we show the opposite — one notebook page, five
# questions written in Sushma's hand as she says them. The fifth ("what could sink me?") is red
# because it is the one beginners skip.
s = scene("b06", ["b06", "b07"], enter="blur", extra=1.2)
s.svg = notebook(300, 90, 1320, 900, "nb") + f'<path id="nb-strike" class="accent" d="M868 196 q150 -10 300 4" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>'
qs = [("q1", "Who exactly is my customer?", "who"), ("q2", "Why will they choose me?", "why"), ("q3", "What does one unit cost me — and earn me?", "what"),
      ("q4", "How many units do I need to break even?", "how"), ("q5", "What could sink me?", "sink")]
s.html = '<div id="t-file" class="hand" style="position:absolute;left:440px;top:150px;font-size:70px;opacity:0">A business plan ≠ <span style="position:relative">a thick file</span></div>'
s.html += '<div id="t-five" class="hand" style="position:absolute;left:440px;top:250px;font-size:70px;color:#2F9BD6;opacity:0">= honest answers to five questions</div>'
s.html += "".join(f'<div id="{i}" class="hand" style="position:absolute;left:440px;top:{380 + k * 110}px;font-size:64px;opacity:0;color:{HUE["phone"] if i == "q5" else INK}">{k + 1}. {t}</div>' for k, (i, t, _) in enumerate(qs))


def _b06(s):
    s.write("#t-file", s.T("business", vo="b06"), .9)
    s.draw("#nb-strike", s.T("thick", vo="b06") + .3, .4)
    s.write("#t-five", s.T("honest", vo="b06"), 1.0)
    s.fx("page", .2, .35)
    for i, _, w in qs:
        t = s.T(w, vo="b07") if w != "what" else s.T("what", vo="b07")
        s.write(f"#{i}", t - .05, .9)
        s.fx("marker", t, .3)


s.author = _b06

# ── b08 · time ───────────────────────────────────────────────────
# WHY: "it takes time" is a road, not a number — months are milestones you travel past. The
# survival statistic is shown as five stalls where one goes dark, and it is labelled as US data
# because India does not track tiny businesses (we say so rather than invent a number).
s = scene("b08", ["b08"], enter="blur", extra=1.4)
stalls = "".join(f'<g id="st{i}" class="ink"><path class="mk" d="M{1180 + i * 130} 820 h96 v-70 h-96 Z" fill="{HUE["chai"]}" stroke="none"/><path d="{rect(1180 + i * 130, 750, 96, 70)}"/><path d="{poly([(1170 + i * 130, 750), (1186 + i * 130, 720), (1270 + i * 130, 720), (1286 + i * 130, 750)])}"/></g>' for i in range(5))
s.svg = road(140, 1780, 460, "rd") + "".join(f'<g id="mk{i}" class="ink" style="opacity:0"><path d="{line(x, y - 60, x, y + 20)}"/><path class="mk" d="M{x} {y - 60} l50 14 l-50 14 Z" fill="{c}" stroke="none"/></g>' for i, (x, y, c) in enumerate(((330, 410, HUE["copy"]), (900, 470, HUE["riya"]), (1600, 420, HUE["chai"])))) + stalls
s.html = f'''
  <div class="tag" id="b08-tag" style="opacity:0">How long it really takes</div>
  <div id="m1" class="hand" style="position:absolute;left:370px;top:240px;font-size:52px;opacity:0">Months 0–2<br/><span style="font-size:40px;color:#4A5470">a spot + the papers</span></div>
  <div id="m2" class="hand" style="position:absolute;left:820px;top:520px;font-size:52px;opacity:0">Months 2–6<br/><span style="font-size:40px;color:#4A5470">which hours sell, which waste milk</span></div>
  <div id="m3" class="hand" style="position:absolute;left:1640px;top:250px;font-size:52px;opacity:0">Then:<br/><span style="font-size:40px;color:#4A5470">break-even?</span></div>
  <div id="stat" style="position:absolute;left:220px;top:760px;width:900px;font-size:40px;line-height:1.3;opacity:0"><b style="font-size:76px;letter-spacing:-.03em">~1 in 5</b><br/>new businesses close within their first year</div>
  <div class="src" id="b08-src" style="opacity:0">Source · US Bureau of Labor Statistics, business survival (79.6% survive year 1). India does not track survival of micro stalls.</div>'''


def _b08(s):
    s.rise("#b08-tag", .3, .6)
    s.draw("#rd-p", s.T("takes") - .2, 2.4, "power1.inOut")
    for i, (w, d) in enumerate((("months", "m1"), ("months", "m2"))):
        t = s.T(w, nth=i)
        s.a(f'tl.fromTo("#mk{i}", {{ opacity: 0, scale: .4 }}, {{ opacity: 1, scale: 1, duration: .4, ease: "back.out(2)" }}, {t:.2f});')
        s.write(f"#{d}", t + .2, .8)
    t_gov = s.T("government")
    s.a(f'tl.fromTo("#mk2", {{ opacity: 0, scale: .4 }}, {{ opacity: 1, scale: 1, duration: .4, ease: "back.out(2)" }}, {t_gov - 1.0:.2f});')
    s.write("#m3", t_gov - .8, .7)
    s.a(f'tl.fromTo("[id^=st]", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: .4, stagger: .1, ease: "back.out(2)" }}, {t_gov:.2f});')
    s.rise("#stat", s.T("one", after=t_gov - .1), .5)
    s.a(f'tl.to("#st4", {{ opacity: .15, filter: "grayscale(1)", duration: .6 }}, {s.T("close") :.2f});')
    s.rise("#b08-src", t_gov, .5)
    s.a(f'tl.fromTo("#st0", {{ x: 0 }}, {{ x: 0, duration: .01 }}, 0);')
    for i in range(5):
        s.boil(f"#st{i}", 120 + i, 1.4, .5)


s.author = _b08

# ── b09–b10 · three circles ──────────────────────────────────────
# WHY: choosing an idea is an overlap, so it is drawn as one: three circles arrive as they are
# named, the middle glows gold. Then the labels turn into Sushma's own answers, so the abstract
# model lands on a person the learner already knows.
s = scene("b09", ["b09", "b10"], enter="blur", extra=1.2)
vsvg, centers = venn(960, 560, 270, "vn")
s.svg = vsvg + f'<path id="glow" d="{ellipse(960, 520, 90, 90, 3)}" fill="{HUE["gold"]}" opacity="0"/>'
labels = [("l0", centers[0], "What you're good at", "great chai"), ("l1", centers[1], "What people near you need", "her street needed it"), ("l2", centers[2], "What you can start small", "a kettle + a counter")]
POS = {"l0": (110, 330, 380, "right"), "l1": (1400, 330, 420, "left"), "l2": (1260, 860, 520, "left")}
s.html = "".join(f'''<div id="{i}" style="position:absolute;left:{POS[i][0]}px;top:{POS[i][1]}px;width:{POS[i][2]}px;text-align:{POS[i][3]};opacity:0">
    <div class="hand" style="font-size:56px;line-height:1">{a}</div><div id="{i}b" class="hand" style="font-size:52px;color:{HUE['phone']};opacity:0;margin-top:6px">{b}</div></div>''' for i, (x, y), a, b in labels)
s.html += '<div class="tag" id="b09-tag" style="opacity:0">Choosing your idea</div>'


def _b09(s):
    s.rise("#b09-tag", .3, .6)
    for k, w in enumerate(("good", "people", "start")):
        t = s.T(w, vo="b09")
        s.a(f'tl.fromTo("#vn{k}-w", {{ opacity: 0, scale: .6, transformOrigin: "{centers[k][0]:.0f}px {centers[k][1]:.0f}px" }}, {{ opacity: 1, scale: 1, duration: .6, ease: "back.out(1.5)" }}, {t - .15:.2f});')
        s.rise(f"#l{k}", t, .5)
        s.fx("pop", t, .35)
        s.boil(f"#vn{k}", 140 + k, 1.6, .4)
    t_end = s.end_of("b09")
    s.a(f'tl.fromTo("#glow", {{ opacity: 0, scale: .5, transformOrigin: "960px 520px" }}, {{ opacity: .85, scale: 1, duration: .8, ease: "power2.out" }}, {t_end - .6:.2f});')
    for k, w in enumerate(("great", "street", "kettle")):
        s.write(f"#l{k}b", s.T(w, vo="b10"), .7)


s.author = _b09

# ── b11 · quest + outro ──────────────────────────────────────────
# WHY: the lesson ends with the learner doing the maths on their own idea — the same three
# numbers from 5.1 — so the quest card reuses the notebook ticks. Then the GAME mark, once.
s = scene("b11", ["b11"], enter="blur", extra=4.2)
s.svg = f'<g id="qc" class="ink"><path class="mk" d="M300 150 h1320 v640 h-1320 Z" fill="#FFFDF8" stroke="none"/><path d="{rect(300, 150, 1320, 640, 3)}"/></g>'
items = [("i1", "Pick one thing you could sell", "pick"), ("i2", "Cost of one unit · your price", "work"), ("i3", "Units a day to break even", "how")]
s.html = '<div id="qt" style="position:absolute;left:380px;top:200px;font-size:30px;letter-spacing:.16em;color:#A86A00">YOUR QUEST · WEEK 5 &nbsp;&nbsp;·&nbsp;&nbsp;◆ +150 XP</div><div id="qh" style="position:absolute;left:380px;top:250px;width:1180px;font-size:76px;font-weight:700;letter-spacing:-.03em">Do the maths on <span class="hand" style="font-weight:700;color:#B86400">your</span> idea.</div>'
s.html += "".join(f'<div id="{i}" style="position:absolute;left:400px;top:{410 + k * 110}px;display:flex;align-items:center;gap:30px;opacity:0"><div id="{i}k" style="width:60px;height:60px;border-radius:16px;border:4px solid {HUE["chai"]};display:flex;align-items:center;justify-content:center;font-size:40px;color:{HUE["chai"]}">✓</div><div class="hand" style="font-size:64px">{t}</div></div>' for k, (i, t, _) in enumerate(items))
s.html += f'''<div id="logo" style="position:absolute;left:0;right:0;top:860px;text-align:center;opacity:0"><span style="font-family:'Playfair Display',serif;font-weight:700;font-size:72px;letter-spacing:.08em;color:#14235C">GAME</span><div style="font-size:28px;color:{HUE['phone']}">Global Academy of Management and Entrepreneurship</div></div>'''


def _b11(s):
    s.rise("#qt", .3, .5); s.rise("#qh", s.T("quest") - .1, .6)
    for i, _, w in items:
        t = s.T(w)
        s.rise(f"#{i}", t - .1, .5)
        s.fx("pop", t + .6, .35)
    s.rise("#logo", s.end_of("b11") + .6, .8)
    s.boil("#qc", 150, 1.2, .15)


s.author = _b11

if __name__ == "__main__":
    assemble(ROOT, "GAME · Lesson 5.2 · Sushma's first six months", scenes, amb="street.mp3", amb_scenes=("b01",))
