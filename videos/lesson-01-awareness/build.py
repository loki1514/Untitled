#!/usr/bin/env python3
"""
Builds the HyperFrames composition for GAME Lesson 1 from script.json + assets/vo/*.wav.

The voice is the clock: every scene lasts as long as its narration plus breathing room, and every
on-screen word lands when the narrator says it (estimated from its position in the line).
Swap the voice (e.g. ElevenLabs) by replacing assets/vo/<scene>.wav and re-running:

    python3 build.py && npx hyperframes check && npx hyperframes render
"""
import json, subprocess, html, re
from pathlib import Path

ROOT = Path(__file__).parent
SCRIPT = dict(json.load(open(ROOT / "script.json")))
LEAD, TAIL = 0.7, 1.1           # silence before / after each line
STING, OUTRO, PAUSE = 5.0, 7.0, 4.5

HUE = {"awareness": "#F5A524", "nurture": "#2BB673", "interest": "#2F9BD6", "desire": "#E5484D",
       "expertise": "#7C5CFF", "action": "#14235C", "gold": "#E3A42B", "navy": "#14235C", "red": "#E1251B"}


def dur(sid):
    p = ROOT / "assets" / "vo" / f"{sid}.wav"
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))


def at(sid, phrase, frac=0.0):
    """Seconds (scene-local) when the narrator reaches `phrase` in scene `sid`'s line."""
    text = SCRIPT[sid]
    i = text.lower().find(phrase.lower())
    if i < 0:
        raise SystemExit(f"{sid}: phrase not found: {phrase}")
    i += int(len(phrase) * frac)
    return round(LEAD + dur(sid) * (i / len(text)), 2)


# ───────────────────────────── shared scene shell ─────────────────────────────
BASE_CSS = """
#root{position:absolute;inset:0;font-family:Inter,sans-serif;color:#0B1530;}
.ey{font-size:28px;letter-spacing:.16em;text-transform:uppercase;color:#4A5470;font-weight:400}
.h1{font-size:112px;line-height:1.0;letter-spacing:-.045em;font-weight:700}
.h2{font-size:76px;line-height:1.05;letter-spacing:-.035em;font-weight:700}
.lead{font-size:40px;line-height:1.35;color:#3A4562;letter-spacing:-.01em}
.serif{font-family:'Playfair Display',serif;font-style:italic;font-weight:400;letter-spacing:-.01em}
.glass{background:rgba(255,255,255,.62);border:1.5px solid rgba(255,255,255,.85);border-radius:36px;
 box-shadow:inset 0 2px 0 rgba(255,255,255,.95),0 2px 4px rgba(11,21,48,.04),0 30px 80px -30px rgba(11,21,48,.28)}
.center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.src{position:absolute;left:160px;bottom:110px;font-size:28px;color:#4A5470;letter-spacing:.01em}
"""


def scene(sid, length, body, js, css=""):
    """One sub-composition: soft entrance, soft exit, timeline registered last."""
    return f"""<template>
  <style>{BASE_CSS}{css}</style>
  <div id="root" data-composition-id="{sid}" data-width="1920" data-height="1080">
    <div id="{sid}-wrap" style="position:absolute;inset:0">
{body}
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    const W = "#{sid}-wrap";
    tl.fromTo(W, {{ opacity: 0, filter: "blur(14px)", y: 26 }}, {{ opacity: 1, filter: "blur(0px)", y: 0, duration: 0.9, ease: "expo.out" }}, 0);
{js}
    tl.to(W, {{ opacity: 0, filter: "blur(14px)", y: -18, duration: 0.55, ease: "power2.in" }}, {length - 0.6:.2f});
    window.__timelines["{sid}"] = tl;
  </script>
</template>
"""


def rise(sel, t, d=1.0, y=40):
    return f'    tl.fromTo("{sel}", {{ opacity: 0, y: {y}, filter: "blur(10px)" }}, {{ opacity: 1, y: 0, filter: "blur(0px)", duration: {d}, ease: "expo.out" }}, {t});\n'


def words(id_prefix, text, cls="", style=""):
    """Split a line into word spans so they can land one by one."""
    out = []
    for i, w in enumerate(text.split(" ")):
        out.append(f'<span id="{id_prefix}{i}" style="display:inline-block;{style}" class="{cls}">{html.escape(w)}&nbsp;</span>')
    return "".join(out)


def words_in(id_prefix, n, t, step=0.11):
    return "".join(rise(f"#{id_prefix}{i}", round(t + i * step, 2), 0.8, 28) for i in range(n))


# ───────────────────────────── scenes ─────────────────────────────
S = {}  # sid -> (length, html)


