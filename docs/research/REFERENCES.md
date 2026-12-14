# GAME — Design & Video References

Researched 2026-12-14. All URLs checked to respond (HTTP 200) on that date unless noted. Star counts come from the GitHub API on the same day.

---

## 1. Website / UI references (10)

| # | Name · URL | Why it matters for GAME | The ONE pattern to steal |
|---|---|---|---|
| 1 | Apple visionOS · https://www.apple.com/visionos/ | The reference for calm glass over real imagery and a lot of empty space. | **Glass panels over full-bleed photography:** a frosted panel (`backdrop-filter: blur(24-40px) saturate(180%)`, 1px inner highlight, 8-12% white fill) placed over a real photo, never over a flat colour. |
| 2 | Apple Liquid Glass docs · https://developer.apple.com/documentation/technologyoverviews/liquid-glass | The official rules for the material: it adapts to light and dark, it is layered, and it belongs to the controls, not the content. | **Glass is for navigation and controls only.** Content cards stay solid. That keeps the glass premium rather than foggy. Easing: SwiftUI's default `.spring()` (response 0.55, damping 0.825) is the feel to copy; in CSS, approximate it with `cubic-bezier(0.32, 0.72, 0, 1)` over 500-600 ms. |
| 3 | Linear · https://linear.app | Dense product story told in short, quiet sections with dark gradients and crisp type. | **Scroll-revealed section headers:** each block fades up 8-16 px with a short stagger. Their CSS ships `cubic-bezier(0.455, 0.03, 0.515, 0.955)` (easeInOutQuad), and that is the only curve visible in the static CSS. |
| 4 | Stripe · https://stripe.com | The best-known animated "liquid" gradient on the web. | **The WebGL mesh gradient** ("minigl", reverse-engineered at https://www.bram.us/2021/10/13/how-to-create-the-stripe-website-gradient-effect and https://gist.github.com/jordienr/64bcf75f8b08641f205bd6a1a0d4ce1d). Use it for GAME's soft fluid hero background, and pause it when off-screen because it drains battery. |
| 5 | Vercel · https://vercel.com | Strict grid, a monochrome base with one accent, and very fast perceived motion. | **Hairline grid and border system:** 1px borders at 8% opacity give the page structure without heavy cards. |
| 6 | World Labs · https://www.worldlabs.ai and Marble · https://marble.worldlabs.ai | The "enter a world" moment. Marble builds persistent 3D worlds rendered as Gaussian splats (semi-transparent particles) in the browser; its streaming engine is Spark. | **Particles assemble into a scene, then an ENTER ring is the single call to action.** Build it in Three.js as a `Points` cloud that morphs from noise to target positions (GPGPU or a lerp in the vertex shader) over about 2.5 s. Then the ring pulses (scale 1 to 1.04, 1.6 s loop), and clicking it dollies the camera through the ring. |
| 7 | Awwwards "Fluid Glass" (Exo Ape) · https://www.awwwards.com/sites/fluid-glass | Site of the Day on 31 Mar 2026; refractive glass with fluid motion at its best. | **Refraction plus distortion on hover:** the glass lens bends the content behind it. Use it once, in the hero, not on every card. |
| 8 | Minerva University · https://www.minerva.edu | A university that sells rigour and a global cohort with real student photography. | **Editorial photography with big serif headlines:** real students in real cities, captioned with names and programmes, which builds trust with universities and investors. |
| 9 | Brilliant · https://brilliant.org | Turns learning into small interactive steps, with friendly but premium craft. | **Inline interactive demo in the hero:** let the visitor tap through one AN-IDEA stage (for example "Interest") right on the landing page. |
| 10 | Duolingo · https://www.duolingo.com and Khan Academy · https://www.khanacademy.org | Duolingo shows progress mechanics; Khan shows credibility for a non-profit (mission, impact numbers, donors). | **Path and streak progress visual** for the 5-stage Capability Maturity Model, plus Khan's pattern of a mission line, impact counters and "supported by" logos for the investor and university audience. |

