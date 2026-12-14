"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PROGRAMMES, STAGES, type Stage } from "@/content/programmes";
import { Photo } from "../Photo";
import { Reveal, WordRise } from "../Reveal";
import { useSheen } from "../useSheen";
import type { PhotoKey } from "@/content/photos";

const EASE = [0.22, 1, 0.36, 1] as const;
const ORDER: Stage[] = ["school", "ug", "pg", "founder", "professional"];
const STAGE_PHOTO: Record<Stage, PhotoKey> = {
  school: "classroom",
  ug: "steps",
  pg: "teamTable",
  founder: "builder",
  professional: "potter",
};

/* ───────────────────────── Pathways ───────────────────────── */
export function Pathways() {
  const [stage, setStage] = useState<Stage>("ug");
  const list = PROGRAMMES.filter((p) => p.stages.includes(stage));
  const sheen = useSheen();
  return (
    <section id="pathways" className="section relative">
      <div className="wrap">
        <div className="max-w-3xl">
          <Reveal>
            <p className="t-eyebrow">One academy, every stage</p>
          </Reveal>
          <h2 className="t-title mt-5">
            <WordRise text="Wherever you are," /> <span className="serif">there&rsquo;s a next level.</span>
          </h2>
        </div>

        <div className="mt-12 flex flex-wrap gap-2" role="tablist" aria-label="Choose your stage">
          {ORDER.map((k) => (
            <button
              key={k}
              role="tab"
              aria-selected={stage === k}
              onClick={() => setStage(k)}
              className="relative rounded-full px-5 py-2.5 text-[0.92rem] transition-colors duration-500"
            >
              {stage === k && (
                <motion.span layoutId="stage-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 300, damping: 30 }} />
              )}
              <span className={`relative ${stage === k ? "text-white" : "text-ink-2 hover:text-ink"}`}>{STAGES[k].label}</span>
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="relative aspect-[4/5] lg:aspect-auto">
            <AnimatePresence mode="popLayout">
              <motion.div
                key={stage}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.04, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(10px)" }}
                transition={{ duration: 0.9, ease: EASE }}
              >
                <Photo k={STAGE_PHOTO[stage]} className="h-full w-full" />
              </motion.div>
            </AnimatePresence>
            <div className="glass-strong absolute bottom-4 left-4 right-4 rounded-[16px] p-5">
              <p className="t-eyebrow">{STAGES[stage].label}</p>
              <p className="mt-1 text-lg text-ink">{STAGES[stage].who}</p>
            </div>
          </div>

          <motion.ul layout className="grid content-start gap-3 sm:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => (
                <motion.li
                  key={p.slug}
                  layout
                  initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.97, filter: "blur(6px)" }}
                  transition={{ duration: 0.6, ease: EASE, delay: i * 0.04 }}
                >
                  <Link
                    href={`/programmes/${p.slug}`}
                    onPointerMove={sheen}
                    className="glass sheen group flex h-full flex-col rounded-[16px] p-6 transition-transform duration-700 [transition-timing-function:var(--ease-out)] hover:-translate-y-px"
                  >
                    <span className="relative z-10 flex items-center gap-2 text-[0.72rem] font-medium uppercase tracking-[0.14em] text-mute">
                      <span className="h-2 w-2 rounded-full" style={{ background: p.hue }} /> {p.family}
                    </span>
                    <span className="relative z-10 mt-4 text-[1.15rem] font-medium leading-snug tracking-[-0.015em] text-ink">{p.name}</span>
                    <span className="relative z-10 mt-2 text-[0.92rem] leading-relaxed text-ink-2">{p.promise}</span>
                    <span className="relative z-10 mt-auto flex items-center justify-between pt-6 text-[0.82rem] text-mute">
                      {p.format[0]}
                      <span className="translate-x-0 text-ink opacity-0 transition-all duration-500 group-hover:translate-x-1 group-hover:opacity-100">→</span>
                    </span>
                  </Link>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── How learning works ───────────────────────── */
const STEPS = [
  { t: "Watch", b: "A short, beautifully made lesson — real stories, clear diagrams, a warm voice.", hue: "#F5A524" },
  { t: "Play", b: "Turn the idea into a quest: interviews, experiments, small bets in the real world.", hue: "#2BB673" },
  { t: "Build", b: "Every module leaves an artifact — a canvas, a model, a landing page, a pitch.", hue: "#2F9BD6" },
  { t: "Reflect", b: "An AI coach asks the right questions; mentors review the work, not status updates.", hue: "#7C5CFF" },
  { t: "Level up", b: "Earn the certificate, unlock the next world, climb the maturity staircase.", hue: "#E5484D" },
];

export function HowLearning() {
  return (
    <section className="section relative" aria-labelledby="how-h">
      <div className="wrap grid items-center gap-16 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <Reveal>
            <p className="t-eyebrow">How a GAME lesson works</p>
          </Reveal>
          <h2 id="how-h" className="t-title mt-5">
            <WordRise text="Watch. Play. Build." /> <span className="serif">Level up.</span>
          </h2>
          <ol className="mt-10 space-y-1">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.t} delay={i * 0.06}>
                <div className="flex gap-5 rounded-2xl py-4">
                  <span className="tnum mt-0.5 text-sm text-mute">0{i + 1}</span>
                  <div>
                    <p className="flex items-center gap-2.5 text-lg font-medium text-ink">
                      <span className="h-2 w-2 rounded-full" style={{ background: s.hue }} /> {s.t}
                    </p>
                    <p className="mt-1 max-w-[46ch] leading-relaxed text-ink-2">{s.b}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
        <Reveal delay={0.1}>
          <LessonMock />
        </Reveal>
      </div>
    </section>
  );
}

function LessonMock() {
  return (
    <div className="relative">
      <div className="glass-strong float relative rounded-[20px] p-3">
        <div className="relative aspect-video overflow-hidden rounded-[16px] bg-[#0f1838]">
          <Photo k="workshop" className="absolute inset-0 h-full w-full rounded-none opacity-80" sizes="50vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1530]/80 via-transparent to-transparent" />
          <div className="absolute left-5 top-5 rounded-full bg-white/15 px-3 py-1 text-[0.7rem] font-medium tracking-[0.14em] text-white backdrop-blur-md">
            LESSON 1 · AWARENESS
          </div>
          <div className="absolute bottom-5 left-5 right-5">
            <p className="text-xl font-medium tracking-[-0.02em] text-white">From job-seeker to job-creator</p>
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/20">
              <motion.div
                className="h-full rounded-full bg-gold"
                initial={{ width: "8%" }}
                whileInView={{ width: "62%" }}
                transition={{ duration: 3, ease: EASE }}
              />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 p-2 pt-3 text-[0.8rem]">
          {["Watch", "Quest", "Reflect"].map((t, i) => (
            <div key={t} className={`rounded-xl px-3 py-2.5 ${i === 0 ? "bg-ink text-white" : "bg-white/70 text-ink-2"}`}>
              {t}
            </div>
          ))}
        </div>
      </div>
      {/* AI coach bubble */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.8 }}
        className="glass-strong absolute -bottom-10 -left-4 max-w-[270px] rounded-[16px] p-4 md:-left-10"
      >
        <p className="flex items-center gap-2 text-[0.72rem] font-medium uppercase tracking-[0.14em] text-mute">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7C5CFF]" /> AI coach
        </p>
        <p className="mt-2 text-[0.92rem] leading-snug text-ink">
          You noticed three problems at the bus stop. Which one would people pay to fix?
        </p>
      </motion.div>
      {/* XP chip */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE, delay: 1.1 }}
        className="glass-strong absolute -right-3 -top-5 flex items-center gap-2 rounded-full px-4 py-2 text-[0.85rem] md:-right-8"
      >
        <span className="text-gold">◆</span> <span className="tnum font-medium">+120 XP</span>
        <span className="text-mute">· Quest unlocked</span>
      </motion.div>
    </div>
  );
}