def s01():
    # Sting: 64 particles spiral in and resolve into the GAME wordmark.
    import math
    dots, js = [], []
    for i in range(64):
        a = i * 2.39996
        r = 520 + (i * 37) % 260
        x, y = math.cos(a) * r, math.sin(a) * r * 0.62
        hue = list(HUE.values())[i % 6]
        dots.append(f'<div id="s01-d{i}" style="position:absolute;left:960px;top:500px;width:10px;height:10px;border-radius:50%;background:{hue}"></div>')
        js.append(f'    tl.fromTo("#s01-d{i}", {{ x: {x:.0f}, y: {y:.0f}, opacity: 0.35, scale: 1.6 }}, {{ x: {math.cos(a)*70:.0f}, y: {math.sin(a)*70*0.3:.0f}, opacity: 1, scale: .6, duration: 1.9, ease: "expo.inOut" }}, {0.05 + (i % 16) * 0.025:.3f});\n')
        js.append(f'    tl.to("#s01-d{i}", {{ opacity: 0, scale: 0, duration: .45, ease: "power2.in" }}, 2.36);\n')
    body = "\n".join(dots) + """
      <div class="center">
        <div id="s01-logo" style="font-family:'Playfair Display',serif;font-weight:700;font-size:200px;letter-spacing:.06em;color:#14235C">GAME<sup style="font-family:Inter;font-size:34px;letter-spacing:0;vertical-align:top">®</sup></div>
        <div id="s01-sub" style="color:#E1251B;font-size:34px;margin-top:6px">Global Academy of Management and Entrepreneurship</div>
        <div id="s01-ln" style="margin-top:48px;height:2px;width:520px;background:linear-gradient(90deg,#F5A524,#2BB673,#2F9BD6,#E5484D,#7C5CFF,#14235C);transform-origin:left center"></div>
      </div>"""
    js.append('    tl.fromTo("#s01-logo", { opacity: 0, scale: .9, filter: "blur(18px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.4, ease: "expo.out" }, 2.05);\n')
    js.append(rise("#s01-sub", 2.6, 1.0, 20))
    js.append('    tl.fromTo("#s01-ln", { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "expo.inOut" }, 2.8);\n')
    S["s01"] = (STING, scene("s01", STING, body, "".join(js)))


def shop(id_, x, label, kind):
    # simple line storefronts: awning + counter + a detail per kind
    detail = {
        "chai": '<path d="M150 210 h50 v40 a25 25 0 0 1 -50 0z M200 220 q22 0 22 18 q0 18 -22 18" />',
        "copy": '<rect x="120" y="200" width="110" height="60" rx="6"/><path d="M135 200 v-30 h80 v30 M140 245 h70"/>',
        "phone": '<rect x="150" y="160" width="50" height="95" rx="10"/><path d="M168 240 h14"/>',
    }[kind]
    return f"""
      <div style="position:absolute;left:{x}px;top:300px;width:360px;text-align:center">
        <svg id="{id_}" viewBox="0 0 350 300" width="350" height="300" fill="none" stroke="#14235C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
          <path class="{id_}-p" d="M30 100 L60 40 H290 L320 100 Z" pathLength="1"/>
          <path class="{id_}-p" d="M30 100 q36 30 72 0 q36 30 72 0 q36 30 72 0 q36 30 72 0" pathLength="1"/>
          <path class="{id_}-p" d="M45 120 V285 H305 V120 M20 285 H330" pathLength="1"/>
          {detail.replace("<path ", f'<path class="{id_}-p" pathLength="1" ').replace("<rect ", f'<rect class="{id_}-p" pathLength="1" ')}
        </svg>
        <div id="{id_}-l" style="font-size:38px;font-weight:700;letter-spacing:-.02em;margin-top:18px">{label}</div>
      </div>"""


def draw(id_, t, d=1.2):
    return (f'    tl.fromTo(".{id_}-p", {{ strokeDasharray: 1, strokeDashoffset: 1 }}, {{ strokeDashoffset: 0, duration: {d}, ease: "power2.inOut", stagger: .12 }}, {t});\n'
            f'    tl.fromTo("#{id_}-l", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: .8, ease: "expo.out" }}, {t + 0.3:.2f});\n')


def s02():
    sid = "s02"; L = dur(sid) + LEAD + TAIL
    body = f"""
      <div class="ey" id="s02-ey" style="position:absolute;left:160px;top:150px">Look around</div>
      <div id="s02-ground" style="position:absolute;left:160px;right:160px;top:584px;height:3px;border-radius:3px;background:#14235C;opacity:.16;transform-origin:left center"></div>
      {shop("s02-a", 230, "The chai stall", "chai")}
      {shop("s02-b", 780, "The photocopy shop", "copy")}
      {shop("s02-c", 1330, "The phone repair counter", "phone")}"""
    js = rise("#s02-ey", 0.3, 0.8, 16) + '    tl.fromTo("#s02-ground", { scaleX: 0 }, { scaleX: 1, duration: 2.2, ease: "expo.inOut" }, 0.4);\n' + draw("s02-a", at(sid, "chai")) + draw("s02-b", at(sid, "photocopy")) + draw("s02-c", at(sid, "phone repair"))
    S[sid] = (L, scene(sid, L, body, js))