Bonus pattern sources: https://ui.aceternity.com (glass and spotlight components), https://lusion.co (WebGL storytelling), https://cubic-bezier.com (to tune curves).

**Suggested GAME motion tokens** (built from the above):
- `--ease-out-soft: cubic-bezier(0.22, 1, 0.36, 1)`: entrances, 600 ms
- `--ease-glass: cubic-bezier(0.32, 0.72, 0, 1)`: panels and sheets, 500 ms
- `--ease-inout: cubic-bezier(0.455, 0.03, 0.515, 0.955)`: loops and waves (the Linear curve)
- Stagger 60-80 ms. Wavy micro-motion: SVG path `d` morph or `translateY(sin)` with 4-6 px amplitude and an 6-8 s period. Respect `prefers-reduced-motion`.

---

## 2. createmotion.io/prompts (titled "motif — The Motion Index")

**What it is:** an archive of more than 900 animation prompts that creators posted on X and Reddit. Each prompt is paired with the video an LLM (mostly Claude Opus, Sonnet or Fable) made from it. The site has not re-run them. Six categories: **Motion Design, 3D & Generative, Short Film, Product & UI, Explainers & Education, Typography.** Several prompts appear only in part.

**Most useful prompt patterns for GAME, paraphrased:**
1. **Motion-personality spec:** define a named "personality" as damped-spring formulas. Snappy is `1 − e^(−10t)·cos(9t)` with a 0.2 s pop and 0.18 s exits; Floaty is `1 − e^(−4.5t)·cos(8t)` with a 0.4 s pop. → GAME should use **Floaty** for brand and **Snappy** for data callouts.
2. **Frame equals a pure function of time:** the page exposes `seek(t)`, headless Chrome captures each frame, and ffmpeg encodes. This deterministic pipeline is the same idea as HyperFrames and Remotion.
3. **Pacing rules:** intro 2-3 s, outro 3-4 s, a new visual element every 1.6-2.4 s, shot transitions of 0.22-0.28 s with a whoosh starting 0.02 s early, and a slow 1.00→1.04 push-in per scene.
4. **Vox-style map or paper explainer:** a camera flies over an engraved paper map while collage pieces slap in and ink marks draw on. Smoothstep easing, zoom interpolated in log space, camera moves of 16-26 frames. → Use for "Indian startup ecosystem" lessons.
5. **Sound grammar:** one whoosh per scene change, a click on every on-screen action, cuts on the beat, and a separate music-only export.
6. **Kinetic explainer typography:** about 2.4 words per second of voiceover, a 4 s hook, an 18% pop overshoot on key words, a 7% punch on the final line, and a short swoosh 0.12 s before cuts.
7. **Code-driven science explainer:** 1080p at 60 fps, loudness normalised to −14 LUFS, synthesised voice and music, under $3 per video. This proves the cost model for a lesson library.
8. **Liquid-glass product film:** a 22 s launch film with liquid-glass controls and word-by-word captions; the one explicit curve is `cubic-bezier(.45,0,.15,1)`. → Use for the GAME site trailer.

---

## 3. GitHub repos for programmatic lesson videos

