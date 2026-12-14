# GAME — Design Language v1 ("Clear Light")

The single source of truth for the website, the LMS and the lesson videos.
Everything below is a token in `web/src/app/globals.css`; change it there, not in components.

## 1. Idea

GAME helps a young person **find their strength, learn it by playing, test it in the real
world, and become their truest self — with AI as a coach.** The interface should feel the
same way: calm, bright, honest, human. Glass is the material because learning here is
*transparent* — you can always see where you are and what comes next.

Three levers make it premium. We honour these and nothing else:

1. **Light** — a soft, slowly-moving fluid gradient behind clear glass. Never neon, never dark-mode-by-default.
2. **Type contrast** — a quiet sans for everything, one elegant serif italic for the words that matter.
3. **Restraint** — one accent (GAME gold) used for action only; generous empty space; one idea per screen.

## 2. Palette

| Token | Hex | Use |
|---|---|---|
| `--ink` | `#0B1530` | Headlines, logo navy family |
| `--ink-2` | `#3A4562` | Body text |
| `--mute` | `#6B7592` | Captions, metadata |
| `--line` | `rgba(11,21,48,.08)` | Hairlines |
| `--paper` | `#F6F7FB` | Page background |
| `--glass` | `rgba(255,255,255,.55)` | Glass fill |
| `--glass-edge` | `rgba(255,255,255,.75)` | Glass top highlight |
| `--navy` | `#14235C` | Brand (from GAME wordmark) |
| `--red` | `#E1251B` | Brand red (wordmark subtitle) — logo only, never UI |
| `--gold` | `#E3A42B` | The one action colour (CTA, progress, focus) |
| Fluid gradient | `#9DB8FF` sky · `#C6B5FF` lilac · `#FFD3B8` peach · `#FFE3A1` sun · `#A8E6DA` mint | Backgrounds only |

AN-IDEA stage hues (used in the model, the 3D world and video chapters):
Awareness `#F5A524` · Nurture `#2BB673` · Interest `#2F9BD6` · Desire `#E5484D` · Expertise `#7C5CFF` · Action `#14235C`.

ECMM stage hues follow the founder's original diagram: orange → teal → green → red-orange → navy.

## 3. Type (v2, 2026-12-14)

- **Geist 600** for every heading (display 44–88px, title 32–52px, h3 19–22px). Tracking −0.035em → −0.015em as size drops.
- **Inter 400/500** for all reading text (16–19px, line-height 1.6). Eyebrows Inter 600, 12px, +0.12em, uppercase.
- **No second typeface for emphasis, no italics.** Emphasis is a muted second clause in the same face (`.serif` now = `#737C96`), used only for a trailing clause, never a single word mid-sentence.
- The Bodoni face is reserved for the GAME® wordmark only.

## 4. Surface & shape (v2)

- Content width 1120px. Section padding 72–120px. Card padding 28–32px. Gaps 12/16/24.
- Radii: 10 (inputs, chips) · 16 (cards) · 20 (feature panels) · 24 (hero panels) · 999 (pills).
- Shadows are short and soft (Apple-like): `0 1px 1px rgba(11,21,48,.03), 0 4px 14px -4px rgba(11,21,48,.08)`; hover adds at most 1px of lift.
- Nav: one height (56px), aligned to the 1120px grid; transparent at the top, glass once scrolled.

## 5. Motion

- Easing: `--ease-out: cubic-bezier(.22,1,.36,1)` (everything that enters), `--ease-inout: cubic-bezier(.65,0,.35,1)` (things that move between states). Springs for hover: stiffness 260, damping 26.
- Durations: micro 180ms · UI 420ms · reveal 900ms · scene 1600ms. Stagger 60ms.
- Reveals rise 12px and un-blur 4px → 0 over 0.7s. Nothing pops; everything *settles*.
- Smooth scroll via Lenis (duration 1.1). Fluid background drifts on a 40s loop and leans 2–4% toward the cursor.
- `prefers-reduced-motion`: all reveals become fades, fluid and 3D freeze to a still frame.

## 6. People

Real photography of real students — warm, daylight, candid, Indian campuses and workshops.
Never stock "handshake" shots, never AI faces in the UI. Photos sit inside glass frames with a
22px radius and a 6% navy duotone so they belong to the palette.

## 7. Lesson video grammar (summary — full spec in `videos/README.md`)

- 1920×1080, 30fps, ≥ 2:30.
- Open: 3s GAME sting (wordmark resolves from particles) → lesson card "Lesson 1 · Awareness".
- Chapters coloured by AN-IDEA stage hue; one idea per shot; kinetic type in Geist; diagrams drawn as SVG strokes.
- Narration ~140 wpm, warm Indian-English voice (ElevenLabs when key provided).
- Close: recap card → "Your move" activity → animated GAME logo outro (5s).