def s03():
    sid = "s03"; L = dur(sid) + LEAD + TAIL
    pairs = [("Tired commuters", "hot tea in two minutes", HUE["awareness"]),
             ("No printer at home", "copies on the corner", HUE["interest"]),
             ("A broken phone", "fixed by evening", HUE["desire"])]
    cards = ""
    for i, (p, s, h) in enumerate(pairs):
        cards += f"""
        <div id="s03-c{i}" class="glass" style="position:absolute;left:{200 + i*530}px;top:520px;width:480px;padding:40px 44px;text-align:left">
          <div style="font-size:28px;letter-spacing:.14em;color:#4A5470">PROBLEM</div>
          <div style="font-size:40px;font-weight:700;letter-spacing:-.02em;margin-top:10px">{p}</div>
          <div style="height:2px;background:{h};margin:26px 0;width:80px"></div>
          <div style="font-size:28px;letter-spacing:.14em;color:#4A5470">SOLVED WITH</div>
          <div class="serif" style="font-size:44px;margin-top:8px">{s}</div>
        </div>"""
    body = f"""
      <div style="position:absolute;left:200px;top:200px;width:1520px">
        <div class="h2">{words("s03-w", "Someone noticed a problem —")}<br/><span class="serif" style="font-weight:400" id="s03-s">and decided to solve it.</span></div>
      </div>{cards}"""
    js = words_in("s03-w", 5, at(sid, "someone")) + rise("#s03-s", at(sid, "and decided")) + "".join(rise(f"#s03-c{i}", round(at(sid, "noticed") + 0.35 * i, 2), 1.0, 50) for i in range(3))
    S[sid] = (L, scene(sid, L, body, js))


def s04():
    sid = "s04"; L = dur(sid) + LEAD + TAIL + 1.2
    body = f"""
      <div class="center">
        <div id="s04-tile" style="width:150px;height:150px;border-radius:38px;background:{HUE['awareness']};color:#fff;display:flex;align-items:center;justify-content:center;font-family:'Playfair Display',serif;font-weight:700;font-size:96px;box-shadow:0 30px 60px -20px rgba(245,165,36,.6)">A</div>
        <div class="ey" id="s04-ey" style="margin-top:44px">AN-IDEA · Week 1 · Awareness · Lesson 1</div>
        <div class="h1" id="s04-t" style="margin-top:26px">From job-seeker</div>
        <div class="h1 serif" id="s04-t2" style="font-weight:400;font-size:128px">to job-creator.</div>
      </div>"""
    js = ('    tl.fromTo("#s04-tile", { scale: .4, rotate: -12, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.2, ease: "back.out(1.6)" }, 0.2);\n'
          + rise("#s04-ey", at(sid, "lesson one")) + rise("#s04-t", at(sid, "from job")) + rise("#s04-t2", at(sid, "to job-creator")))
    S[sid] = (L, scene(sid, L, body, js))


def qcard(id_, label, q, color="#0B1530", serif=False):
    return f"""
        <div id="{id_}" class="glass" style="position:absolute;left:260px;right:260px;top:330px;padding:70px 90px">
          <div class="ey">{label}</div>
          <div style="font-size:92px;line-height:1.05;letter-spacing:-.04em;font-weight:{400 if serif else 700};margin-top:22px;color:{color}" class="{'serif' if serif else ''}">{q}</div>
        </div>"""


def s05():
    sid = "s05"; L = dur(sid) + LEAD + TAIL
    body = f"""
      <div class="ey" id="s05-ey" style="position:absolute;left:260px;top:210px">The question most of us are taught</div>
      <div class="glass" id="s05-card" style="position:absolute;left:260px;right:260px;top:330px;padding:70px 90px">
        <div style="font-size:104px;line-height:1.05;letter-spacing:-.045em;font-weight:700">{words("s05-w", "Who will give me a job?")}</div>
      </div>"""
    js = rise("#s05-ey", 0.4, 0.8, 14) + rise("#s05-card", at(sid, "one question"), 1.0, 40) + words_in("s05-w", 6, at(sid, "who will"), 0.14)
    S[sid] = (L, scene(sid, L, body, js))


def s06():
    sid = "s06"; L = dur(sid) + LEAD + TAIL
    body = f"""
      <div id="s06-old" style="position:absolute;left:260px;top:170px;font-size:54px;font-weight:700;letter-spacing:-.03em;color:#9AA2B8">
        Who will give me a job?
        <div id="s06-strike" style="position:absolute;left:-6px;right:-6px;top:52%;height:5px;border-radius:4px;background:{HUE['desire']};transform-origin:left center"></div>
      </div>
      <div class="ey" id="s06-ey" style="position:absolute;left:260px;top:300px;color:#A86A00">The job-creator&rsquo;s question</div>
      <div class="glass" id="s06-card" style="position:absolute;left:260px;right:260px;top:370px;padding:70px 90px">
        <div class="serif" style="font-size:104px;line-height:1.08;letter-spacing:-.02em">{words("s06-w", "What problem can I organise people around?")}</div>
      </div>"""
    js = ('    tl.fromTo("#s06-old", { opacity: 0 }, { opacity: 1, duration: .6 }, 0.2);\n'
          f'    tl.fromTo("#s06-strike", {{ scaleX: 0 }}, {{ scaleX: 1, duration: .7, ease: "expo.inOut" }}, {at(sid, "a job-creator")});\n'
          + rise("#s06-ey", at(sid, "asks a different")) + rise("#s06-card", at(sid, "asks a different", .5)) + words_in("s06-w", 7, at(sid, "what problem"), 0.13))
    S[sid] = (L, scene(sid, L, body, js))


