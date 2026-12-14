#!/usr/bin/env python3
"""
GAME · Lesson 5.1 · The real maths of a chai tapri.

Every scene states WHY it looks the way it does (design reason) next to WHAT it teaches.
Numbers come from ../lesson-chai-economics/facts.json (worked_example is illustrative and says so).
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT.parent))
from lib.handdrawn import INK, PAPER, HUE, GROUND, path, rect, line, poly, ellipse, shop, street_svg, riya_svg
from lib.props import phone, glass, glass_fill_layers, ingredient, tally, notebook, sushma
from lib.engine import Scene, assemble

F = json.load(open(ROOT.parent / "lesson-chai-economics/facts.json"))
W = F["worked_example"]
BASE = W["per_cup_cost"]["base"]["parts"]           # milk 5.40, tea .75, sugar .58, gas .46, cup .60
COST = W["per_cup_cost"]["base"]["total"]           # 7.79
MARGIN = W["gross_margin_per_cup_at_15"]            # 7.21
STEADY = W["monthly_scenarios"]["steady_300_cups_at_15"]
BE = W["break_even_cups_per_day_at_15"]             # 116
SRC = "Worked example · prices: Nandini milk ₹54/L (Nov 2026) · sugar ₹64/kg · LPG 19 kg ₹2,926.50 (Dec 2026) · Bengaluru"

scenes = []


def scene(*a, **k):
    s = Scene(*a, **k)
    scenes.append(s)
    return s


def T_(s, w, **k):
    return s.T(w, **k)


# ── a01 · the reel ───────────────────────────────────────────────
# WHY: the myth lives on a phone, so the lesson opens inside one. Phone held close (fills 90% height)
# = the viewer's own scroll. Bright saturated reel vs calm paper = the hype vs the maths.
s = scene("a01", ["a01"], enter="dip", exit="cut", push=1)
s.lead = 2.2  # build in: 2 s of street and morning sound before anyone speaks
_st1 = street_svg()
wide = ('<g id="w-wide"><g id="w-wide-cam" style="transform-origin:1338px 681px">'
        + '<g transform="translate(-200 0)">' + _st1[0] + '</g>'
        + f'<g class="ink">{path(line(-100, GROUND, 2100, GROUND, 4))}{path(line(-100, GROUND + 70, 2100, GROUND + 70, 4))}</g>'
        + shop("chai", 260, 560, 460, "CHAI · ₹15", HUE["chai"], path(ellipse(430, GROUND - 205, 46, 40)))
        + riya_svg()
        + '<g id="mini-ph"><path d="M1322 650 h30 v52 h-30 Z" fill="#20283F"/><path d="M1326 656 h22 v38 h-22 Z" fill="#FFD84D"/></g>'
        + '</g></g>')
phone_layer = ('<g id="w-phone" style="opacity:0">' + phone(700, 60, 520, 960, "ph")
               + '<g id="reel"><path d="M726 130 h468 v810 h-468 Z" fill="#FFD84D" stroke="none"/>'
               + '<path d="M726 560 h468 v380 h-468 Z" fill="#E5484D" stroke="none" opacity=".85"/></g></g>')
med = (f'<g id="w-med" style="opacity:0"><g transform="translate(-420 -980) scale(2.3)">' + riya_svg().replace('id="riya-w"', 'id="riya-w2"').replace('id="riya"', 'id="riya2"').replace('id="r-head"', 'id="r2-head"').replace('id="r-', 'id="rx-') + '</g></g>')
s.svg = wide + phone_layer + med
s.html = '''
  <div id="reel-t1" class="hand" style="position:absolute;left:760px;top:190px;width:400px;font-size:84px;line-height:.95;color:#1B2A5E;opacity:0">CHAI STALL</div>
  <div id="reel-t2" class="hand" style="position:absolute;left:760px;top:330px;width:420px;font-size:120px;line-height:.9;color:#E5484D;opacity:0">₹1 LAKH</div>
  <div id="reel-t3" class="hand" style="position:absolute;left:760px;top:450px;width:420px;font-size:84px;color:#1B2A5E;opacity:0">A DAY!!</div>
  <div id="reel-likes" style="position:absolute;left:1100px;top:640px;font-size:30px;color:#fff;font-weight:700;opacity:0;text-align:center">♥<br/>2.4M</div>
  <div id="q" class="hand" style="position:absolute;left:1000px;top:360px;font-size:120px;line-height:1;color:#1B2A5E;opacity:0;transform:rotate(-3deg)">Is that<br/>true?</div>'''


def _a01(s):
    s.a('tl.set("#riya-w", { x: 1250, y: 736 }, 0);')
    s.a('tl.set("#riya-w2", { x: 380, y: 736 }, 0);')
    s.a('tl.set("#chai-fills .mk", { clipPath: "inset(0 0% 0 0)" }, 0);')
    # wide shot breathes while the street wakes up
    s.a('tl.fromTo("#w-wide-cam", { scale: 1 }, { scale: 1.06, duration: 2.6, ease: "sine.inOut" }, 0);')
    t_buzz = s.T("buzzes")
    s.a(f'tl.fromTo("#mini-ph", {{ x: -2 }}, {{ x: 2, duration: .06, repeat: 7, yoyo: true, ease: "none" }}, {t_buzz - .1:.2f});')
    s.fx("buzz", t_buzz - .15, .5)
    s.a(f'tl.to("#r-head", {{ rotation: 8, transformOrigin: "0px -170px", duration: .5, ease: "power2.inOut" }}, {t_buzz:.2f});')
    # the push into the phone: the screen becomes the frame (object becomes the world)
    t_reel = s.T("reel")
    s.a(f'tl.to("#w-wide-cam", {{ scale: 9, duration: 1.1, ease: "power3.in" }}, {t_reel - .7:.2f});')
    s.a(f'tl.set("#w-wide", {{ opacity: 0 }}, {t_reel + .4:.2f});')
    s.a(f'tl.set("#w-phone", {{ opacity: 1 }}, {t_reel + .4:.2f});')
    s.a(f'tl.fromTo("#w-phone", {{ scale: 1.25, transformOrigin: "960px 540px", filter: "blur(10px)" }}, {{ scale: 1, filter: "blur(0px)", duration: .5, ease: "power3.out" }}, {t_reel + .4:.2f});')
    s.fx("whoosh", t_reel - .3, .3)
    s.rise("#reel-t1", s.T("chai"), 0.35)
    s.pop("#reel-t2", s.T("lakh") - 0.1, 0.5, 1.4)
    s.rise("#reel-t3", s.T("day"), 0.35)
    s.rise("#reel-likes", s.T("day") + 0.3, 0.4)
    # hard cut back to Riya — a reaction shot, on the word
    t_q = s.T("riya", nth=1)
    s.a(f'tl.set("#w-phone, #reel-t1, #reel-t2, #reel-t3, #reel-likes", {{ opacity: 0 }}, {t_q - .05:.2f});')
    s.a(f'tl.set("#w-med", {{ opacity: 1 }}, {t_q - .05:.2f});')
    s.a(f'tl.fromTo("#w-med", {{ scale: 1.04, transformOrigin: "600px 540px" }}, {{ scale: 1, duration: 3, ease: "power1.out" }}, {t_q - .05:.2f});')
    s.a(f'tl.to("#r2-head", {{ rotation: -10, transformOrigin: "0px -170px", duration: .6, ease: "power2.inOut" }}, {s.T("true") - .3:.2f});')
    s.write("#q", s.T("true") - 0.45, 0.8)
    s.fx("marker", s.T("true") - 0.4, 0.45)
    s.boil("#riya", 31, 1.3, .35); s.boil("#chai-ink", 11)


s.author = _a01

# ── a02 · Sushma's stall ────────────────────────────────────────
# WHY: a person, not a diagram, answers. We return to the exact street from Lesson 1 so the
# learner feels continuity (same world, same chai stall), and Sushma pours — action, not a portrait.
s = scene("a02", ["a02"], enter="whip", exit="cut")
cx = 640
stall = shop("chai", cx, 620, 470, "CHAI · ₹15", HUE["chai"],
             path(ellipse(cx + 170, GROUND - 205, 46, 40)) + "".join(path(rect(cx + 300 + i * 46, GROUND - 216, 26, 44)) for i in range(4)))
_st = street_svg()
s.svg = ('<g transform="translate(-300 0)">' + _st[0] + '</g>' + f'<g id="a02-near" class="ink">{path(line(-100, GROUND, 2100, GROUND, 4))}{path(line(-100, GROUND + 70, 2100, GROUND + 70, 4))}{path(line(1700, GROUND, 1700, 250, 3))}{path(line(1650, 290, 1750, 290))}</g>' + stall
         + sushma(cx + 280, GROUND - 150, "su") + riya_svg())
s.svg += f'<g id="cut-glass" class="ink" style="opacity:0"><path d="{poly([(cx + 300, GROUND - 216), (cx + 326, GROUND - 216), (cx + 322, GROUND - 172), (cx + 304, GROUND - 172)], closed=True)}" style="stroke-width:1.2"/></g>'
s.html = '''<div id="a02-q" class="hand" style="position:absolute;left:1380px;top:250px;font-size:72px;color:#1B2A5E;opacity:0;transform:rotate(-3deg)">"Let's start with<br/>one cup."</div>'''


def _a02(s):
    s.a('tl.set("#riya-w", { x: 1500, y: 736 }, 0);')
    s.a('tl.set("#chai-fills .mk", { clipPath: "inset(0 0% 0 0)" }, 0);')
    s.a(f'tl.fromTo("#su-arm", {{ rotation: 0, transformOrigin: "44px -158px" }}, {{ rotation: 22, duration: .6, ease: "power2.inOut" }}, {s.T("pours") - 0.2:.2f});')
    s.a(f'tl.to("#su-arm", {{ rotation: 0, duration: .6, ease: "power2.inOut" }}, {s.T("pours") + 1.3:.2f});')
    s.fx("pour", s.T("pours"), 0.5)
    s.a(f'tl.fromTo("#su-head", {{ rotation: 0, transformOrigin: "0px -190px" }}, {{ rotation: -6, duration: .25, repeat: 3, yoyo: true, ease: "sine.inOut" }}, {s.T("laughs"):.2f});')
    s.write("#a02-q", s.T("let's") - 0.1, 0.9)
    s.boil("#chai-ink", 11); s.boil("#a02-near", 5, 1.2, .08); s.boil("#su", 41, 1.4, .3); s.boil("#riya", 31, 1.3, .35)
    # match cut: the glass on the counter grows to exactly where the next scene's glass stands
    L = s.length
    s.a(f'tl.fromTo("#cut-glass", {{ opacity: 0 }}, {{ opacity: 1, duration: .2 }}, {L - 1.3:.2f});')
    s.a(f'tl.to("#cut-glass", {{ x: 760 - {cx + 300 + 13}, y: 660 - {GROUND - 194}, scale: 11.5, svgOrigin: "{cx + 300 + 13} {GROUND - 194}", duration: 1.0, ease: "power3.inOut" }}, {L - 1.05:.2f});')
    s.a(f'tl.to("#a02-cam > svg > :not(#cut-glass), #a02-q", {{ opacity: 0, duration: .5 }}, {L - .6:.2f});')


s.author = _a02

# ── a03 + a04 · one cup, exploded ────────────────────────────────
# WHY: "unit economics" is abstract; one glass you can see filling is not. Each ingredient drops
# into the glass on the word that names it, and its price is written beside it — cost literally
# accumulates. Bands are sized by rupee share, so milk visibly dominates (it is 69% of the cost).
s = scene("a03", ["a03", "a04"], enter="cut", exit="cut", extra=1.6)
gx, gb = 760, 920
parts = [("milk", BASE["milk"], "#DDEBFF"), ("tea", BASE["tea"], "#B5651D"), ("sugar", BASE["sugar"], "#FFFFFF"), ("gas", BASE["gas"], "#E5484D"), ("cup", BASE["cup"], "#F5E1C0")]
total = sum(p[1] for p in parts)
layers = [(k, v / total * 0.92, c) for k, v, c in parts]
icons = {"milk": (1280, 230), "tea": (1500, 230), "sugar": (1700, 230), "gas": (1380, 470), "cup": (1620, 470)}
s.svg = (glass_fill_layers(gx, gb, 520, 330, layers, "gl") + glass(gx, gb, 520, 330, "glass")
         + "".join(ingredient(k, x, y, f"ing-{k}") for k, (x, y) in icons.items())
         + f'<path id="sum-line" class="ink" d="M1220 700 L1820 700" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="stroke:{INK};stroke-width:5;fill:none"/>'
         + f'<path id="m-ring" class="accent" d="{ellipse(1530, 935, 190, 70, 4)}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>')
s.html = "".join(f'<div id="pr-{k}" class="hand" style="position:absolute;left:{x - 70}px;top:{y + 95}px;width:140px;text-align:center;font-size:52px;opacity:0">₹{v:.2f}</div>' for (k, (x, y)), v in zip(icons.items(), [p[1] for p in parts]))
s.html += f'''
  <div id="a03-tag" class="tag" style="opacity:0">One cup · cost</div>
  <div id="cost-l" class="hand" style="position:absolute;left:1220px;top:712px;font-size:58px;color:#4A5470;opacity:0">one cup costs</div>
  <div id="cost-v" style="position:absolute;left:1580px;top:708px;font-size:64px;font-weight:700;letter-spacing:-.03em;opacity:0">₹0.00</div>
  <div id="price" class="hand" style="position:absolute;left:1220px;top:790px;font-size:70px;color:{HUE['riya']};opacity:0">Sells for ₹15</div>
  <div id="marg" style="position:absolute;left:1380px;top:890px;font-size:80px;font-weight:700;letter-spacing:-.04em;color:{HUE['phone']};opacity:0">₹{MARGIN:.2f} left</div>
  <div class="src" id="a03-src" style="opacity:0">{SRC}</div>'''


def _a03(s):
    s.rise("#a03-tag", .3)
    s.a('tl.set("#glass", { opacity: 1 }, 0);')  # match cut: the glass is already there
    cues = {"milk": ("millilitres", None), "tea": ("tea", None), "sugar": ("sugar", None), "gas": ("gas", None), "cup": ("paper", None)}
    for k, (w, _) in cues.items():
        t = s.T(w, vo="a03")
        s.a(f'tl.fromTo("#ing-{k}-w", {{ opacity: 0, y: -60 }}, {{ opacity: 1, y: 0, duration: .5, ease: "back.out(1.6)" }}, {t - 0.1:.2f});')
        s.rise(f"#pr-{k}", t + 0.35, .4)
        s.a(f'tl.fromTo("#gl-{k}", {{ clipPath: "inset(100% 0 0 0)" }}, {{ clipPath: "inset(0% 0 0 0)", duration: .7, ease: "power2.out" }}, {t + 0.2:.2f});')
        s.fx("pop", t + 0.3, 0.35)
        s.boil(f"#ing-{k}", 50 + len(k), 1.5, .5)
    t_sum = s.T("add", vo="a04")
    s.draw("#sum-line", t_sum - 0.1, .5)
    s.rise("#cost-l", t_sum + .1, .4)
    s.a(f'tl.set("#cost-v", {{ opacity: 1 }}, {t_sum + .2:.2f});')
    s.count("#cost-v", t_sum + .2, 0, COST, 1.4, "2", "₹")
    s.write("#price", s.T("sells", vo="a04"), .7)
    s.fx("marker", s.T("sells", vo="a04"), .4)
    s.rise("#marg", s.T("leaves", vo="a04"), .5)
    s.draw("#m-ring", s.T("seven", vo="a04", nth=1) - .1, .6)
    s.fx("marker2", s.T("seven", vo="a04", nth=1) - .1, .5)
    s.rise("#a03-src", s.T("add", vo="a04"), .5)
    s.boil("#glass", 61, 1.2, .2)


s.author = _a03

# ── a05 + a06 · the day, then the month ──────────────────────────
# WHY: the learner's mistake is stopping at "per cup × cups". So money is shown as one bar that
# fills (the day's margin × 30), then visibly loses chunks — rent, helper, the rest — leaving what
# Sushma keeps. Subtraction is something you watch happen, not a line in a table.
s = scene("a05", ["a05", "a06"], enter="cut", exit="whip", extra=1.6)
contrib = STEADY["contribution"]
fixed = W["monthly_fixed_costs_assumed"]["basic"]
keep = STEADY["net_profit_before_owner_salary"]
bx, by, bw, bh = 260, 560, 1400, 130
sc_ = bw / contrib
chunks = [("rent", fixed["rent"], "#2F9BD6", "Rent ₹10,000"), ("helper", fixed["helper_wage"], "#7C5CFF", "Helper ₹12,000"),
          ("misc", fixed["misc_water_power_cleaning_wastage_licences"], "#9AA2B8", "Water, power, wastage ₹3,000")]
x = bx + bw
chunk_svg = ""
for k, v, c, lab in chunks:
    w_ = v * sc_
    x -= w_
    chunk_svg += f'<g id="ch-{k}"><path d="M{x:.0f} {by} h{w_:.0f} v{bh} h{-w_:.0f} Z" fill="{c}" stroke="none"/><text x="{x + w_ / 2:.0f}" y="{by + bh + 60}" text-anchor="middle" class="hand" font-size="40" fill="{INK}">{ {"rent": "Rent", "helper": "Helper", "misc": "Other"}[k] }</text></g>'
s.svg = (tally(460, 300, "tally")
         + f'<g id="bar"><path id="bar-fill" class="mk" d="M{bx} {by} h{bw} v{bh} h{-bw} Z" fill="{HUE["gold"]}" stroke="none"/></g>'
         + f'<g class="ink" id="bar-ink"><path d="{rect(bx, by, bw, bh, 2)}"/></g>' + chunk_svg)
s.html = f'''
  <div id="a05-tag" class="tag" style="opacity:0">A steady month · 300 cups a day</div>
  <div id="tally-n" style="position:absolute;left:400px;top:272px;width:120px;text-align:center;font-size:44px;font-weight:700" class="tnum">0</div>
  <div id="day-eq" class="hand" style="position:absolute;left:660px;top:230px;font-size:76px;opacity:0">₹7.21 × 300 ≈ <span style="color:{HUE['riya']}">₹2,160</span> a day</div>
  <div id="m-lab" style="position:absolute;left:{bx}px;top:{by - 70}px;font-size:36px;color:#4A5470;opacity:0">After ingredients, a month brings in <b style="color:{INK}">₹{contrib:,}</b></div>
  <div id="keep" style="position:absolute;left:{bx}px;top:850px;font-size:88px;font-weight:700;letter-spacing:-.04em;opacity:0">≈ ₹{round(keep, -2):,.0f} <span class="hand" style="font-weight:700;font-size:70px;color:{HUE['phone']}">for 12 hours a day</span></div>
  <div class="src" id="a05-src" style="opacity:0">Worked example · rent: Bengaluru kiosk asking rent · helper wage assumed · owner's own time unpaid</div>'''


def _a05(s):
    s.rise("#a05-tag", .3)
    t300 = s.T("three", vo="a05")
    s.a(f'tl.fromTo("#tally", {{ opacity: 0, scale: .8, transformOrigin: "460px 300px" }}, {{ opacity: 1, scale: 1, duration: .5, ease: "back.out(1.6)" }}, .3);')
    s.count("#tally-n", t300 - .3, 0, 300, 1.4)
    s.fx("tick", t300 - .3, .4)
    s.write("#day-eq", s.T("roughly", vo="a05"), .9)
    s.fx("coins", s.T("roughly", vo="a05") + .6, .45)
    t_rent = s.T("rent", vo="a06")
    s.rise("#m-lab", s.T("month", vo="a05") - .2, .5)
    s.a(f'tl.fromTo("#bar-fill", {{ clipPath: "inset(0 100% 0 0)" }}, {{ clipPath: "inset(0 0% 0 0)", duration: 1.0, ease: "power2.out" }}, {s.T("month", vo="a05"):.2f});')
    s.a(f'tl.fromTo("#bar-ink", {{ opacity: 0 }}, {{ opacity: 1, duration: .3 }}, {s.T("month", vo="a05"):.2f});')
    for k, w in (("rent", "rent"), ("helper", "helper"), ("misc", "water")):
        t = s.T(w, vo="a06")
        s.a(f'tl.fromTo("#ch-{k}", {{ opacity: 0, y: 0 }}, {{ opacity: 1, duration: .35 }}, {t - .05:.2f});')
    t_take = s.T("take", vo="a06")
    for i, (k, *_r) in enumerate(chunks):
        s.a(f'tl.to("#ch-{k}", {{ y: 180 + {i} * 30, rotation: {8 - i * 6}, opacity: 0, duration: .7, ease: "power3.in" }}, {t_take + i * .12:.2f});')
    s.fx("whoosh", t_take, .35)
    kept = 100 - keep / contrib * 100
    s.a(f'tl.to("#bar-fill", {{ clipPath: "inset(0 {kept:.1f}% 0 0)", duration: .8, ease: "power2.inOut" }}, {t_take + .3:.2f});')
    s.a(f'tl.to("#bar-ink", {{ clipPath: "inset(-10px {kept:.1f}% -10px -10px)", duration: .8, ease: "power2.inOut" }}, {t_take + .3:.2f});')
    s.rise("#keep", s.T("close", vo="a06"), .6)
    s.rise("#a05-src", t_rent, .5)
    s.boil("#tally", 71, 1.4, .4); s.boil("#bar-ink", 72, 1.0, .1)


s.author = _a05

# ── a07 + a08 · the ₹1 lakh test ─────────────────────────────────
# WHY: 6,667 is too big to feel. So we make it physical: a clock face spins through 12 hours
# while a counter races past, and "9 cups every minute" is drawn as nine glasses in a row —
# a pace no one can pour. Then the reel returns and gets crossed out: the myth dies on screen.
s = scene("a07", ["a07", "a08"], enter="whip", exit="cut", extra=1.4)
glasses = "".join(glass(250 + i * 150, 900, 150, 90, f"g9-{i}") for i in range(9))
s.svg = (f'<g class="ink" id="clock"><path d="{ellipse(1500, 380, 230, 230, 2)}"/>'
         + "".join(path(line(1500 + 200 * __import__("math").cos(a / 6 * 3.1416), 380 + 200 * __import__("math").sin(a / 6 * 3.1416),
                             1500 + 222 * __import__("math").cos(a / 6 * 3.1416), 380 + 222 * __import__("math").sin(a / 6 * 3.1416))) for a in range(12))
         + '</g><g id="hand-w"><g id="hand" class="ink"><path d="M1500 380 L1500 200"/></g></g>'
         + f'<g id="nine">{glasses}</g>'
         + f'<path id="x1" class="accent" d="M140 160 L1020 420" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>'
         + f'<path id="x2" class="accent" d="M1020 160 L140 420" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>')
s.html = f'''
  <div id="a07-tag" class="tag" style="opacity:0">The ₹1 lakh test</div>
  <div id="claim" class="hand" style="position:absolute;left:150px;top:180px;font-size:110px;line-height:1;opacity:0">₹1 lakh a day<br/><span style="font-size:60px;color:#4A5470">in sales, at ₹15 a cup</span></div>
  <div id="cups" style="position:absolute;left:150px;top:470px;font-size:150px;font-weight:700;letter-spacing:-.05em;line-height:1;opacity:0"><span id="cups-n">0</span> <span style="font-size:60px;font-weight:500;color:#4A5470">cups</span></div>
  <div id="pace" class="hand" style="position:absolute;left:250px;top:930px;font-size:58px;color:{HUE['phone']};opacity:0">9 cups. Every minute. For 12 hours.</div>
  <div id="profit" style="position:absolute;left:1180px;top:700px;width:640px;font-size:46px;line-height:1.25;opacity:0">₹1 lakh a day in <b>profit</b>?<br/><span style="font-size:110px;font-weight:700;letter-spacing:-.05em">~13,900</span> cups</div>
  <div id="verdict" class="hand" style="position:absolute;left:150px;top:640px;width:1000px;font-size:74px;line-height:1.05;opacity:0">Not lying about the chai.<br/><span style="color:{HUE['phone']}">Lying about the maths.</span></div>'''


def _a07(s):
    s.rise("#a07-tag", .3)
    s.write("#claim", s.T("one", vo="a07"), .9)
    t_cups = s.T("more", vo="a07")
    s.a(f'tl.set("#cups", {{ opacity: 1 }}, {t_cups:.2f});')
    s.count("#cups-n", t_cups, 0, 6667, 1.8)
    s.fx("tick", t_cups, .45)
    s.a(f'tl.fromTo("#clock", {{ opacity: 0 }}, {{ opacity: 1, duration: .4 }}, {t_cups:.2f});')
    t_nine = s.T("nine", vo="a07")
    s.a(f'tl.fromTo("#hand", {{ rotation: 0, transformOrigin: "1500px 380px" }}, {{ rotation: 720, duration: 4.5, ease: "power1.inOut" }}, {t_nine - .2:.2f});')
    s.a(f'tl.fromTo("#nine > g", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: .3, stagger: .09, ease: "back.out(2)" }}, {t_nine:.2f});')
    s.write("#pace", s.T("every", vo="a07"), .9)
    t_p = s.T("profit", vo="a08")
    s.a(f'tl.to("#cups, #nine, #pace, #claim", {{ opacity: .18, duration: .4 }}, {t_p - .6:.2f});')
    s.rise("#profit", t_p - .2, .5)
    t_v = s.T("wasn't", vo="a08")
    s.a(f'tl.to("#cups, #nine, #pace, #clock, #hand-w, #profit", {{ opacity: 0, duration: .3 }}, {t_v - .3:.2f});')
    s.a(f'tl.to("#claim", {{ opacity: 1, duration: .3 }}, {t_v - .3:.2f});')
    s.draw("#x1", t_v, .35); s.draw("#x2", t_v + .25, .35)
    s.fx("marker2", t_v, .55)
    s.write("#verdict", t_v + .3, 1.2)
    s.boil("#clock", 81, 1.2, .2); s.boil("#nine > g", 82, 1.4, .6)


s.author = _a07

# ── a09 · the rule ───────────────────────────────────────────────
# WHY: the one idea to keep is written into Riya's notebook — the learner's own page, not a
# slide. Three lines, three underlines, one number (116) circled: the thing to remember.
s = scene("a09", ["a09"], enter="page", exit="cut", extra=1.8)
s.svg = notebook(360, 120, 1200, 860, "nb") + f'<path id="nb-ring" class="accent" d="{ellipse(1180, 790, 170, 72, 4)}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>'
rows = [("r1", "Profit is decided one cup at a time.", 250), ("r2", "1 · Cost per unit", 400), ("r3", "2 · Margin per unit", 520), ("r4", "3 · Units to break even", 640)]
s.html = "".join(f'<div id="{i}" class="hand" style="position:absolute;left:500px;top:{y}px;font-size:{78 if i == "r1" else 70}px;opacity:0;color:{HUE["phone"] if i == "r1" else INK}">{t}</div>' for i, t, y in rows)
s.html += f'<div id="r5" class="hand" style="position:absolute;left:1030px;top:745px;font-size:82px;opacity:0">≈ {int(BE)} cups/day</div>'


def _a09(s):
    s.write("#r1", s.T("profit"), 1.1)
    s.fx("marker", s.T("profit"), .4)
    s.write("#r2", s.T("cost"), .6)
    s.write("#r3", s.T("margin"), .6)
    s.write("#r4", s.T("break"), .7)
    s.write("#r5", s.T("hundred"), .7)
    s.draw("#nb-ring", s.T("every") - .2, .6)
    s.fx("marker2", s.T("every") - .2, .5)


s.author = _a09

# ── a10 · the line that hooks the next lesson ────────────────────
# WHY: a cliffhanger needs a face. Sushma close up, smiling — then her smile drops on "almost
# finished me". The quote is handwritten in a speech bubble, so it reads as her voice, not ours.
s = scene("a10", ["a10"], enter="cut", exit="dip", extra=1.8)
s.svg = (f'<g id="su-big" style="transform:translate(560px,1020px) scale(2.4)">{sushma(0, 0, "sb")}</g>'
         + f'<g id="bub-w" style="opacity:0"><g id="bub" class="ink"><path class="mk" d="{ellipse(1340, 380, 440, 230, 4, 18)}" fill="#FFFFFF" stroke="none"/><path d="{ellipse(1340, 380, 440, 230, 4, 18)}"/><path d="M960 520 L880 600 L1010 560"/></g></g>')
s.html = f'''
  <div id="qa" class="hand" style="position:absolute;left:1000px;top:250px;width:700px;font-size:70px;line-height:1.05;opacity:0">"The numbers were the easy part.</div>
  <div id="qb" class="hand" style="position:absolute;left:1000px;top:400px;width:720px;font-size:70px;line-height:1.05;color:{HUE['phone']};opacity:0">The first six months almost finished me."</div>'''


def _a10(s):
    s.a(f'tl.fromTo("#bub-w", {{ opacity: 0, scale: .7, transformOrigin: "960px 560px" }}, {{ opacity: 1, scale: 1, duration: .6, ease: "back.out(1.5)" }}, {s.T("numbers") - .4:.2f});')
    s.write("#qa", s.T("numbers"), 1.1)
    s.write("#qb", s.T("first"), 1.4)
    s.a(f'tl.to("#sb-mouth", {{ scaleY: -1, transformOrigin: "0px -190px", duration: .3 }}, {s.T("first"):.2f});')
    s.a(f'tl.to("#sb-head", {{ rotation: 6, transformOrigin: "0px -190px", duration: .8, ease: "power2.inOut" }}, {s.T("almost"):.2f});')
    s.boil("#bub", 91, 2, .4); s.boil("#sb", 92, 1.2, .3)


s.author = _a10

# ── a11 · the hook card ──────────────────────────────────────────
# WHY: the question is the end card, so the lesson ends open, not closed. The next lesson's
# number sits in the same orange tile as its stage, so the learner knows where to go.
s = scene("a11", ["a11"], enter="dip", extra=3.6)
s.html = f'''
  <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
    <div id="h1" class="hand" style="font-size:150px;line-height:1;opacity:0">What happened to <span style="color:{HUE['chai']}">Sushma?</span></div>
    <div id="h2" style="margin-top:60px;display:flex;align-items:center;gap:28px;opacity:0">
      <div style="width:120px;height:120px;border-radius:32px;background:{HUE['expertise'] if 'expertise' in HUE else '#7C5CFF'};color:#fff;display:flex;align-items:center;justify-content:center;font-family:'Playfair Display',serif;font-weight:700;font-size:76px">E</div>
      <div style="text-align:left"><div style="font-size:30px;letter-spacing:.16em;color:#4A5470">NEXT · LESSON 5.2</div><div style="font-size:64px;font-weight:700;letter-spacing:-.03em">Sushma's first six months</div></div>
    </div>
    <div id="h3" style="margin-top:70px;font-family:'Playfair Display',serif;font-weight:700;font-size:54px;letter-spacing:.08em;color:#14235C;opacity:0">GAME</div>
  </div>'''


def _a11(s):
    s.write("#h1", s.T("what") - .1, 1.2)
    s.rise("#h2", s.T("next") - .2, .6)
    s.fx("pop", s.T("next"), .4)
    s.rise("#h3", s.T("next") + 1.0, .6)


s.author = _a11

if __name__ == "__main__":
    assemble(ROOT, "GAME · Lesson 5.1 · The real maths of a chai tapri", scenes, amb="street.mp3", amb_scenes=("a01", "a02"))
