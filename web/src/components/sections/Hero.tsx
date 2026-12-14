"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const HeroBrain = dynamic(() => import("../world/HeroBrain"), { ssr: false });
const REGION_LINES = [
  ["Awareness", "See the problems around you", "#F5A524"],
  ["Nurture", "Grow curiosity into a question", "#2BB673"],
  ["Interest", "Talk to real customers", "#2F9BD6"],
  ["Desire", "Prove people want it", "#E5484D"],
  ["Expertise", "Learn the money and the craft", "#7C5CFF"],
  ["Action", "Launch, pitch, begin", "#3B5BDB"],
  ["Idea", "Every idea starts as a spark", "#C98A12"],
] as const;
const EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const [entering, setEntering] = useState(false);
  const [film, setFilm] = useState(false);
  const [lit, setLit] = useState(-10);
  const anchor = useRef<HTMLDivElement>(null);

  // ENTER: the camera flies into the brain, the page whites out, the GAME film takes the whole screen
  const enter = () => {
    if (entering) return;
    setEntering(true);
    setTimeout(() => {
      setFilm(true);
      document.documentElement.style.overflow = "hidden";
    }, 1300);
  };
  const closeFilm = () => {
    setFilm(false);
    setEntering(false);
    document.documentElement.style.overflow = "";
    setTimeout(() => document.querySelector("#why")?.scrollIntoView({ behavior: "smooth" }), 400);
  };

  return (
    <section className="relative h-[100svh] min-h-[720px] w-full overflow-hidden" aria-label="Welcome to GAME">
      {/* the world assembles behind everything */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, ease: EASE }}
      >
        <HeroBrain entering={entering} onActive={setLit} anchorRef={anchor} />
      </motion.div>

      {/* ENTER: pinned to the centre of the brain, where the last neuron's signal lands and becomes an idea */}
      <div ref={anchor} className="pointer-events-none absolute left-0 top-0 z-10 opacity-0 will-change-transform">
        <div className="pointer-events-auto absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2">
          <motion.button
            onClick={enter}
            aria-label="Enter the GAME world"
            initial={{ opacity: 0, scale: 0.85, filter: "blur(10px)" }}
            animate={{ opacity: entering ? 0 : 1, scale: entering ? 1.6 : 1, filter: "blur(0px)" }}
            transition={{ duration: entering ? 1.1 : 1.6, ease: EASE, delay: entering ? 0 : 2.6 }}
            className="group relative grid h-[148px] w-[148px] place-items-center rounded-full"
          >
            <svg className="absolute inset-0 h-full w-full animate-[spin_28s_linear_infinite]" viewBox="0 0 132 132" aria-hidden>
              <circle cx="66" cy="66" r="64" fill="none" stroke="rgba(11,21,48,.28)" strokeWidth="0.75" strokeDasharray="1 5" />
            </svg>
            <span
              className={`absolute inset-[16px] rounded-full transition-[box-shadow] duration-700 ${
                lit === 6 ? "shadow-[0_0_0_1px_rgba(201,138,18,.55),0_0_44px_6px_rgba(245,165,36,.35)]" : "shadow-[0_0_0_1px_rgba(11,21,48,.12)]"
              }`}
            />
            <span className="glass absolute inset-[16px] rounded-full transition-all duration-700 [transition-timing-function:var(--ease-out)] group-hover:inset-[10px] group-hover:bg-white/75" />
            <span className="relative pl-[0.4em] text-[0.8rem] font-semibold tracking-[0.42em] text-ink">ENTER</span>
          </motion.button>
        </div>
        <motion.p
          className="glass absolute left-0 top-[96px] w-max -translate-x-1/2 rounded-full px-4 py-1.5 text-center text-[0.8rem] text-ink-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: entering ? 0 : 1 }}
          transition={{ duration: 1.2, delay: entering ? 0 : 3.2 }}
        >
          {lit >= 0 ? (
            <span>
              <b style={{ color: REGION_LINES[lit][2] }}>{REGION_LINES[lit][0]}</b> · {REGION_LINES[lit][1]}
            </span>
          ) : (
            "Every idea starts as a spark"
          )}
        </motion.p>
      </div>

      {/* Headline block */}
      <div className="wrap absolute inset-x-0 bottom-[clamp(2.5rem,7vh,5rem)] grid items-end gap-10 md:grid-cols-[1.35fr_1fr]">
        <div>
          <motion.p
            className="t-eyebrow mb-6 flex items-center gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.6 }}
          >
            <span className="h-px w-8 bg-[var(--mute)]" /> Learn · Play · Build
          </motion.p>
          <h1 className="t-display text-ink">
            {["Find your strength.", "Play it into the"].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block"
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.3, ease: EASE, delay: 0.7 + i * 0.12 }}
                >
                  {line}
                  {i === 1 && (
                    <>
                      {" "}
                      <span className="serif">real world.</span>
                    </>
                  )}
                </motion.span>
              </span>
            ))}
          </h1>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.2, ease: EASE, delay: 1.2 }}
          className="pb-2"
        >
          <p className="t-lead max-w-[34ch]">
            GAME is a not-for-profit academy that turns students into job-creators — through gamified lessons,
            real-world projects and an AI coach that helps every learner become their truest self.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={enter} className="btn btn-gold">
              Enter <span className="arrow">→</span>
            </button>
            <Link href="/programmes" className="btn btn-glass glass">
              Explore programmes
            </Link>
          </div>
        </motion.div>
      </div>

      {/* the GAME film, full screen */}
      <AnimatePresence>
        {film && (
          <motion.div
            className="fixed inset-0 z-[300] grid place-items-center bg-[#F6F7FB]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <video
              src="/intro/game-intro.mp4"
              autoPlay
              playsInline
              disablePictureInPicture
              controlsList="nodownload"
              onContextMenu={(e) => e.preventDefault()}
              onEnded={closeFilm}
              className="h-full w-full object-cover"
            />
            <button
              onClick={closeFilm}
              className="absolute bottom-8 right-8 rounded-full bg-white/80 px-5 py-2.5 text-[0.9rem] text-ink backdrop-blur hover:bg-white"
            >
              Skip intro →
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* white-out as we fly in */}
      <AnimatePresence>
        {entering && (
          <motion.div
            className="pointer-events-none absolute inset-0 z-40 bg-[var(--paper)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.6 }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