def s06b():
    sid = "s06b"; L = PAUSE
    body = """
      <div class="center">
        <div class="ey" id="s06b-ey">Pause for a moment</div>
        <div class="h2" id="s06b-t" style="margin-top:30px;max-width:1300px">Which question have <span class="serif" style="font-weight:400">you</span> been asking?</div>
        <svg width="120" height="120" viewBox="0 0 120 120" style="margin-top:70px;transform:rotate(-90deg)">
          <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(11,21,48,.1)" stroke-width="6"/>
          <circle id="s06b-ring" cx="60" cy="60" r="50" fill="none" stroke="#E3A42B" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>
        </svg>
      </div>"""
    js = rise("#s06b-ey", 0.3, .8, 14) + rise("#s06b-t", 0.5) + f'    tl.fromTo("#s06b-ring", {{ strokeDashoffset: 1 }}, {{ strokeDashoffset: 0, duration: {PAUSE - 1.4}, ease: "none" }}, 0.7);\n'
    S[sid] = (L, scene(sid, L, body, js))


def dotgrid(prefix, filled, color_on, color_off="rgba(11,21,48,.10)", left=1040, top=250, gap=58, size=40):
    out = []
    for i in range(100):
        r, c = divmod(i, 10)
        col = color_on if i < filled else color_off
        out.append(f'<div id="{prefix}{i}" style="position:absolute;left:{left + c*gap}px;top:{top + r*gap}px;width:{size}px;height:{size}px;border-radius:12px;background:{col}"></div>')
    return "\n".join(out)


def s07():
    sid = "s07"; L = dur(sid) + LEAD + TAIL
    body = f"""
      <div style="position:absolute;left:160px;top:300px;width:820px">
        <div class="ey" id="s07-ey">India&rsquo;s employability rate</div>
        <div id="s07-n" style="font-size:230px;font-weight:700;letter-spacing:-.06em;line-height:1;margin-top:20px;color:#14235C">0.00%</div>
        <div class="lead" id="s07-l" style="margin-top:24px">of graduates are found job-ready — up from before, driven by digital skills.</div>
      </div>
      {dotgrid("s07-d", 56, HUE['gold'])}
      <div class="src" id="s07-src">Source · India Skills Report 2026 (as cited in the GAME Plan 2027–32)</div>"""
    t = at(sid, "employability")
    js = (rise("#s07-ey", 0.3, .8, 14)
          + f'    const s07c = {{ v: 0 }};\n    tl.fromTo(s07c, {{ v: 0 }}, {{ v: 56.35, duration: 2.6, ease: "expo.out", onUpdate: () => {{ document.querySelector("#s07-n").textContent = s07c.v.toFixed(2) + "%"; }} }}, {t});\n'
          + f'    tl.fromTo("[id^=s07-d]", {{ scale: 0, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: .5, ease: "back.out(2)", stagger: {{ each: .018, from: "start" }} }}, {t});\n'
          + rise("#s07-l", at(sid, "fifty-six")) + rise("#s07-src", at(sid, "according to"), .8, 10))
    S[sid] = (L, scene(sid, L, body, js))


def s08():
    sid = "s08"; L = dur(sid) + LEAD + TAIL
    body = f"""
      <div style="position:absolute;left:160px;top:330px;width:800px">
        <div class="ey">The other side</div>
        <div style="font-size:150px;font-weight:700;letter-spacing:-.06em;line-height:1;margin-top:20px;color:{HUE['desire']}" id="s08-n">≈ 44%</div>
        <div class="lead" id="s08-l" style="margin-top:24px">still not seen as job-ready.</div>
      </div>
      {dotgrid("s08-d", 56, "rgba(227,164,43,.35)")}
      <div class="src">Illustration · 100 squares = 100 graduates</div>"""
    js = (rise("#s08-n", at(sid, "nearly half")) + rise("#s08-l", at(sid, "not yet"))
          + f'    tl.fromTo("[id^=s08-d]", {{ backgroundColor: "rgba(11,21,48,.10)" }}, {{ backgroundColor: "rgba(229,72,77,.85)", duration: .4, stagger: {{ each: .02, from: "end" }} }}, {at(sid, "nearly half")});\n'
          + '    tl.set("[id^=s08-d]", { backgroundColor: "rgba(227,164,43,.35)" }, 0);\n')
    # the first 56 squares must stay gold: restrict the red sweep to the last 44
    js = js.replace('"[id^=s08-d]", { backgroundColor: "rgba(11,21,48,.10)" }', '"' + ",".join(f"#s08-d{i}" for i in range(56, 100)) + '", { backgroundColor: "rgba(11,21,48,.10)" }')
    js = js.replace('tl.set("[id^=s08-d]"', 'tl.set("' + ",".join(f"#s08-d{i}" for i in range(0, 56)) + '"')
    S[sid] = (L, scene(sid, L, body, js))


