# GAME — Development Journal

## 2026-12-14 — GAME website: lesson videos moved to private Cloudflare storage

**The three lesson films now live in a private Cloudflare R2 bucket ("game-lessons"), and the site streams them from there to signed-in students.**

- **Why:** The films must never leave the platform, and they can't sit in the public GitHub repo or on this Mac once the site runs on Vercel.
- **Structural decisions:** The site keeps checking each student's login, then fetches the requested piece of video from R2 with a read-only key and passes it on. The bucket's address is never sent to the browser, so there is no link to share. The alternative was short-lived direct links to R2, which are faster but can be copied and shared for a few minutes. Without R2 settings, the site still plays the copies on this Mac, for offline work.
- **What works now:** All three films are in R2 (sizes checked against the originals), and the read-only key reads them. A signed-out visitor is still refused.
- **Left undone:** End-to-end playback while signed in has not been re-tested, because the local database app (OrbStack) would not start. The same four R2 settings still need to be added to Vercel. An empty bucket named "game" was also created during setup; it can be deleted.
- **Open questions for the founder:** None.

## 2026-12-14 — GAME website: real brain and firing neurons in the hero

**The hero brain is now built from a real MRI brain scan and real reconstructed human neurons, and the ENTER button sits at the centre of the brain.**

- **Why:** The founder said the brain still did not look like a brain, and the "neuron fires and sparks an idea" story was not coming through. The earlier brain was drawn from maths, so it could only ever approximate one.
- **Structural decisions:** The brain surface comes from a published 3D model made from an MRI scan (NIH 3D "Full brain", licence CC BY-NC-SA 4.0). The neurons come from a real human pyramidal cell traced in a lab (NeuroMorpho.Org). Both were converted once into small data files (about 550 KB in total) that the page loads. The alternative, buying a commercial model, would cost money and is unlicensed for this kind of reuse. The licence requires credit, so a credit line now sits in the site footer. Because it is a non-commercial licence, it suits a not-for-profit. If GAME ever charges for programmes on this site, confirm with a lawyer or swap the model.
- **What works now:** Visitors see dust gather into a recognisable brain. Then six neurons fire in turn: the signal climbs the branches, the cell body flashes, and the pulse runs down the axon into the next neuron. Each one is placed in the part of the brain that stands for an AN-IDEA stage, and the caption names that stage as it fires. The last pulse lands in the centre, where the ENTER ring glows gold: "Every idea starts as a spark." ENTER now stays pinned to the brain's centre on every screen size.
- **Left undone:** Mobile layout of the new hero has not been checked yet. The old maths-based brain file is still in the code because the "Play the world" page uses parts of it.
- **Open questions for the founder:** Is a non-commercial licence acceptable for the brain model, given that GAME's programmes may carry fees later?

## 2026-12-14 — GAME: Chai-stall economics lessons (5.1 and 5.2)

**Two new hand-drawn lesson films, built from sourced facts, are playable in the learning space.**

- **Why:** Students believe viral reels about street businesses earning lakhs a day. The founder's AN-IDEA "Expertise" week needs a lesson that teaches unit economics, licences, business-plan basics, timelines and idea choice on a business every student knows.
- **Structural decisions:**
  - One story told across two lessons. 5.1 ends on a cliffhanger about a character (Sushma) and 5.2 opens on it, so students come back for the next lesson. The alternative, one 4½-minute lesson, lost because it was too long to hold attention.
  - Every number comes from a facts file with its source (FSSAI, Street Vendors Act 2014, PIB, CBIC, milk, sugar and LPG prices). Worked examples are labelled as examples. No viral claim is presented as true, and no real person is named.
  - The lesson-film engine is now shared (`videos/lib/`). Future lessons reuse the same hand-drawn world, characters and timing system, which keeps them consistent and cheaper to make.
- **What works now:** A student can watch 5.1 "The real maths of a chai tapri" (2:31) and 5.2 "Sushma's first six months" (2:32) in the learning space, with Alka's narration, music, sound effects and progress saving.
- **Left undone:** Lesson 1 in the learning space is still the older slide-style film. Its hand-drawn remake exists only as a 25-second opening. LPG use per cup and the helper's wage are estimates, labelled as such. The Bengaluru trade-licence fee could not be confirmed, so it is not shown.
- **Open questions for the founder:** Should Riya and Sushma become recurring GAME characters across all lessons? Should the lessons carry Kannada or Hindi subtitles?

## 2026-12-14 — GAME: New website, student learning space and first lesson film

**Replaced the old single-page site with a full GAME website, a working student login with a lesson player, a 3D "learning world", and a 2 min 40 s Lesson 1 video built entirely in code.**

- **Why:** The previous site did not explain what GAME is, why it matters or who it serves, and gave students nowhere to learn. Investors and partner universities need to understand the impact quickly; students need to log in and start a lesson.
- **Structural decisions:**
  - Website and learning space are one Next.js app (`web/`), so the "Student login" button leads straight into lessons. Alternative was WordPress + an LMS plugin (as the earlier website brief suggested); it lost because it cannot host the 3D world, the custom motion or our own lesson player.
  - Database: Postgres through a standard driver, running locally in Docker today. It works unchanged on Neon — only the connection address changes. Hosting on Vercel comes later, as agreed.
  - All site content comes from the founder's documents (GAME Plan 2027–32, Srinivas University presentation, Admissions Support Plan). The GAME Plan PDF is shown as-is on its own page; nothing on the site invents figures.
  - Lesson videos are generated from a script file, so changing the voice re-times the whole film automatically.
- **What works now:**
  - Home page: 3D island that assembles from particles with an "Enter" ring, the problem GAME solves (with sources), five beliefs, the interactive AN-IDEA model, the five-stage ECMM staircase, pathways by life stage, how a lesson works, the impact flywheel, a structured founder profile for Prof. SK Prasad, Synergeversity and Srinivas University.
  - 14 programme pages, one per programme in the documents.
  - "Play the world": students fly between the six AN-IDEA stations, see each week's quest and start learning.
  - Student login (one test student is seeded for local testing), dashboard with progress and XP, lesson page with video, key ideas and weekly quest. Watching position and completion are saved.
  - Lesson 1 "From job-seeker to job-creator" (2:40) plays in the learning space.
- **Left undone:**
  - The lesson voice is a temporary computer voice. ElevenLabs (voice "Alka") is wired up and waits only for the API key.
  - No music bed on the lesson yet (no licensed music source connected).
  - Photos are free stock photos of Indian students as placeholders; a real photoshoot at Srinivas University is recommended.
  - The founder's portrait is low resolution (taken from the presentation).
  - Admin panel, enrolment/payment, certificates and the other 17 lessons are later phases.
  - Higgsfield imagery not used yet (no key).
  - Not deployed; runs on this machine only.
- **Open questions for the founder:**
  - Which logos may be shown publicly, and how? (Andhra University, VTU, Bangalore University, CII, MHRD, ISTD, ISB, IIPE, ITCA, Kingston University — currently shown as "institutions across the founder's career".)
  - Official contact email, phone and address for the site (none are invented).
  - Confirm the programme count (14) and whether fees (₹500 per module, from the earlier brief) should be shown.
  - A high-resolution portrait and permission to photograph students.