/* ───────────────────────── Impact flywheel ───────────────────────── */
const WHEEL = [
  "A student discovers their strength",
  "Learns by playing, with AI as coach",
  "Works on real problems, with real firms",
  "Starts a venture — or joins one ready",
  "MSMEs gain professional managers",
  "The ecosystem climbs a stage",
];

export function Impact() {
  const [hover, setHover] = useState<number | null>(null);
  const R = 200;
  return (
    <section className="section relative" aria-labelledby="impact-h">
      <div className="wrap grid items-center gap-16 lg:grid-cols-[1fr_1fr]">
        <div>
          <Reveal>
            <p className="t-eyebrow">The impact case</p>
          </Reveal>
          <h2 id="impact-h" className="t-title mt-5">
            <WordRise text="One learner." /> <span className="serif">A whole ecosystem</span>
            <WordRise text=" moves." delay={0.2} />
          </h2>
          <Reveal delay={0.15}>
            <p className="t-lead mt-6 max-w-[48ch]">
              GAME connects the parts that usually work alone — schools, universities, industry, MSMEs and founders —
              into one flywheel. Each turn produces more capable people and more opportunities for the next learner.
            </p>
          </Reveal>
          <Reveal delay={0.25} className="mt-10 grid grid-cols-2 gap-3">
            {[
              ["20", "free Future-Ready certificates for Class XII"],
              ["100", "days from idea to investor pitch, 1-on-1 mentored"],
              ["~10", "UG papers exempted for CPM learners"],
              ["50%", "of Industry Ready learning is a live project"],
            ].map(([n, l]) => (
              <div key={l} className="glass rounded-[16px] p-5">
                <p className="tnum text-3xl font-medium tracking-[-0.04em]">{n}</p>
                <p className="mt-1 text-[0.85rem] leading-snug text-mute">{l}</p>
              </div>
            ))}
          </Reveal>
        </div>

        <Reveal delay={0.1} className="relative mx-auto aspect-square w-full max-w-[520px]">
          <svg viewBox="-260 -260 520 520" className="h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="ring" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#F5A524" />
                <stop offset=".5" stopColor="#7C5CFF" />
                <stop offset="1" stopColor="#2F9BD6" />
              </linearGradient>
            </defs>
            <circle r={R} fill="none" stroke="rgba(11,21,48,.08)" strokeWidth="1" />
            <motion.circle
              r={R}
              fill="none"
              stroke="url(#ring)"
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 2.6, ease: EASE }}
              style={{ rotate: -90 }}
            />
            <g style={{ transformOrigin: "0 0" }} className="animate-[spin_40s_linear_infinite]">
              <circle cx={R} cy={0} r="5" fill="#E3A42B" />
            </g>
          </svg>
          <div className="absolute inset-[24%] grid place-items-center rounded-full glass-strong text-center">
            <div className="px-6">
              <p className="font-logo text-3xl font-semibold tracking-[0.06em] text-navy">GAME</p>
              <p className="mt-1 text-[0.8rem] text-mute">the learning flywheel</p>
            </div>
          </div>
          {WHEEL.map((w, i) => {
            const a = (i / WHEEL.length) * Math.PI * 2 - Math.PI / 2;
            const x = 50 + Math.cos(a) * 38.5;
            const y = 50 + Math.sin(a) * 38.5;
            return (
              <motion.div
                key={w}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.4 + i * 0.25 }}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                className={`glass-strong absolute w-[150px] -translate-x-1/2 -translate-y-1/2 rounded-2xl px-3 py-2.5 text-center text-[0.78rem] leading-snug transition-all duration-500 ${
                  hover === i ? "scale-105 text-ink" : "text-ink-2"
                }`}
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <span className="tnum mr-1 text-mute">{i + 1}</span> {w}
              </motion.div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────── Founder ───────────────────────── */
const CRED = [
  ["40 years", "of teaching, research and administration"],
  ["350+", "MBA project reports guided"],
  ["12 · 6", "M.Phil theses · doctoral scholars guided"],
  ["30+ · 4", "articles published · books"],
];
const ROLES = [
  ["Now", "Dean, Srinivas University · Founder & President, GAME and Synergeversity"],
  ["Education", "MBA and Ph.D., Andhra University"],
  ["Examinations", "Chairman, Board of Examiners, VTU"],
  ["Governance", "Academic Council Member, Bangalore University"],
  ["2015 – 17", "Member, Skill Committee, South Region"],
  ["Industry", "Board of Governors, Board of Apprenticeship Training, Southern Region"],
  ["1990 – 93", "Secretary & Treasurer, ISTD Visakhapatnam Chapter"],
];
const INSTITUTIONS = [
  ["andhra-university", "Andhra University"],
  ["vtu", "Visvesvaraya Technological University"],
  ["bangalore-university", "Bangalore University"],
  ["cii", "Confederation of Indian Industry"],
  ["mhrd", "MHRD, Government of India"],
  ["istd", "Indian Society for Training & Development"],
  ["isb", "Indian School of Business"],
  ["iipe", "Indian Institution of Production Engineers"],
  ["itca", "Indian Technology Congress Association"],
  ["kingston", "Kingston University London"],
];

export function Founder() {
  return (
    <section id="founder" className="section relative">
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr]">
          <Reveal>
            <div className="glass-strong relative mx-auto max-w-sm rounded-[24px] p-3">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-[#e9ecf4]">
                <Image src="/brand/prof-sk-prasad.png" alt="Prof. SK Prasad" fill sizes="360px" className="object-cover" />
              </div>
              <div className="px-3 pb-2 pt-5">
                <p className="text-xl font-medium tracking-[-0.02em]">Prof. SK Prasad</p>
                <p className="mt-1 text-[0.9rem] text-mute">Founder & President, GAME · Dean, Srinivas University</p>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <p className="t-eyebrow">The founder</p>
            </Reveal>
            <h2 className="t-title mt-5">
              <WordRise text="Four decades of" /> <span className="serif">building builders.</span>
            </h2>
            <Reveal delay={0.15}>
              <p className="t-lead mt-6 max-w-[54ch]">
                Prof. SK Prasad has spent forty years at the meeting point of classrooms, examination boards and industry
                bodies. GAME and Synergeversity are what that career adds up to: a way to give every student the
                practical, entrepreneurial education that a lifetime in academia showed was missing.
              </p>
            </Reveal>

            <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
              {CRED.map(([n, l], i) => (
                <Reveal key={l} delay={i * 0.06} className="glass rounded-[16px] p-5">
                  <p className="tnum text-2xl font-medium tracking-[-0.03em]">{n}</p>
                  <p className="mt-1 text-[0.82rem] leading-snug text-mute">{l}</p>
                </Reveal>
              ))}
            </div>

            <ul className="mt-10 divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {ROLES.map(([k, v], i) => (
                <Reveal as="li" key={v} delay={i * 0.04} className="grid grid-cols-[120px_1fr] gap-4 py-4 md:grid-cols-[160px_1fr]">
                  <span className="text-[0.82rem] uppercase tracking-[0.12em] text-mute">{k}</span>
                  <span className="text-ink-2">{v}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>

        <Reveal className="mt-20">
          <p className="t-eyebrow text-center">Institutions across the founder&rsquo;s career</p>
          <div className="relative mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
            <div className="flex w-max animate-[marquee_48s_linear_infinite] gap-4">
              {[...INSTITUTIONS, ...INSTITUTIONS].map(([f, n], i) => (
                <div key={i} className="glass grid h-24 w-44 shrink-0 place-items-center rounded-[14px] p-4" title={n}>
                  <Image src={`/partners/${f}.png`} alt={n} width={140} height={70} className="max-h-14 w-auto object-contain mix-blend-multiply grayscale-[35%]" />
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────── Synergeversity + Srinivas ───────────────────────── */
export function Partners() {
  return (
    <section id="synergeversity" className="section relative">
      <div className="wrap grid gap-4 md:grid-cols-2">
        <Reveal className="glass rounded-[24px] p-8">
          <Image src="/brand/synergeversity.jpg" alt="Synergeversity — Fusion of knowledge with practice" width={160} height={88} className="h-20 w-auto mix-blend-multiply" />
          <h3 className="t-h3 mt-8">Synergeversity</h3>
          <p className="mt-3 leading-relaxed text-ink-2">
            GAME&rsquo;s flagship initiative to close the gap between higher education and the corporate world — a
            collaborative ecosystem that turns university students into industry-ready professionals through online and
            green learning technologies.
          </p>
          <p className="mt-6 text-lg font-medium text-ink">Fusion of knowledge with practice.</p>
        </Reveal>
        <Reveal delay={0.1} className="glass rounded-[24px] p-8">
          <Image src="/brand/srinivas-university.jpg" alt="Srinivas University" width={200} height={100} className="h-16 w-auto mix-blend-multiply" />
          <h3 className="t-h3 mt-10">Srinivas University, Bengaluru</h3>
          <p className="mt-3 leading-relaxed text-ink-2">
            GAME&rsquo;s academic partner in Bengaluru. Class XII students take free Future-Ready certificates on campus,
            undergraduates can study CPM and AN-IDEA alongside their degree, and MBA students finish with MIRACLE.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────── Final CTA ───────────────────────── */
export function FinalCta() {
  return (
    <section className="section relative">
      <div className="wrap">
        <Reveal className="glass-strong relative overflow-hidden rounded-[24px] px-8 py-16 text-center md:px-16 md:py-20">
          <p className="t-eyebrow">Ready, player one</p>
          <h2 className="t-title mx-auto mt-5 max-w-[18ch]">
            Your first lesson is three minutes away.
          </h2>
          <p className="t-lead mx-auto mt-6 max-w-[46ch]">
            Sign in to the GAME learning space, open Lesson 1 and start your first quest. Free for every student.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/login" className="btn btn-gold">
              Student login <span className="arrow">→</span>
            </Link>
            <Link href="/programmes" className="btn btn-glass glass">
              See the programmes
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