def s09():
    sid = "s09"; L = dur(sid) + LEAD + TAIL
    body = f"""
      <div class="ey" id="s09-ey" style="position:absolute;left:160px;top:170px">Who carries the economy</div>
      <div class="h2" id="s09-h" style="position:absolute;left:160px;top:230px">Small businesses. <span class="serif" style="font-weight:400">MSMEs.</span></div>
      <div class="glass" id="s09-c1" style="position:absolute;left:160px;top:430px;width:760px;height:440px;padding:56px">
        <svg width="200" height="200" viewBox="0 0 120 120" style="position:absolute;right:44px;top:150px;transform:rotate(-90deg)">
          <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(11,21,48,.08)" stroke-width="14"/>
          <circle id="s09-arc" cx="60" cy="60" r="48" fill="none" stroke="{HUE['gold']}" stroke-width="14" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
        </svg>
        <div class="ey">Share of India&rsquo;s GDP</div>
        <div style="font-size:150px;font-weight:700;letter-spacing:-.06em;margin-top:30px">~30%</div>
      </div>
      <div class="glass" id="s09-c2" style="position:absolute;left:960px;top:430px;width:800px;height:440px;padding:56px">
        <div class="ey">People employed</div>
        <div style="font-size:150px;font-weight:700;letter-spacing:-.06em;margin-top:30px;color:#14235C"><span id="s09-n">0</span>M+</div>
        <div class="lead" style="margin-top:6px">more than 110 million livelihoods</div>
      </div>
      <div class="src" id="s09-src" style="bottom:90px">Source · GAME Plan 2027–32 (Certified Professional Manager)</div>"""
    t2 = at(sid, "employ")
    js = (rise("#s09-ey", .3, .8, 14) + rise("#s09-h", at(sid, "small businesses")) + rise("#s09-c1", at(sid, "contribute"), 1, 50)
          + f'    tl.fromTo("#s09-arc", {{ strokeDashoffset: 100 }}, {{ strokeDashoffset: 70, duration: 1.6, ease: "expo.inOut" }}, {at(sid, "thirty") - .2:.2f});\n'
          + rise("#s09-c2", t2 - .3, 1, 50)
          + f'    const s09c = {{ v: 0 }};\n    tl.fromTo(s09c, {{ v: 0 }}, {{ v: 110, duration: 2.2, ease: "expo.out", onUpdate: () => {{ document.querySelector("#s09-n").textContent = Math.round(s09c.v); }} }}, {t2});\n'
          + rise("#s09-src", t2, .8, 10))
    S[sid] = (L, scene(sid, L, body, js))


def s10():
    sid = "s10"; L = dur(sid) + LEAD + TAIL
    tiles = []
    hues = list(HUE.values())[:6]
    for i in range(36):
        r, c = divmod(i, 9)
        tiles.append(f'<div id="s10-t{i}" style="position:absolute;left:{250 + c*160}px;top:{470 + r*120}px;width:120px;height:84px;border-radius:18px;background:rgba(255,255,255,.7);border:1.5px solid rgba(255,255,255,.9);box-shadow:0 14px 30px -18px rgba(11,21,48,.35)"><div id="s10-p{i}" style="position:absolute;left:48px;top:26px;width:24px;height:24px;border-radius:50%;background:{hues[i % 6]}"></div></div>')
    body = f"""
      <div class="h2" id="s10-h" style="position:absolute;left:250px;top:200px;width:1420px">Every business was started by <span class="serif" style="font-weight:400">someone.</span></div>
      {''.join(tiles)}
      <div class="lead" id="s10-l" style="position:absolute;left:250px;top:960px">And they need people who think like owners.</div>"""
    js = (rise("#s10-h", at(sid, "every one"))
          + f'    tl.fromTo("[id^=s10-t]", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: .7, ease: "expo.out", stagger: {{ each: .03, grid: [4, 9], from: "center" }} }}, {at(sid, "businesses")});\n'
          + f'    tl.fromTo("[id^=s10-p]", {{ scale: 0 }}, {{ scale: 1, duration: .5, ease: "back.out(3)", stagger: {{ each: .03, grid: [4, 9], from: "center" }} }}, {at(sid, "started by")});\n'
          + rise("#s10-l", at(sid, "and they need")))
    S[sid] = (L, scene(sid, L, body, js))