| # | Repo | ★ (Dec 2026) | Best for | How GAME would use it |
|---|---|---|---|---|
| 1 | https://github.com/heygen-com/hyperframes | ~102k | HTML/CSS/GSAP to MP4, built for agents (Apache-2.0). Claude Code skills are installed in this environment. | **Primary engine.** Each lesson is an HTML composition; Claude writes the scenes; render locally. |
| 2 | https://github.com/remotion-dev/remotion | ~79k | React to video, with a mature ecosystem (captions, Lambda rendering). | Alternative engine if we want React components shared with the website. Note: companies need a paid licence. |
| 3 | https://github.com/3b1b/manim | ~98k | The 3Blue1Brown maths animation engine. | Reference only; use the community edition below. |
| 4 | https://github.com/ManimCommunity/manim | ~44k | Python diagrams, graphs and equations. | Unit economics, break-even charts and funnel maths in the MBA track. |
| 5 | https://github.com/motion-canvas/motion-canvas | ~21k | TypeScript, generator-based timelines with an editor; good for diagram explainers. | Process diagrams (the AN-IDEA flow, maturity ladder) synced to voiceover. |
| 6 | https://github.com/midrender/revideo | ~4.3k | A Motion Canvas fork with headless rendering and an API. | Batch-render many lesson variants (one per age group) on a server. |
| 7 | https://github.com/theatre-js/theatre | ~13k | A visual keyframe editor for Three.js and the DOM. | Choreograph the website's "enter a world" Three.js camera path. Low recent activity (last push 2024). |
| 8 | https://github.com/greensock/GSAP | ~32k | The timeline animation library, now free. | The animation layer inside HyperFrames scenes and on the site. |
| 9 | https://github.com/OpenMontageInc/OpenMontage | ~87k | An agentic video-production system with many pipelines and free local text-to-speech. | Reference for the end-to-end pipeline: script → TTS → scenes → render. |
| 10 | https://github.com/harry0703/MoneyPrinterTurbo | ~149k | Topic → script → TTS → stock footage → ffmpeg, all automated. | Reference for the ffmpeg assembly and subtitle steps; we would swap in our own visuals. |

Also useful: https://github.com/prajwal-y/video_explainer (~260★; Remotion explainers driven by ElevenLabs word timestamps, so the visuals lock to words), https://github.com/remotion-dev/template-prompt-to-video, https://github.com/remotion-dev/template-tiktok (Whisper captions), https://github.com/kkroening/ffmpeg-python (~11k), https://github.com/mifi/editly (~5.7k, declarative ffmpeg editing), https://github.com/rough-stuff/rough-notation (~9.8k, hand-drawn underlines and circles in the Vox style), https://github.com/airbnb/lottie-web (~33k, for the animated GAME logo).

**Recommended stack:** HyperFrames + GSAP for scenes; Manim for maths-heavy inserts rendered as clips; ElevenLabs (or a local TTS) narration with word timestamps; ffmpeg for loudness (−14 LUFS) and the final mux.

---

## 4. Video style analysis → GAME lesson video grammar

**Google for Developers explainers:** flat geometric illustration in Google's four colours on white or very light grey; Google Sans; shapes build up the diagram; one idea per beat; light UI sounds; upbeat but restrained music; a logo outro of about 3 s. Lesson: *clarity over spectacle and a consistent icon set.*

**ElevenLabs launch and feature videos:** near-black or soft-neutral backgrounds, large sans-serif type that is the hero, waveform and particle motifs, slow push-ins, voice demos treated as the main event, minimal cuts, ambient music bed. Lesson: *let the voice lead; type is the visual.*

**Vox explainers:** a narrator with visual evidence on every claim (documents, archive footage, maps); paper and collage textures; a highlighter sweep over quoted text; motion graphics often stepped at about 12 fps for a handmade feel; near-invisible transitions; runs of 6-15 min; a strong question in the first 15 s. Lesson: *every claim gets a visible source.*

### GAME lesson video grammar (each lesson at least 2:30, target 3:00-4:30)

| Segment | Spec |
|---|---|
| **Intro sting** (0:00-0:04) | Liquid-glass GAME mark forms from particles on a soft gradient, with a soft chime and swell. Identical on every lesson. |
| **Hook** (0:04-0:20) | One question or surprising fact, with a real student photo or B-roll. The source is shown on screen. |
| **Title card** (0:20-0:26) | Lesson title, then AN-IDEA stage chip (for example "N · Nurture"), then age-group badge (Class 12 / UG / MBA), then maturity-stage indicator (1-5). Glass card, Floaty easing. |
| **Chapters** (3-5, each 35-60 s) | Each opens with a 1.5 s chapter strip ("02 / Finding a real problem"). Structure inside a chapter: concept → Indian example (a real founder or company) → diagram → a 1-line takeaway. |
| **Check yourself** (15-20 s) | One pause-and-think question on screen; 3 s of silent hold. |
| **Recap** (15-20 s) | 3 bullets that map to the learning objectives. |
| **Outro** (last 6-8 s) | Animated GAME logo (Lottie or GSAP), next-lesson card, "Certified by GAME × Srinivas University" line. |

