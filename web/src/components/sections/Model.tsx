"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { STATIONS } from "../world/island";
import { Reveal, WordRise } from "../Reveal";

const EASE = [0.22, 1, 0.36, 1] as const;

// Objectives are verbatim from the GAME Plan; "quest" is how the LMS turns each into play.
const DETAIL: Record<string, { objective: string; quest: string }> = {
  awareness: {
    objective: "Shift student mindsets from job-seekers to job-creators by demystifying entrepreneurship.",
    quest: "Spot three businesses on your street. Who started them, and what problem do they solve?",
  },
  nurture: {
    objective: "Foster creativity, curiosity, and structured problem-finding skills.",
    quest: "Collect ten everyday frustrations from people around you. Rank them by how often they happen.",
  },
  interest: {
    objective: "Channel raw curiosity into structured market research and customer discovery.",
    quest: "Interview five real people about your top problem. Record what surprised you.",
  },
  desire: {
    objective: "Build conviction around a specific idea by proving its desirability and viability.",
    quest: "Get ten people to pre-commit — a sign-up, a deposit, a promise. Proof beats opinion.",
  },
  expertise: {
    objective: "Equip students with the technical, financial, and operational skills needed to build a business.",
    quest: "Build a one-page money model: what it costs, what you charge, when you break even.",
  },
  action: {
    objective: "Transition from planning to real-world execution and pitching.",
    quest: "Launch something small and real this week. Then pitch it in three minutes.",
  },
};