def myth(sid, n, myth_text, truth, hue, intro=False):
    L = dur(sid) + LEAD + TAIL
    body = f"""
      {'<div class="ey" id="' + sid + '-in" style="position:absolute;left:260px;top:170px">Three myths, cleared away</div>' if intro else ''}
      <div class="glass" id="{sid}-card" style="position:absolute;left:260px;right:260px;top:290px;padding:64px 90px 74px">
        <div class="ey" style="color:#B4262B">Myth {n}</div>
        <div style="position:relative;display:inline-block;margin-top:18px">
          <div id="{sid}-m" style="font-size:84px;font-weight:700;letter-spacing:-.04em;line-height:1.05">{myth_text}</div>
          <div id="{sid}-x" style="position:absolute;left:-8px;right:-8px;top:53%;height:6px;border-radius:4px;background:{HUE['desire']};transform-origin:left center"></div>
        </div>
        <div style="height:2px;width:120px;background:{hue};margin:46px 0 34px" id="{sid}-bar"></div>
        <div class="ey" id="{sid}-ry" style="color:#1F7A4F">In reality</div>
        <div class="serif" id="{sid}-r" style="font-size:72px;line-height:1.12;margin-top:14px">{truth}</div>
      </div>"""
    first_word = {"s11": "myth one", "s12": "myth two", "s13": "myth three"}[sid]
    reality_at = {"s11": "in reality", "s12": "many begin", "s13": "noticing"}[sid]
    js = ((rise(f"#{sid}-in", 0.3, .8, 14) if intro else "")
          + rise(f"#{sid}-card", at(sid, first_word) - .3, 1, 50)
          + f'    tl.fromTo("#{sid}-m", {{ color: "#0B1530" }}, {{ color: "#9AA2B8", duration: .6 }}, {at(sid, reality_at) - .5:.2f});\n'
          + f'    tl.fromTo("#{sid}-x", {{ scaleX: 0 }}, {{ scaleX: 1, duration: .7, ease: "expo.inOut" }}, {at(sid, reality_at) - .5:.2f});\n'
          + f'    tl.fromTo("#{sid}-bar", {{ scaleX: 0, transformOrigin: "left center" }}, {{ scaleX: 1, duration: .8, ease: "expo.out" }}, {at(sid, reality_at) - .2:.2f});\n'
          + rise(f"#{sid}-ry", at(sid, reality_at) - .1, .8, 14) + rise(f"#{sid}-r", at(sid, reality_at)))
    S[sid] = (L, scene(sid, L, body, js))


def s14():
    sid = "s14"; L = dur(sid) + LEAD + TAIL
    names = [("A", "Awareness", "awareness"), ("N", "Nurture", "nurture"), ("I", "Interest", "interest"),
             ("D", "Desire", "desire"), ("E", "Expertise", "expertise"), ("A", "Action", "action")]
    tiles = ""
    js = rise("#s14-h", at(sid, "over the next"))
    for i, (l, n, k) in enumerate(names):
        tiles += f"""
        <div id="s14-t{i}" style="position:absolute;left:{180 + i*270}px;top:470px;width:240px;text-align:center">
          <div style="width:200px;height:200px;margin:0 auto;border-radius:52px;background:{HUE[k]};color:#fff;display:flex;align-items:center;justify-content:center;font-family:'Playfair Display',serif;font-weight:700;font-size:120px;box-shadow:0 30px 60px -26px {HUE[k]}">{l}</div>
          <div style="font-size:34px;font-weight:700;margin-top:28px;letter-spacing:-.02em">{n}</div>
          <div style="font-size:28px;color:#4A5470;margin-top:6px;letter-spacing:.14em">WEEK {i+1}</div>
        </div>"""
        js += f'    tl.fromTo("#s14-t{i}", {{ opacity: 0, y: 60, scale: .8 }}, {{ opacity: 1, y: 0, scale: 1, duration: .9, ease: "back.out(1.5)" }}, {at(sid, n) - .15:.2f});\n'
    body = f"""
      <div class="h2" id="s14-h" style="position:absolute;left:180px;top:220px">Six weeks. <span class="serif" style="font-weight:400">Six moves.</span></div>
      {tiles}"""
    S[sid] = (L, scene(sid, L, body, js))


def s15():
    sid = "s15"; L = dur(sid) + LEAD + TAIL
    body = f"""
      <div class="center">
        <div id="s15-tile" style="width:220px;height:220px;border-radius:58px;background:{HUE['awareness']};color:#fff;display:flex;align-items:center;justify-content:center;font-family:'Playfair Display',serif;font-weight:700;font-size:140px">A</div>
        <div class="ey" id="s15-ey" style="margin-top:46px">This week · Awareness</div>
        <div class="h2" id="s15-t" style="margin-top:24px;max-width:1500px">See <span class="serif" style="font-weight:400;color:{HUE['awareness']}">opportunity</span> where others only see inconvenience.</div>
      </div>"""
    js = ('    tl.fromTo("#s15-tile", { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: "expo.out" }, 0.2);\n'
          + rise("#s15-ey", at(sid, "this week")) + rise("#s15-t", at(sid, "learning to see")))
    S[sid] = (L, scene(sid, L, body, js))


