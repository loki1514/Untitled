# CRAFT.md — Cutting rules for narrated ink-on-paper explainers

Purpose: fix the client notes ("cards everywhere, no real cuts, no smooth transitions, intro too in-your-face, narration too fast, no end hook") with rules a build script can check.

**How to read the numbers.** Each value is tagged:
- **[measured]**: from a study, a broadcast standard or a published regulation.
- **[practice]**: a common industry figure from editors' and tutorial blogs. Use it as a starting default, not as a law.
- **[house]**: our own default, derived from the sources. Tune by watching the render.

Close study of the reference channels (Vox, Kurzgesagt, Johnny Harris, PolyMatter, Wendover, TED-Ed, RSA Animate, Oversimplified) found little published about their editing numbers. The interviews cover process, not frame counts. Where a rule names a channel, it describes a visible habit of that channel, not a figure the channel has published.

---

## 1. Rules

1. **Narration speed is 135–150 wpm. Never exceed 155.** Explainer scripts usually run 130–150 spoken wpm, and slower for technical material ([typecast](https://typecast.ai/learn/words-per-minute-voice-over-script-length/), [ATD](https://www.td.org/insights/voiceover-scripts-that-engage-learners)). Our audience hears the narration in a second language, often on phone speakers, so aim for 135. **[practice]** Check it: `words / (VO seconds − pause seconds) × 60`. A 6-minute film holds about 800 words, not 1,000.

2. **Build breath pauses into the timeline, not just the read.** **[house]**, drawing on the e-learning advice to pause before each new step ([typecast template](https://typecast.ai/learn/explainer-video-script-template-voiceover-timing/)):
   - 0.3–0.5 s between sentences.
   - 0.8–1.2 s at the end of each idea or paragraph.
   - 1.5–2.5 s of "picture only" after each key reveal: the number lands, the music carries, nobody speaks.
   - With TTS, insert explicit silence. Do not rely on punctuation.

3. **Change the picture every 3–6 s. Cut the shot every 6–12 s.** Hollywood's average shot length fell from about 12 s in 1930 to about 2.5 s today ([Cornell / Cutting](https://news.cornell.edu/node/271563); [PMC study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3485803)) **[measured, feature films]**. Explainers sit slower, because the viewer has to read the drawing. **[house]** Rules:
   - Something new must appear or move meaningfully at least every 6 s: a line drawing on, a camera move, a new element.
   - A static, unmoving frame longer than 8 s is a bug.
   - Vary shot lengths, short-short-long. Cutting found modern films follow a 1/f-like rhythm rather than a uniform beat.

4. **One idea per shot. Cut when the idea changes, not when the sentence ends.** Use the School of Motion cut types: hard cut for impact or beat, match cut to link two related things, cut on action to hide the join ([SoM, six transitions](https://www.schoolofmotion.com/blog/six-essential-motion-design-transitions-tutorial)). **[practice]**

5. **Cut on the fastest frame of motion.** School of Motion's match-cut rule: cut "at the element's fastest movement" ([SoM](https://www.schoolofmotion.com/blog/six-essential-motion-design-transitions-tutorial), [SoM match cuts](https://www.schoolofmotion.com/blog/match-cuts)). In GSAP terms, place the cut at the eased tween's midpoint, which with `power2.inOut` is about 45–55% of its duration. Never cut on a hold. **[practice]**

6. **Split every scene change with a J-cut or an L-cut.** Lead the new picture with its sound by 6–12 frames at 30 fps (a J-cut), or let the old scene's sound tail 6–12 frames over the new picture (an L-cut) ([Wikipedia: J cut](https://en.wikipedia.org/wiki/J_cut), [Adobe](https://www.adobe.com/creativecloud/video/discover/j-cut-and-l-cut)). The frame counts are **[house]**. A cut where picture and sound change together is the single biggest "slideshow" tell.

7. **Push-ins are slow: 3–8% scale over the length of the shot.** A slow push is about 100%→120% over a whole move ([Slider Revolution](https://www.sliderrevolution.com/help/animation-targets-pan-zoom-animation/)). PremiumBeat advises scaling only slightly toward the subject ([PremiumBeat](https://premiumbeat.com/blog/ken-burns-effect-premiere-pro/)). **[practice]** Our defaults **[house]**:
   - Under a narration shot: 4–6% over 6–10 s, with `sine.inOut`.
   - For emphasis: 10–15% over 1.5–2 s, ending on the key word.
   - Never push and pan in opposite directions at once.

8. **Parallax: 2–4 depth planes, with motion scaled to depth.** Put the background paper or texture on 0.2× the camera's travel, mid-ground on 0.5×, the subject on 1.0× and foreground ink (an occasional leaf or hand) on 1.3×. **[house]** This is the cheapest way to make flat ink feel filmed rather than placed.

9. **Words on screen: 7 or fewer per text element, ideally 1–4.** The redundancy principle says learners do worse when on-screen text duplicates the narration. The exception is **short** text that highlights the key point and sits **next to** the part of the drawing it names ([Mayer & Moreno 2002](https://www.sfu.ca/~jcnesbit/EDUC220/ThinkPaper/MayerMoreno2002.pdf), [Mayer principles, UNH](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf)). **[measured]**
   - No paragraphs.
   - No sentence-long captions that repeat the VO.
   - No title-plus-subtitle-plus-bullets cards.

10. **Hold formula for text: `hold_s = max(1.5, 0.3 × words + 1.0)`.** Sources:
    - The UK ad code requires 0.2 s per word, plus a 2–3 s "recognition period" ([CAP/ASA](https://www.asa.org.uk/asset/20ED7615-F053-4165-91A180D8F2CE8E0C)).
    - EU caption guidance asks for 0.3 s per word, minimum 1 s ([EU OP](https://op.europa.eu/documents/d/accessibility/accessible-publishing-captions-requirements)).
    - BBC subtitles run 160–180 wpm, about 0.33–0.375 s per word ([via Clevercast](https://clevercast.com/bbc-subtitling-guidelines)).

    **[measured, then adapted]** Add 1 s for any number with more than 3 digits, and for any non-English script.

11. **Signal, don't label.** Signalling (highlighting the structure of what matters) had the strongest support of Mayer's principles, at 26 of 28 tests ([UNH PDF](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf)). **[measured]** In ink terms:
    - Circle, underline or arrow the thing the VO names, drawn on in 8–15 frames, timed to the stressed syllable.
    - The rest of the frame dims to about 40% opacity.

12. **Show numbers as quantities, not digits.** "₹40 crore" is a card. Forty stacks of notes filling a street, or 1 dot out of 100, is a picture. Vox's stated aim is visual "memorability" ([Press Gazette](https://pressgazette.co.uk/?p=184694)). Johnny Harris-style edits annotate data with call-outs and spotlights on the point that matters ([gotranscript summary](https://gotranscript.com/public/mastering-youtube-editing-5-strategies-from-top-creators-to-keep-viewers-hooked)). **[practice]**
    - Write the digit only after the picture has made the size felt, and leave it on screen at most 3 s.
    - Always compare the number to something the viewer owns: a chai, a bus fare, a month's rent.

13. **No "decoration."** Joss Fong says you "can't rely on some sort of decoration" ([Fast Company](https://www.fastcompany.com/40575395/voxs-netflix-ambitions-are-just-the-beginning)). Every animated element must carry meaning the VO needs. If you mute the VO and a shot shows nothing specific, cut it or redraw it. **[practice]**

14. **The drawing should happen on screen.** RSA Animate's style came from filming the illustrator drawing live, over his shoulder ([Cognitive history](https://cognitive-media.squarespace.com/blog/history-whiteboard-animation-animates)). **[practice]**
    - Reveal key drawings by stroke (`stroke-dashoffset`) in the order a hand would draw them.
    - Draw at a rate that finishes 0.3–0.5 s **before** the VO names the object.
    - Fade-ins on ink are a tell.

15. **Kill the card grammar.** **[house]** Rules:
    - A rounded rectangle with a drop shadow and text inside may appear at most twice per film.
    - Information lives on the paper: in margins, on objects, on the drawn world.
    - Re-use the same world and move the camera through it (Kurzgesagt-style persistent sets) instead of clearing to a new card per idea.

16. **Motion has weight.** **[house]**
    - Entrances take 12–20 frames.
    - Exits run 30–40% faster than entrances.
    - Overshoot is at most 5%.
    - Nothing linear except the camera's slow drift.
    - Stagger siblings by 2–4 frames, never all at once.

17. **Sound is placed on frames, not sprinkled.** Every cut and every key reveal gets an audio event. Ambience is a bed; a whoosh is an event ([Sonilo](https://sonilo.com/ai-music/whoosh-sound-effect-guide), [Motion the Agency](https://www.motiontheagency.com/blog/sound-design-for-explainer-videos)). See §4. **[practice]**

18. **Write the script before the picture, and let the VO timing set the cut.** Kurzgesagt names writing as the bottleneck and has the narrator's recording set the animators' timing ([Kurzgesagt process](https://kurzgesagt.org/youtube/)). **[practice]** Lock the VO, mark its timestamps, and only then lay out the shots.

---

## 2. Opening recipe (the first 45 s)

The note "too in-your-face" usually means the film opens on a full-volume title card plus a hook question plus music at full level, all in the first second. Pro explainers *build* into the film instead: start small and specific, then widen. Open loops and tension beat explanation in the first 10–15 s ([Epidemic Sound](https://www.epidemicsound.com/blog/how-to-hook-your-viewers/), [vidIQ](https://vidiq.com/blog/post/youtube-intros/)) **[practice]**. Platform data on the first 15–30 s is unofficial.

| Time | Picture | Sound | Rule |
|---|---|---|---|
| 0.0–1.5 s | Blank paper. A single pen stroke begins: the first line of a specific object (a chai glass, a ticket). | Room tone and paper texture only, about −30 dB. One pen-scratch SFX. | No title, no music, no logo. Quiet earns attention. |
| 1.5–8 s | One concrete person or object in a specific place, drawn on. Slow 4% push-in. | VO starts at about 1.5 s with a concrete sentence, not a question: "Every morning at 6, Riya pays ₹12 for this." | Specific before general. |
| 8–20 s | Reveal the tension: a second element contradicts the first, as a match cut or a pull-out. | Soft music enters *under* the VO at about −28 dB, or a low pad. | Open the loop. State what is strange without resolving it. |
| 20–35 s | Widen: the camera pulls back and the one becomes many (one stall → the whole street → the city). | A gentle riser of 2–4 s leading into the title. | Show the stakes as quantity (rule 12). |
| 35–45 s | Title is hand-lettered into the world, on a signboard or a cup, not a card. Held 2 s. | The music swells to its bed level, then ducks as the VO returns. | Promise: one sentence on what the viewer will understand by the end. |

The 1.5 s, 8 s and 20 s beats are **[house]** defaults. A short-form hook (3 s) is not our format. On YouTube the risk window is about the first 15–30 s ([vidIQ](https://vidiq.com/blog/post/youtube-intros/)).

---

## 3. Transition vocabulary

Durations are at 30 fps. Sources: [SoM six transitions](https://www.schoolofmotion.com/blog/six-essential-motion-design-transitions-tutorial), [SoM match cuts](https://www.schoolofmotion.com/blog/match-cuts), [StudioBinder](https://www.studiobinder.com/blog/match-cuts/). Frame counts are **[house]**.

| # | Transition | Use when | How to build it |
|---|---|---|---|
| 1 | **Hard cut** | Beat or impact, contrast, a new section. The default: use it 50–60% of the time. | 0 frames. Land it on a music beat or the VO's stressed syllable. Add a J-lead of 6–10 frames of the next scene's ambience. |
| 2 | **Graphic match cut** | Two ideas share a shape, such as a coin → the sun, or a chai glass → a factory chimney. | Put both shapes at the same screen position and scale within ±5%. Cut on the shape's fastest motion (spin or scale). One whoosh centred on the cut. |
| 3 | **Object carry** (ink-specific) | An object travels from one scene to the next: a coin rolls out of frame A into frame B. | The object is a separate layer above both scenes. Tween it across 18–30 frames while scene A wipes out and B wipes in behind it, or cut the background at the object's midpoint. |
| 4 | **Line-morph** | One drawing becomes another: a bar chart line becomes a road. | Interpolate the SVG path over 15–24 frames with `power2.inOut`. Match the point counts first. Never morph text. |
| 5 | **Infinite zoom / push-through** | Going "inside" something: into a shop window, a phone, a cell. | Scale 100%→400–800% over 20–30 frames on `expo.in`. Cut when the sub-frame fills the screen. The new scene starts at about 80% scale and eases to 100% over 10 frames. |
| 6 | **Whip pan** | A lateral jump in place or time within the same world. | 8–12 frames. Horizontal motion blur, or 3–4 smeared ghost copies. Cut at the blur's peak. Whoosh, panned L→R. |
| 7 | **Ink wipe / page turn** | A chapter break. Use at most 3 per film. | An ink brush stroke covers the frame in 12–18 frames, then reveals the next scene in 12–18. Paper-rustle SFX. |
| 8 | **Pull-out reveal** | Context: the small thing turns out to be part of a big thing. | Scale 100%→20–30% over 2–4 s on `sine.inOut`. New elements draw on in the margins as they enter. |
| 9 | **Cut on action** | Hiding a scene change inside motion: a hand throws, the next shot catches. | Outgoing motion runs to about 60%, then cut; the incoming shot starts at the same velocity. |
| 10 | **Dissolve / cross-fade** | Only for passage of time, or the final fade to paper. At most 2 per film. | 15–30 frames. Never use it between unrelated topics: that is the slideshow tell. |

---

## 4. Sound: layers and levels

The mix targets −14 LUFS integrated for YouTube. YouTube normalises playback, so treat this as a reference, not a rule ([Descript](https://www.descript.com/blog/article/how-to-set-the-perfect-audio-levels-for-video)). Levels are **[practice]** from mixing guides ([Descript](https://www.descript.com/blog/article/how-to-set-the-perfect-audio-levels-for-video), [Overseer](https://www.overseeros.com/blog/background-music-volume-under-voiceover), [Pixflow](https://pixflow.net/blog/ambient-sound-design-layering/)).

| Layer | Level | Notes |
|---|---|---|
| **VO** | Peaks at −6 to −10 dBFS; about −16 LUFS short-term | The anchor. High-pass at 80 Hz, light compression (3:1). |
| **Music under VO** | 18–25 dB below the VO | Duck by 8–12 dB with a 150–300 ms attack and a 400–800 ms release. Ducking of 15–20 dB on every line makes the automation audible. |
| **Music, no VO** (reveals, the title, the end) | Comes up 6–10 dB to "speak" | These are the moments the music carries. Rule 2's picture-only pauses go here. |
| **Ambience / room tone** | −30 to −40 dBFS, continuous | Paper texture, distant street, a fan. Never true silence: digital silence reads as a broken file. Duck 3–6 dB under dense VO. |
| **SFX: pen, paper, pops** | −20 to −14 dBFS | Sync each to the first frame of its stroke. Vary the pitch ±2 semitones so repeats do not sound robotic. |
| **Transitions: whoosh, riser, impact** | Whoosh −18 dBFS, riser −22 → −14, impact −12 | A whoosh is centred on the cut. A riser lasts 1–4 s and *ends* on the cut. Use at most one riser per minute. |

**The stack for one key moment** ([Sonilo](https://sonilo.com/ai-music/whoosh-sound-effect-guide)):
- An ambience bed
- A riser starting 2 s before the moment
- A whoosh on the transition
- A soft impact as the drawing lands
- 1.5 s of picture-only time, music up, no VO

---

## 5. End hooks: four patterns

The end screen runs 5–20 s; 10–15 s is the norm ([vidIQ](https://vidiq.com/blog/post/youtube-end-screens/), [TechSmith](https://www.techsmith.com/blog/youtube-outro/)). Start the final beat 15–20 s before the end. Never end on "thanks for watching" over a card.

1. **The bookend callback.** Return to the opening's specific object or person (the chai glass, Riya), now seen with the new understanding. Use a match cut from the final idea back to the first image. Closes the loop the opening opened.
2. **The open door (cliffhanger).** Answer this film's question, then reveal the bigger question it uncovers: "But that raises a stranger problem…" Hard cut to black or paper, 1 s of silence, then the title of the next lesson drawn on. This is the serial pattern Oversimplified uses for its multi-part histories.
3. **The viewer's turn.** Hand the concept to the viewer as a concrete test for tomorrow: "Next time you buy a ticket, count…" Draw an empty frame and leave it waiting to be filled.
4. **The flip.** The last 10 s reframe everything with one surprising fact that recontextualises the film. Reveal it with a pull-out (transition 8). This is the classic explainer "kicker".

All four: the VO ends at least 3 s before the end screen starts, and the music resolves under picture-only time.

---

## 6. Checklist: tells of an AI-made explainer

Fail the render if any of these is true.

- [ ] A card, box or panel holds most information instead of the drawn world (rule 15).
- [ ] Each scene clears to blank before the next idea: a slideshow with no shared world or camera.
- [ ] Every scene change is a cross-fade, or picture and sound change on the same frame (rules 6 and 10).
- [ ] All elements fade in from opacity 0 at once, with the same easing and duration.
- [ ] Everything is centred and symmetric with no camera move; the frame never breathes (rules 7 and 8).
- [ ] On-screen text repeats the narration word for word (rule 9).
- [ ] The VO is wall-to-wall, over 155 wpm, with no picture-only moments (rules 1 and 2).
- [ ] The opening is a title card, a question in bold type and loud music at second 0 (§2).
- [ ] Numbers are shown only as large digits with a count-up animation (rule 12).
- [ ] Music sits at one level throughout: no ducking, no swells, no silence.
- [ ] There is no room tone, so the film drops to true digital silence between lines.
- [ ] The same whoosh sample is used on every transition.
- [ ] Generic icons (lightbulb, gear, rocket, checkmark) stand in for ideas instead of specific drawings of *this* place and *these* people.
- [ ] Shot rhythm is uniform: every shot is about the same length (rule 3).
- [ ] The film ends with a summary list plus "thanks for watching" and no hook (§5).
- [ ] The drawing style is too clean: perfect circles and uniform stroke width. Ink should wobble, with width varying 0.7–1.3×.