export function Model() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setActive((a) => (a + 1) % STATIONS.length), 4200);
    return () => clearInterval(id);
  }, [auto]);
  const s = STATIONS[active];
  const d = DETAIL[s.key];

  return (
    <section id="model" className="section relative overflow-hidden">
      {/* hue glow follows the active stage */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.18] blur-[120px]"
        animate={{ backgroundColor: s.hue }}
        transition={{ duration: 1.6, ease: EASE }}
      />
      <div className="wrap relative">
        <div className="max-w-3xl">
          <Reveal>
            <p className="t-eyebrow">The GAME model of entrepreneurship development</p>
          </Reveal>
          <h2 className="t-title mt-5">
            <WordRise text="Six weeks." /> <span className="serif">Six moves.</span>
            <br />
            <WordRise text="One idea, made real." delay={0.25} />
          </h2>
          <Reveal delay={0.2}>
            <p className="t-lead mt-6 max-w-[52ch]">
              AN-IDEA takes an undergraduate with zero business experience from awareness to action — one module a
              week, online, self-paced and free. Each stage is a world to explore and a quest to complete.
            </p>
          </Reveal>
        </div>

        {/* Letters */}
        <div
          className="mt-16 grid grid-cols-6 gap-2 md:gap-4"
          role="tablist"
          aria-label="AN-IDEA stages"
          onPointerEnter={() => setAuto(false)}
        >
          {STATIONS.map((st, i) => {
            const on = i === active;
            return (
              <button
                key={st.key}
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setAuto(false);
                  setActive(i);
                }}
                onPointerEnter={() => setActive(i)}
                className="group relative flex flex-col items-start rounded-[16px] p-3 text-left md:p-5"
              >
                {on && (
                  <motion.span
                    layoutId="an-idea-pill"
                    className="glass-strong absolute inset-0 rounded-[16px]"
                    transition={{ type: "spring", stiffness: 260, damping: 30 }}
                  />
                )}
                <span
                  className="relative font-display font-semibold text-[clamp(2.75rem,9vw,8rem)] font-semibold leading-none transition-colors duration-700"
                  style={{ color: on ? st.hue : "rgba(11,21,48,.14)" }}
                >
                  {st.letter}
                </span>
                <span className={`relative mt-2 text-[0.7rem] font-medium uppercase tracking-[0.14em] transition-colors duration-500 md:text-xs ${on ? "text-ink" : "text-mute"}`}>
                  {st.name}
                </span>
                <span className="relative mt-3 hidden h-[2px] w-full overflow-hidden rounded-full bg-[var(--line)] md:block">
                  {on && auto && (
                    <motion.span
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{ backgroundColor: st.hue }}
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 4.2, ease: "linear" }}
                    />
                  )}
                  {on && !auto && <span className="absolute inset-0 rounded-full" style={{ backgroundColor: st.hue }} />}
                </span>
              </button>
            );
          })}
        </div>

        {/* Detail */}
        <div className="glass mt-6 grid gap-8 rounded-[24px] p-8 md:grid-cols-[auto_1fr_1fr] md:p-8">
          <div className="flex items-center gap-4 md:block">
            <p className="t-eyebrow">Week</p>
            <AnimatePresence mode="popLayout">
              <motion.p
                key={s.week}
                initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
                transition={{ duration: 0.6, ease: EASE }}
                className="tnum text-6xl font-medium tracking-[-0.05em] md:mt-2 md:text-7xl"
                style={{ color: s.hue }}
              >
                0{s.week}
              </motion.p>
            </AnimatePresence>
          </div>
          <Swap k={s.key} label="Objective" text={d.objective} />
          <Swap k={s.key + "q"} label="Your quest" text={d.quest} serif />
        </div>

        <Reveal className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/world" className="btn btn-primary">
            Walk the AN-IDEA world <span className="arrow">→</span>
          </Link>
          <Link href="/programmes/an-idea" className="btn btn-glass glass">
            Programme details
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function Swap({ k, label, text, serif }: { k: string; label: string; text: string; serif?: boolean }) {
  return (
    <div className="min-h-[120px]">
      <p className="t-eyebrow">{label}</p>
      <AnimatePresence mode="wait">
        <motion.p
          key={k}
          initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
          transition={{ duration: 0.55, ease: EASE }}
          className={`mt-3 ${serif ? "text-xl font-medium leading-snug text-ink" : "text-lg leading-relaxed text-ink-2"}`}
        >
          {text}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────── ECMM ───────────────────────── */
const ECMM = [
  { n: 1, name: "Awareness & Inspiration", hue: "#F5A524", points: ["Limited entrepreneurial culture", "Basic education on entrepreneurship", "Minimal policy support", "Informal access to capital", "Few networking opportunities"] },
  { n: 2, name: "Engagement & Skill Building", hue: "#1F9AA8", points: ["Emerging awareness", "Introductory training programmes", "Initial government or institutional support", "Early-stage funding availability"] },
  { n: 3, name: "Enablement & Experimentation", hue: "#2BB673", points: ["Growing entrepreneurial education", "Dedicated startup policies", "Diverse funding sources", "More incubators & accelerators"] },
  { n: 4, name: "Growth & Sustainability", hue: "#EF5A2F", points: ["Celebrated entrepreneurial culture", "Entrepreneurship education mainstreamed", "Advanced regulatory frameworks", "Expansion-stage financial support", "National & international networks"] },
  { n: 5, name: "Global Leadership & Innovation", hue: "#14235C", points: ["Innovation-driven culture", "Entrepreneurial research institutions", "Dynamic, adaptive policy", "Global capital & market access", "World-class ecosystem"] },
];

export function Ecmm() {
  const [open, setOpen] = useState(2);
  return (
    <section id="ecmm" className="section relative">
      <div className="wrap">
        <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <Reveal>
              <p className="t-eyebrow">Powered by ECMM</p>
            </Reveal>
            <h2 className="t-title mt-5">
              <WordRise text="Entrepreneurship" /> grows
              <WordRise text=" in stages." delay={0.2} />
            </h2>
          </div>
          <Reveal delay={0.15}>
            <p className="t-lead">
              The Five-Stage Entrepreneurship Capability Maturity Model shows governments, institutions, incubators and
              founders where they stand — and what it takes to reach the next level. GAME&rsquo;s programmes are built to help
              learners and institutions climb it.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 flex flex-col gap-3 md:h-[520px] md:flex-row md:items-end">
          {ECMM.map((st, i) => {
            const isOpen = open === i;
            return (
              <motion.button
                key={st.n}
                onClick={() => setOpen(i)}
                onPointerEnter={() => setOpen(i)}
                aria-expanded={isOpen}
                layout
                transition={{ type: "spring", stiffness: 200, damping: 30 }}
                className="glass relative flex flex-col overflow-hidden rounded-[16px] p-6 text-left md:p-7"
                style={{
                  flex: isOpen ? 2.4 : 1,
                  minHeight: `${280 + i * 60}px`,
                }}
              >
                <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: st.hue }} />
                <span className="tnum text-[0.75rem] font-medium tracking-[0.14em] text-mute">STAGE {st.n}</span>
                <span className="t-h3 mt-3 max-w-[14ch]" style={{ color: isOpen ? st.hue : undefined }}>
                  {st.name}
                </span>
                <AnimatePresence>
                  {isOpen && (
                    <motion.ul
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE, delay: 0.15 }}
                      className="mt-auto space-y-2 pt-6 text-[0.95rem] text-ink-2"
                    >
                      {st.points.map((p) => (
                        <li key={p} className="flex gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: st.hue }} />
                          {p}
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
