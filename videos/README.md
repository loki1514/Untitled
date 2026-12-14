# GAME lesson video system

Every GAME lesson is a code-built film: HTML + GSAP compositions rendered frame-by-frame by
HyperFrames (headless Chrome → ffmpeg). No stock "AI look": no generated faces, no generic
gradients-with-a-title. Our own type, our own palette, our own drawings, real data with sources.

## 1. The pipeline: topic → lesson

| Step | Output | Rule |
|---|---|---|
| **1. Discovery** | `discovery.md` — what learners already believe, 3 real-world anchors (a street, a shop, a person) | Start where the learner already is. |
| **2. Verified facts** | `facts.json` — every number / claim with its source | One primary source (Govt of India, RBI, DPIIT, MSME Ministry, NITI Aayog, founder's documents) **or** two independent secondary sources. Anything else is cut or marked *illustrative* on screen. Faculty sign-off before scripting. |
| **3. Lesson plan** | `plan.md` — one objective in ABCD form, Bloom level by age group, the quest | Class XII: Remember → Apply · UG: Apply → Analyse · MBA: Analyse → Create |
| **4. Script** | `script.json` — one line per scene, ≤ ~19 spoken words per scene | 140–155 wpm for Class XII, 150–165 for UG/MBA. A 2:30–3:00 lesson ≈ 400–450 words. |
| **5. Voice** | `assets/vo/<scene>.wav` | ElevenLabs (warm Indian-English voice). Placeholder today: macOS `say -v Rishi`. |
| **6. Build** | `python3 build.py` → `index.html` + `compositions/*.html` | The voice is the clock: scene length = narration + breathing room; text lands on the word that says it. |
| **7. Check & review** | `npx hyperframes check`, `snapshot` | Zero errors. Type ≥ 28px. Contrast AA. Every line held long enough to read. |
| **8. Render & publish** | `renders/*.mp4` → `web/public/videos/` → LMS lesson row | 1920×1080, 30fps, CRF 16. |

## 2. The grammar of a GAME lesson (≥ 2:30)

1. **Sting (5s)** — coloured particles spiral in and resolve into the GAME wordmark.
2. **Hook (15–20s)** — a real place the learner knows (the street outside college).
3. **Title card** — AN-IDEA stage tile + "Lesson N · Stage" + the promise.
4. **3–5 chapters (35–60s each)** — one idea per shot. Shapes: *a number that lands* (with source on screen), *a myth turned over* (struck through, truth printed under it), *before/after*, *one diagram that grows*.
5. **Pause beat (4–5s)** — a question to the learner with a quiet countdown ring.
6. **Quest** — the week's real-world task, with XP.
7. **Recap** — the one idea in one line.
8. **Outro (7s)** — animated GAME logo, tagline, next lesson.

Persistent chrome: lesson tag top-left, GAME mark top-right, a thin gold progress bar.

## 3. Styles we will rotate through (same grammar, different film)

| Style | Built with | Best for |
|---|---|---|
| **Clear Light** (Lesson 1) — glass cards, kinetic type, line drawings | HyperFrames + GSAP | Concepts, mindset, frameworks |
| **Explainer-journalism** — maps of India, archival-style cut-outs, highlighted documents | HyperFrames + baked basemaps | Policy, schemes (DPIIT, MUDRA, CGTMSE), ecosystem lessons |
| **Character** — a recurring student character (SVG rig) facing a real choice | HyperFrames / Lottie | Ethics, negotiation, customer interviews |
| **Data** — charts that grow from one true number | HyperFrames data layer | Unit economics, market sizing, financial statements |
| **Maths & models** | Manim inserts rendered to MP4, composited in HyperFrames | LPP, probability, forecasting (Future-Ready Series) |
| **Remotion** | React compositions | Where we need React components shared with the LMS |

Images of people come from GAME's own photoshoot (recommended) or Higgsfield generations used only
as clearly illustrative backgrounds — never as fake "students" presented as real.

## 4. Lesson 1 status

`lesson-01-awareness/` — *From job-seeker to job-creator* · 2:39 · 19 scenes · rendered to
`web/public/videos/lesson-01-awareness.mp4`.

- Facts used: India employability 56.35% (India Skills Report 2026, as cited in the GAME Plan);
  MSMEs ~30% of GDP, 110M+ employed (GAME Plan 2027–32). The "≈44%" figure is derived (100 − 56.35) and
  the 100-square grid is labelled as an illustration.
- Voice is a **placeholder** (macOS Rishi). Replace `assets/vo/*.wav` with ElevenLabs takes and re-run
  `python3 build.py` — timings re-flow automatically.
- No music bed yet (no licensed source connected). Add one at ~0.14 volume under the voice.
