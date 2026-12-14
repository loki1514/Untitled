"""Hand-drawn props for the chai-economics lesson. All return SVG markup in the ink/marker style."""
from .handdrawn import INK, HUE, path, rect, line, poly, ellipse, marker_fill


def phone(x, y, w=520, h=980, id_="phone"):
    """A phone held up close — the reel plays inside it."""
    body = path(rect(x, y, w, h, 3)) + path(rect(x + 26, y + 70, w - 52, h - 150, 2)) + path(line(x + w / 2 - 50, y + 38, x + w / 2 + 50, y + 38))
    return (f'<g id="{id_}-fill"><path class="mk" d="M{x} {y} h{w} v{h} h{-w} Z" fill="#20283F" stroke="none" transform="translate(8 6)"/>'
            f'<path d="M{x + 26} {y + 70} h{w - 52} v{h - 150} h{-(w - 52)} Z" fill="#FFF7E8" stroke="none"/></g>'
            f'<g id="{id_}" class="ink">{body}</g>')


def glass(cx, base, h=300, w=190, id_="glass"):
    """A cutting-chai glass: tapered, ribbed."""
    top = base - h
    outline = poly([(cx - w / 2, top), (cx + w / 2, top), (cx + w / 2 - 30, base), (cx - w / 2 + 30, base)], closed=True, wob=2)
    ribs = "".join(path(line(cx - w / 2 + 14 + i * (w - 28) / 6, top + 20, cx - w / 2 + 36 + i * (w - 72) / 6, base - 10, 1.5)) for i in range(7))
    return f'<g id="{id_}" class="ink">{path(outline)}{ribs}</g>'


def glass_fill_layers(cx, base, h=300, w=190, layers=(), id_="gl"):
    """Coloured bands that fill the glass bottom-up (milk, tea, sugar…). layers = [(key, frac, colour)]."""
    out, y = [], base
    for key, frac, col in layers:
        lh = h * frac
        y0 = y - lh
        # interpolate glass width at y0 / y
        def half(yy):
            t = (base - yy) / h
            return (w / 2 - 30) + 30 * t
        d = f"M{cx - half(y):.1f} {y:.1f} L{cx + half(y):.1f} {y:.1f} L{cx + half(y0):.1f} {y0:.1f} L{cx - half(y0):.1f} {y0:.1f} Z"
        out.append(f'<path id="{id_}-{key}" class="mk" d="{d}" fill="{col}" stroke="none"/>')
        y = y0
    return "".join(out)


def ingredient(kind, cx, cy, id_):
    """Little drawn icons: milk packet, tea leaves, sugar cubes, gas cylinder, paper cup."""
    if kind == "milk":
        d = path(poly([(cx - 50, cy - 70), (cx + 50, cy - 70), (cx + 60, cy + 70), (cx - 60, cy + 70)], closed=True)) + path(line(cx - 50, cy - 70, cx, cy - 100)) + path(line(cx, cy - 100, cx + 50, cy - 70))
        fill = f'<path class="mk" d="M{cx - 50} {cy - 70} L{cx + 50} {cy - 70} L{cx + 60} {cy + 70} L{cx - 60} {cy + 70} Z" fill="#DDEBFF" stroke="none" transform="translate(6 5)"/>'
    elif kind == "tea":
        d = "".join(path(ellipse(cx + dx, cy + dy, 22, 12, 6)) + path(line(cx + dx - 18, cy + dy, cx + dx + 18, cy + dy)) for dx, dy in ((-30, -20), (25, -30), (0, 20), (40, 25), (-40, 30)))
        fill = "".join(f'<path class="mk" d="{ellipse(cx + dx, cy + dy, 22, 12, 6)}" fill="#2BB673" stroke="none" transform="translate(4 3)"/>' for dx, dy in ((-30, -20), (25, -30), (0, 20), (40, 25), (-40, 30)))
    elif kind == "sugar":
        d = "".join(path(rect(cx + dx, cy + dy, 46, 46)) for dx, dy in ((-60, -10), (-10, -40), (20, 10)))
        fill = "".join(f'<path class="mk" d="M{cx + dx} {cy + dy} h46 v46 h-46 Z" fill="#FFFFFF" stroke="none"/>' for dx, dy in ((-60, -10), (-10, -40), (20, 10)))
    elif kind == "gas":
        d = path(rect(cx - 50, cy - 60, 100, 140, 3)) + path(rect(cx - 20, cy - 90, 40, 30)) + path(ellipse(cx, cy - 60, 50, 12))
        fill = f'<path class="mk" d="M{cx - 50} {cy - 60} h100 v140 h-100 Z" fill="#E5484D" stroke="none" transform="translate(6 5)"/>'
    else:  # cup
        d = path(poly([(cx - 40, cy - 60), (cx + 40, cy - 60), (cx + 30, cy + 60), (cx - 30, cy + 60)], closed=True)) + path(line(cx - 38, cy - 40, cx + 38, cy - 40))
        fill = f'<path class="mk" d="M{cx - 40} {cy - 60} L{cx + 40} {cy - 60} L{cx + 30} {cy + 60} L{cx - 30} {cy + 60} Z" fill="#F5E1C0" stroke="none" transform="translate(5 4)"/>'
    return f'<g id="{id_}-w"><g id="{id_}" class="ink">{fill}{d}</g></g>'


def tally(cx, cy, id_="tally"):
    """A hand-held tally counter with a digit window."""
    d = path(ellipse(cx, cy, 120, 120, 3)) + path(rect(cx - 80, cy - 40, 160, 70)) + path(rect(cx - 24, cy - 170, 48, 50)) + path(line(cx, cy - 120, cx, cy - 102))
    return f'<g id="{id_}" class="ink"><path class="mk" d="{ellipse(cx, cy, 120, 120, 3)}" fill="#C9D3E8" stroke="none" transform="translate(7 5)"/><path d="M{cx - 80} {cy - 40} h160 v70 h-160 Z" fill="#FFFFFF" stroke="none"/>{d}</g>'


