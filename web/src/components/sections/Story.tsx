"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Counter } from "../Counter";
import { Photo } from "../Photo";
import { Reveal, WordRise } from "../Reveal";
import { useSheen } from "../useSheen";

/* ───────────────────────── Proof strip ───────────────────────── */
export function Proof() {
  const items = [
    { n: 2014, label: "Founded as a not-for-profit by Global Educational Trust", plain: true },
    { n: 10000, suffix: "+", label: "Free online certifications earned by students through GAME" },
    { n: 100, suffix: "+", label: "Management & entrepreneurship educators, trainers and researchers in the network" },
    { n: 14, label: "Programmes — from Class XII to MSME owners" },
  ];
  return (
    <section className="relative z-10 -mt-6" aria-label="GAME in numbers">
      <div className="wrap">
        <div className="glass grid grid-cols-2 gap-y-8 rounded-[24px] px-6 py-8 md:grid-cols-4 md:px-10">
          {items.map((it, i) => (
            <Reveal key={it.label} delay={i * 0.08} className="px-2 md:border-l md:border-[var(--line)] md:first:border-0 md:pl-8 md:first:pl-0">
              <div className="text-[clamp(2rem,3.4vw,2.75rem)] font-medium tracking-[-0.04em] text-ink">
                {it.plain ? <span className="tnum">{it.n}</span> : <Counter to={it.n} suffix={it.suffix} />}
              </div>
              <p className="mt-2 max-w-[24ch] text-[0.85rem] leading-snug text-mute">{it.label}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── The problem ───────────────────────── */
const GAPS = [
  {
    stat: "56.35%",
    title: "Only about half of graduates are job-ready.",
    body: "India's employability rate rose to 56.35% in the India Skills Report 2026 — driven by digital skills. The other half are still waiting for a bridge.",
    source: "India Skills Report 2026",
  },
  {
    stat: "~30% · 110M+",
    title: "MSMEs carry the economy — without managers.",
    body: "MSMEs contribute roughly 30% of India's GDP and employ over 110 million people, yet face a chronic “missing middle”: they cannot attract, afford or retain skilled managers.",
    source: "Ministry of MSME, Government of India",
  },
  {
    stat: "Job-seekers",
    title: "We train students to apply, not to create.",
    body: "Most students never meet entrepreneurship as something they could do. GAME's first job is to shift the mindset from job-seeker to job-creator.",
    source: "AN-IDEA programme objective",
  },
  {
    stat: "Theory ≠ practice",
    title: "Learning ends at the exam, not at the problem.",
    body: "Academic theory and real-world venture creation live in different buildings. Employers, founders and MSMEs need people who have already done the work.",
    source: "GAME programme design",
  },
];

export function Problem() {
  return (
    <section id="why" className="section relative">
      <div className="wrap grid gap-16 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="lg:sticky lg:top-32 lg:h-fit">
          <Reveal>
            <p className="t-eyebrow">Why GAME exists</p>
          </Reveal>
          <h2 className="t-title mt-5">
            <WordRise text="India has the students." />
            <br />
            <span className="text-ink-2">
              <WordRise text="The" delay={0.2} />{" "}
              bridge <WordRise text="is missing." delay={0.3} />
            </span>
          </h2>
          <Reveal delay={0.2}>
            <p className="t-lead mt-6 max-w-[44ch]">
              Between the classroom and the career — between an idea and a business — most young people are left to
              find their own way. GAME builds that bridge, one playable step at a time.
            </p>
          </Reveal>
          <Reveal delay={0.3} className="mt-10 hidden aspect-[4/3] w-full max-w-md lg:block">
            <Photo k="books" className="h-full w-full" />
          </Reveal>
        </div>

        <ol className="space-y-5">
          {GAPS.map((g, i) => (
            <GapCard key={g.title} g={g} i={i} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function GapCard({ g, i }: { g: (typeof GAPS)[number]; i: number }) {
  const sheen = useSheen();
  return (
    <Reveal as="li" delay={i * 0.05}>
      <article
        onPointerMove={sheen}
        className="glass sheen group rounded-[20px] p-8 transition-transform duration-700 [transition-timing-function:var(--ease-out)] hover:-translate-y-px md:p-8"
      >
        <div className="relative z-10">
          <div className="flex items-baseline justify-between gap-6">
            <span className="text-[clamp(2.25rem,4vw,3.5rem)] font-medium tracking-[-0.045em] text-ink">{g.stat}</span>
            <span className="tnum text-[0.8rem] text-mute">0{i + 1}</span>
          </div>
          <h3 className="t-h3 mt-5">{g.title}</h3>
          <p className="mt-3 max-w-[52ch] leading-relaxed text-ink-2">{g.body}</p>
          <p className="mt-6 text-[0.75rem] tracking-wide text-mute">Source · {g.source}</p>
        </div>
      </article>
    </Reveal>
  );
}

/* ───────────────────────── What we believe ───────────────────────── */
const BELIEFS = [
  {
    t: "Know your strength",
    b: "Every learner starts by discovering what they are naturally good at — and builds from there.",
    icon: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
  },
  {
    t: "Learn by playing",
    b: "Lessons are quests. Progress is visible. Gamified projects turn theory into moves you make.",
    icon: "M6 11h4M8 9v4M15 12h.01M18 10h.01M7 6h10a4 4 0 014 4v4a4 4 0 01-4 4H7a4 4 0 01-4-4v-4a4 4 0 014-4z",
  },
  {
    t: "Meet the real world",
    b: "Live projects, internships, industry juries and MSMEs — exposure before graduation, not after.",
    icon: "M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 010 18M12 3a15 15 0 000 18",
  },
  {
    t: "Grow with AI",
    b: "An AI coach that explains, quizzes and gives feedback — so mentors can spend time on what matters.",
    icon: "M9 3v2M15 3v2M9 19v2M15 19v2M3 9h2M3 15h2M19 9h2M19 15h2M7 7h10v10H7zM10 10h4v4h-4z",
  },
  {
    t: "Become your truest self",
    b: "The goal isn't a certificate. It's a confident person who knows who they are and what they can build.",
    icon: "M12 21s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.6-7 10-7 10z",
  },
];

export function Beliefs() {
  const sheen = useSheen();
  return (
    <section className="section relative" aria-labelledby="beliefs-h">
      <div className="wrap">
        <div className="grid items-end gap-10 md:grid-cols-[1fr_auto]">
          <div>
            <Reveal>
              <p className="t-eyebrow">What we believe</p>
            </Reveal>
            <h2 id="beliefs-h" className="t-title mt-5 max-w-[16ch]">
              <WordRise text="Education should feel like a" /> game
              <WordRise text=" worth playing." delay={0.3} />
            </h2>
          </div>
          <Reveal delay={0.2}>
            <p className="t-lead max-w-[36ch]">Five ideas shape every programme, lesson and screen at GAME.</p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-6">
          {BELIEFS.map((b, i) => (
            <Reveal
              key={b.t}
              delay={i * 0.07}
              className={i < 2 ? "md:col-span-3" : "md:col-span-2"}
            >
              <article
                onPointerMove={sheen}
                className="glass sheen flex h-full min-h-[200px] flex-col justify-between rounded-[20px] p-8 transition-transform duration-700 [transition-timing-function:var(--ease-out)] hover:-translate-y-px"
              >
                <div className="relative z-10">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/80 shadow-[inset_0_1px_0_#fff,0_6px_16px_-8px_rgba(11,21,48,.3)]">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="var(--navy)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d={b.icon} />
                    </svg>
                  </span>
                </div>
                <div className="relative z-10 mt-10">
                  <h3 className="t-h3">{b.t}</h3>
                  <p className="mt-3 leading-relaxed text-ink-2">{b.b}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

      </div>
    </section>
  );
}

function PhotoBand() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-20, 30]);
  const y3 = useTransform(scrollYProgress, [0, 1], [60, -20]);
  return (
    <div ref={ref} className="mt-24 grid grid-cols-12 gap-4">
      <motion.div style={{ y: y1 }} className="col-span-7 aspect-[16/11]">
        <Photo k="workshop" className="h-full w-full" sizes="60vw" />
      </motion.div>
      <motion.div style={{ y: y2 }} className="col-span-5 mt-16 aspect-[4/5]">
        <Photo k="thinker" className="h-full w-full" sizes="40vw" />
      </motion.div>
      <motion.div style={{ y: y3 }} className="col-span-5 col-start-2 -mt-8 aspect-[4/3]">
        <Photo k="studyPair" className="h-full w-full" sizes="40vw" />
      </motion.div>
      <motion.div style={{ y: y1 }} className="col-span-5 aspect-[4/3]">
        <Photo k="steps" className="h-full w-full" sizes="40vw" />
      </motion.div>
    </div>
  );
}