**On-screen type rules:** one sans family (for example Inter or SF Pro) and one serif only for pull quotes. At most 7 words per on-screen line and 2 lines at once. Headings at least 64 px at 1080p; captions at least 40 px. Key terms get a highlighter sweep (Vox) and never more than one highlight per shot. Burn in captions, in sync with words.

**B-roll and diagram style:** real Indian students, campuses and markets (see §6), shown in glass frames with gentle parallax. Diagrams are flat line art on soft gradients with a 2-colour accent. Hand-drawn annotations (rough-notation) give the human touch. No AI-generated faces.

**Narration pacing:** 140-155 wpm for Class 12, 150-165 for UG and MBA. Research puts typical speech at about 150 wpm and comprehension drops at 200-270 wpm (Brame 2016 suggests 185-254 for engagement, which is too fast for second-language viewers). A 3:00 lesson is about 450 words. Use Indian-English voices. Leave 0.3-0.5 s of air between chapters.

**Sound:** a single music bed ducked to −20 dB under voice; whoosh on scene changes only; soft click on on-screen actions; master at −14 LUFS.

---

## 5. Pipeline: discovery → verified facts → lesson plan by age group

1. **Discovery:** take the topic from the AN-IDEA stage and maturity level; generate 10-15 candidate questions learners actually ask.
2. **Fact gathering (primary sources first):** Government of India (Startup India https://www.startupindia.gov.in, DPIIT, MSME, RBI, MCA, NITI Aayog), the Global Entrepreneurship Monitor (https://www.gemconsortium.org) India report, Tracxn and Inc42 for startup data (cross-check), company filings and founder interviews, and peer-reviewed papers (Google Scholar).
3. **Verification gate:** every on-screen fact needs two independent sources, or one primary source, with a date. Keep a `facts.json` with claim, source URL, date retrieved, confidence and owner. Anything unverified becomes a question, not a claim. A human reviewer (faculty) signs off before render.
4. **Objectives in ABCD form** (Audience, Behaviour, Condition, Degree). Example: "Given a local market problem (C), a UG student (A) will draft a one-page lean canvas (B) covering all 9 blocks (D)."
5. **Map to Bloom's taxonomy (revised), by age group:**
   - **Class 12:** Remember, Understand, Apply (for example, identify a problem and explain value).
   - **UG:** Apply, Analyse (for example, compare business models and size a market).
   - **MBA:** Analyse, Evaluate, Create (for example, critique unit economics and design a go-to-market plan).
6. **Lesson plan:** objectives, then script (about 450 words), then storyboard (scenes in the grammar above), then quiz (one item per objective at the target Bloom level), then an activity that matches the "Action" stage.
7. **Render and QA:** check facts against `facts.json`, then a caption and accessibility pass, then a loudness check, then publish with source notes under the video.

---

## 6. Free-licence photos of real Indian students and classrooms

**Search pages** (Unsplash licence and Pexels licence; both free for commercial use with no attribution required, but credit anyway):
- https://unsplash.com/s/photos/indian-college-students?license=free
- https://unsplash.com/s/photos/indian-student?license=free
- https://unsplash.com/s/photos/indian-college
- https://unsplash.com/s/photos/india-workshop?license=free
- https://www.pexels.com/search/indian%20college%20students/
- https://www.pexels.com/search/indian%20students%20classroom/
- https://www.pexels.com/search/indian%20startup/

(Both sites block scripted requests; open the pages in a browser.)

**Direct images:** all returned HTTP 200 as images on 2026-12-14. Descriptions come from the photo's alt text and photographer. **Look at each one before use:** check that the people are Indian, that a release is plausible, and that the image fits the brand. Add `?w=1600&q=80&auto=format` when using them.

| # | URL | Description |
|---|---|---|
| 1 | https://images.unsplash.com/photo-1558023598-0afa967eac90 | Smiling group of young men, college friends (Anubhav Shekhar) |
| 2 | https://images.unsplash.com/photo-1558023608-bbcc13ffdc24 | Three men and a woman outdoors, campus-style group (Anubhav Shekhar) |
| 3 | https://images.unsplash.com/photo-1686624386665-4cd01b96d0f6 | Group at a table writing on paper; workshop or brainstorm feel (Aswin Thomas Bony) |
| 4 | https://images.unsplash.com/photo-1682962232755-f1d051ddb638 | Group around a wooden table; team discussion (Sanket Mishra) |
| 5 | https://images.unsplash.com/photo-1573894998033-c0cef4ed722b | Girls in a classroom; Class 12 audience (Yogendra Singh) |
| 6 | https://images.unsplash.com/photo-1660734194655-d5a4ca09d82e | Two young men smiling; student portrait (Shabd Dawesar) |
| 7 | https://images.unsplash.com/photo-1635246550194-11af93a2763f | Group sitting in front of a building; campus steps (Suraj Anandan) |
| 8 | https://images.unsplash.com/photo-1604177091072-b7b677a077f6 | Young woman on a concrete bench; student portrait (Amit Ranjan) |
| 9 | https://images.unsplash.com/photo-1667655861998-46fe4c29a4cf | Young man holding a phone; digital-native founder (Aejaz Memon) |
| 10 | https://images.unsplash.com/photo-1667655699558-8f1b362a67a8 | Young man on a bench; reflective portrait (Aejaz Memon) |
| 11 | https://images.unsplash.com/photo-1656266724105-302774929dfd | Student on grass with stacks of books; exam season (Anik Mandal) |
| 12 | https://images.unsplash.com/photo-1637589316488-6d4c41b335cd | Man and woman studying a book together (Fotos) |
| 13 | https://images.unsplash.com/photo-1637589308599-3478cc55510d | Young man at a laptop; building something (Fotos) |
| 14 | https://images.unsplash.com/photo-1756201409582-e0abcd78a12b | Potter shaping clay with tools; micro-entrepreneur and craft business (Amrit Das) |
| 15 | https://images.unsplash.com/photo-1786871204247-60f342ae81a8 | Wooden handloom with colourful fabric; Indian MSME and craft economy (Kushagra Dhall) |
| 16 | https://images.unsplash.com/photo-1791962831671-c869576205f0 | Tailor cutting fabric in a workshop; small-business B-roll (atelierbyvineeth) |
| 17 | https://images.unsplash.com/photo-1769430838075-4bbbd79f914b | Workers in a woodworking workshop; making and operations (Zoshua Colah) |

**Gap:** few free photos show Indian founders pitching or on stage, or Srinivas University itself. Commission a half-day shoot at Srinivas University (students in workshops, pitching, mentoring), with signed model releases. It will outperform any stock photo and is the most credible "human, not AI" signal for investors.

---

### Sources
- createmotion.io prompts: https://createmotion.io/prompts/
- HyperFrames: https://github.com/heygen-com/hyperframes · https://www.heygen.com/research/html-to-video
- Marble launch: https://www.worldlabs.ai/blog/marble-world-model
- Stripe gradient: https://www.bram.us/2021/10/13/how-to-create-the-stripe-website-gradient-effect
- Vox style: https://www.premiumbeat.com/blog/replicating-vox-motion-graphic/ · https://www.niemanlab.org/?p=124626 · https://theexplainers.substack.com/p/making-the-trivialnontrivial-how
- Narration rate: https://link.springer.com/article/10.1007/s10648-024-09917-7 · https://www.canr.msu.edu/videos/video-length
- Remotion vs Motion Canvas comparison: https://www.remotion.dev/docs/compare/motion-canvas