def board(x, y, w, h, id_="board"):
    """A cork notice board."""
    d = path(rect(x, y, w, h, 3)) + path(rect(x + 18, y + 18, w - 36, h - 36, 2))
    return f'<g id="{id_}" class="ink"><path class="mk" d="M{x} {y} h{w} v{h} h{-w} Z" fill="#D9A46A" stroke="none" transform="translate(9 6)"/>{d}</g>'


def note(x, y, w, h, rot, color, id_):
    """A pinned paper note (text is placed separately)."""
    d = path(rect(x, y, w, h, 2)) + path(ellipse(x + w / 2, y + 14, 10, 10, 4))
    return (f'<g id="{id_}-w" style="transform-origin:{x + w / 2}px {y}px"><g id="{id_}" class="ink" style="transform:rotate({rot}deg);transform-origin:{x + w / 2}px {y}px">'
            f'<path class="mk" d="M{x} {y} h{w} v{h} h{-w} Z" fill="{color}" stroke="none" transform="translate(5 4)"/>{d}'
            f'<circle cx="{x + w / 2}" cy="{y + 14}" r="9" fill="{HUE["phone"]}" stroke="none"/></g></g>')


def notebook(x, y, w, h, id_="nb"):
    lines = "".join(f'<path d="M{x + 40} {yy} L{x + w - 30} {yy}" stroke="rgba(47,155,214,.28)" stroke-width="2"/>' for yy in range(y + 120, y + h - 30, 76))
    d = path(rect(x, y, w, h, 3)) + "".join(path(ellipse(x + 2, y + 60 + i * 90, 14, 14, 4)) for i in range((h - 80) // 90))
    return f'<g id="{id_}"><path d="M{x} {y} h{w} v{h} h{-w} Z" fill="#FFFDF8"/>{lines}<path d="M{x + 110} {y} V{y + h}" stroke="rgba(229,72,77,.3)" stroke-width="3"/><g class="ink">{d}</g></g>'


def road(x0, x1, y, id_="road"):
    d = path(f"M{x0} {y} C {x0 + 400} {y - 120}, {x1 - 600} {y + 140}, {x1} {y - 40}", "pathLength=\"1\"")
    return f'<g id="{id_}" class="ink"><path id="{id_}-p" d="M{x0} {y} C {x0 + 400} {y - 120}, {x1 - 600} {y + 140}, {x1} {y - 40}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></g>'


def venn(cx, cy, r=250, id_="venn"):
    cols = (HUE["riya"], HUE["copy"], HUE["chai"])
    centers = ((cx - r * .55, cy - r * .3), (cx + r * .55, cy - r * .3), (cx, cy + r * .5))
    out = ""
    for i, ((x, y), c) in enumerate(zip(centers, cols)):
        out += (f'<g id="{id_}{i}-w"><g id="{id_}{i}"><path class="mk" d="{ellipse(x, y, r, r, 2)}" fill="{c}" stroke="none" style="opacity:.42"/>'
                f'<g class="ink"><path d="{ellipse(x, y, r, r, 2)}"/></g></g></g>')
    return out, centers


def sushma(x, y, id_="su"):
    """Sushma, the chai-stall owner: saree in chai-orange, bun, bindi, a steel kettle.
    Origin = her feet; parts are separate groups so she can pour, nod and blink."""
    skin = "#E8B48E"
    return f'''
    <g id="{id_}-w" transform="translate({x} {y})"><g id="{id_}">
      <g id="{id_}-body">
        <path class="mk" d="M-62 -168 L58 -168 L84 0 L-88 0 Z" fill="{HUE['chai']}" stroke="none" transform="translate(7 5)"/>
        <path class="mk" d="M-60 -166 Q10 -120 78 -20 L84 0 L40 0 Q0 -80 -60 -120 Z" fill="#E5484D" stroke="none" style="opacity:.55"/>
        <g class="ink"><path d="{poly([(-62, -168), (58, -168), (84, 0), (-88, 0)], closed=True)}"/>
          <path d="M-60 -166 Q10 -120 78 -20"/><path d="M-70 -60 Q0 -40 74 -70"/></g>
      </g>
      <g id="{id_}-head">
        <path class="mk" d="{ellipse(0, -214, 40, 44, 2)}" fill="{skin}" stroke="none" transform="translate(4 3)"/>
        <g class="ink"><path d="{ellipse(0, -214, 40, 44, 2)}"/>
          <path d="M-42 -222 Q-36 -266 4 -262 Q44 -258 42 -214"/>
          <path d="{ellipse(30, -258, 18, 16, 4)}"/></g>
        <circle cx="0" cy="-232" r="4" fill="#E5484D"/>
        <g id="{id_}-eyes"><circle cx="-14" cy="-216" r="3.8" fill="{INK}"/><circle cx="14" cy="-216" r="3.8" fill="{INK}"/></g>
        <g id="{id_}-mouth" class="ink thin"><path d="M-10 -194 Q0 -186 12 -194"/></g>
      </g>
      <g id="{id_}-arm">
        <g class="ink"><path d="M44 -158 Q86 -120 110 -96"/></g>
        <g id="{id_}-kettle"><path class="mk" d="{ellipse(140, -96, 40, 34, 3)}" fill="#C9D3E8" stroke="none"/>
          <g class="ink"><path d="{ellipse(140, -96, 40, 34, 3)}"/><path d="M178 -104 L214 -128"/><path d="M110 -124 Q140 -150 170 -124"/></g></g>
      </g>
    </g></g>'''