def s16():
    sid = "s16"; L = dur(sid) + LEAD + TAIL + 1.0
    items = [("Walk your street", "walk your street"), ("Find three businesses", "find three"), ("Write down who started each one — and the problem it solves", "write down")]
    rows, js = "", rise("#s16-card", at(sid, "here is"), 1, 50)
    for i, (t, cue) in enumerate(items):
        rows += f"""
          <div id="s16-r{i}" style="display:flex;align-items:center;gap:34px;padding:30px 0;border-top:1.5px solid rgba(11,21,48,.08)">
            <div style="position:relative;width:64px;height:64px;flex:none;border-radius:20px;border:4px solid {HUE['awareness']}">
              <div id="s16-k{i}" style="position:absolute;inset:-4px;border-radius:20px;background:{HUE['awareness']};display:flex;align-items:center;justify-content:center">
                <svg width="34" height="34" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2.4"><path d="M3.5 8.5l3 3 6-7"/></svg>
              </div>
            </div>
            <div style="font-size:50px;font-weight:700;letter-spacing:-.025em">{t}</div>
          </div>"""
        js += rise(f"#s16-r{i}", at(sid, cue) - .2, .9, 30)
        js += f'    tl.fromTo("#s16-k{i}", {{ scale: 0, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: .5, ease: "back.out(2.4)" }}, {at(sid, cue) + 0.9:.2f});\n'
    body = f"""
      <div class="glass" id="s16-card" style="position:absolute;left:260px;right:260px;top:170px;padding:64px 90px 40px">
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <div class="ey" style="color:#A86A00">Your quest · Week 1</div>
          <div style="font-size:30px;font-weight:700;color:#B07A12">◆ +120 XP</div>
        </div>
        <div class="h2" style="margin:22px 0 30px">Map the makers on <span class="serif" style="font-weight:400">your street.</span></div>
        {rows}
      </div>"""
    S[sid] = (L, scene(sid, L, body, js))


def s17():
    sid = "s17"; L = dur(sid) + LEAD + TAIL + 0.6
    body = f"""
      <div class="ey" id="s17-ey" style="position:absolute;left:200px;top:200px">Remember</div>
      <div class="glass" id="s17-a" style="position:absolute;left:200px;top:300px;width:720px;height:520px;padding:60px">
        <div class="ey">A job-seeker</div>
        <div style="font-size:64px;font-weight:700;letter-spacing:-.035em;line-height:1.1;margin-top:28px;color:#3A4562">waits for work someone else has organised.</div>
      </div>
      <div class="glass" id="s17-b" style="position:absolute;left:1000px;top:300px;width:720px;height:520px;padding:60px;background:rgba(255,248,232,.8)">
        <div class="ey" style="color:#A86A00">A job-creator</div>
        <div class="serif" style="font-size:76px;line-height:1.08;margin-top:28px">notices a problem — and starts.</div>
      </div>"""
    js = rise("#s17-ey", .3, .8, 14) + rise("#s17-a", at(sid, "a job-seeker"), 1, 50) + rise("#s17-b", at(sid, "a job-creator"), 1, 50)
    S[sid] = (L, scene(sid, L, body, js))


def s18():
    sid = "s18"; L = OUTRO
    letters = "".join(f'<span id="s18-l{i}" style="display:inline-block">{c}</span>' for i, c in enumerate("GAME"))
    body = f"""
      <div class="center">
        <div style="font-family:'Playfair Display',serif;font-weight:700;font-size:220px;letter-spacing:.06em;color:#14235C;line-height:1">{letters}<sup id="s18-tm" style="font-family:Inter;font-size:36px;letter-spacing:0;vertical-align:top">®</sup></div>
        <div id="s18-sub" style="color:#E1251B;font-size:36px;margin-top:14px">Global Academy of Management and Entrepreneurship</div>
        <div id="s18-ln" style="margin-top:50px;height:3px;width:640px;background:linear-gradient(90deg,#F5A524,#2BB673,#2F9BD6,#E5484D,#7C5CFF,#14235C);transform-origin:center"></div>
        <div id="s18-tag" class="serif" style="font-size:52px;margin-top:46px">Find your strength. Play it into the real world.</div>
        <div id="s18-next" class="ey" style="margin-top:60px">Next · Lesson 1.2 · What an entrepreneur really does</div>
      </div>"""
    js = "".join(f'    tl.fromTo("#s18-l{i}", {{ opacity: 0, y: 120, rotateX: -70, filter: "blur(12px)" }}, {{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)", duration: 1.3, ease: "expo.out" }}, {0.2 + i*0.09:.2f});\n' for i in range(4))
    js += rise("#s18-tm", .8, .6, 10) + rise("#s18-sub", 1.0, .9, 16)
    js += '    tl.fromTo("#s18-ln", { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut" }, 1.2);\n'
    js += rise("#s18-tag", 1.9) + rise("#s18-next", 2.8, .8, 12)
    # no fade-out on the final card: hold the last frame clean
    html_ = scene(sid, L + 1, body, js)
    S[sid] = (L, html_)


ORDER = ["s01", "s02", "s03", "s04", "s05", "s06", "s06b", "s07", "s08", "s09", "s10", "s11", "s12", "s13", "s14", "s15", "s16", "s17", "s18"]


def build():
    s01(); s02(); s03(); s04(); s05(); s06(); s06b(); s07(); s08(); s09(); s10()
    myth("s11", 1, "You need a big idea.", "Most start with a small, specific problem.", HUE["nurture"], intro=True)
    myth("s12", 2, "You need a lot of money.", "Many begin with skills, time and a few first customers.", HUE["interest"])
    myth("s13", 3, "Entrepreneurs are born.", "Noticing, asking, testing, persuading — skills you can practise.", HUE["expertise"])
    s14(); s15(); s16(); s17(); s18()

    comp = ROOT / "compositions"; comp.mkdir(exist_ok=True)
    for f in comp.glob("*.html"):
        f.unlink()
    t, hosts, audio = 0.0, [], []
    chapter_marks = []
    for sid in ORDER:
        L, h = S[sid]
        (comp / f"{sid}.html").write_text(h)
        hosts.append(f'      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" data-start="{t:.2f}" data-duration="{L:.2f}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>')
        if sid in SCRIPT:
            audio.append(f'      <audio id="vo-{sid}" class="clip" src="assets/vo/{sid}.wav" data-start="{t + LEAD:.2f}" data-duration="{dur(sid):.2f}" data-track-index="3" data-volume="1"></audio>')
        chapter_marks.append((sid, round(t, 2)))
        t += L
    total = round(t, 2)

    index = f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>GAME · Lesson 1 · From job-seeker to job-creator</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: #F6F7FB; }}
      #root {{ position: relative; width: 100%; height: 100%; font-family: Inter, sans-serif; }}
      #bg {{ position: absolute; inset: 0; background: #F6F7FB; overflow: hidden; }}
      .blob {{ position: absolute; border-radius: 50%; filter: blur(140px); opacity: .55; }}
      #chrome {{ position: absolute; inset: 0; pointer-events: none; z-index: 50; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1920" data-height="1080">
      <!-- living paper: four soft inks that drift for the whole lesson -->
      <div id="bg" data-layout-ignore>
        <div id="b1" class="blob" style="left:-200px;top:-260px;width:900px;height:900px;background:#9DB8FF"></div>
        <div id="b2" class="blob" style="left:1200px;top:-200px;width:860px;height:860px;background:#C6B5FF"></div>
        <div id="b3" class="blob" style="left:900px;top:600px;width:900px;height:900px;background:#FFD3B8"></div>
        <div id="b4" class="blob" style="left:-100px;top:640px;width:800px;height:800px;background:#FFE3A1"></div>
      </div>
{chr(10).join(hosts)}
      <!-- persistent chrome: lesson tag + GAME mark, hidden during sting and outro -->
      <div id="chrome" class="clip" data-start="{S['s01'][0]:.2f}" data-duration="{total - S['s01'][0] - S['s18'][0]:.2f}" data-track-index="2" data-track-kind="graphics">
        <div id="chrome-in" style="position:absolute;inset:0">
          <div data-layout-ignore style="position:absolute;left:96px;top:72px;font-size:24px;letter-spacing:.16em;color:#4A5470">AN-IDEA · LESSON 1 · AWARENESS</div>
          <div style="position:absolute;right:96px;top:62px;font-family:'Playfair Display',serif;font-weight:700;font-size:34px;letter-spacing:.06em;color:#14235C">GAME</div>
          <div style="position:absolute;left:96px;right:96px;bottom:56px;height:3px;border-radius:3px;background:rgba(11,21,48,.07)"><div id="prog" style="height:100%;width:100%;border-radius:3px;background:#E3A42B;transform-origin:left center"></div></div>
        </div>
      </div>
{chr(10).join(audio)}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      tl.fromTo("#b1", {{ x: 0, y: 0 }}, {{ x: 380, y: 220, duration: {total}, ease: "sine.inOut" }}, 0);
      tl.fromTo("#b2", {{ x: 0, y: 0 }}, {{ x: -340, y: 300, duration: {total}, ease: "sine.inOut" }}, 0);
      tl.fromTo("#b3", {{ x: 0, y: 0 }}, {{ x: -420, y: -260, duration: {total}, ease: "sine.inOut" }}, 0);
      tl.fromTo("#b4", {{ x: 0, y: 0 }}, {{ x: 300, y: -200, duration: {total}, ease: "sine.inOut" }}, 0);
      tl.fromTo("#chrome-in", {{ opacity: 0 }}, {{ opacity: 1, duration: .8 }}, {S['s01'][0]:.2f});
      tl.fromTo("#prog", {{ scaleX: 0 }}, {{ scaleX: 1, duration: {total - S['s01'][0] - S['s18'][0]:.2f}, ease: "none" }}, {S['s01'][0]:.2f});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""
    (ROOT / "index.html").write_text(index)
    (ROOT / "chapters.json").write_text(json.dumps(chapter_marks, indent=1))
    print(f"built {len(ORDER)} scenes · {total:.1f}s ({int(total//60)}:{int(total%60):02d})")


if __name__ == "__main__":
    build()
