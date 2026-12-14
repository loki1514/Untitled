"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

/**
 * The GAME idea, drawn: a spark travels through a hand-inked brain and lights six regions —
 * the six stages of AN-IDEA. Each stage sits where its job happens (a metaphor, not neuroscience):
 *   Awareness  · seeing     · the back of the brain (vision)
 *   Nurture    · listening  · the side (hearing, memory)
 *   Interest   · exploring  · the top (sensing, piecing things together)
 *   Desire     · wanting    · the centre (feeling)
 *   Expertise  · practising · the cerebellum (practised skill)
 *   Action     · doing      · the front (planning, movement)
 */
export const STAGES = [
  { key: "A1", letter: "A", name: "Awareness", verb: "See it", line: "Spot the problems around you.", hue: "#F5A524", c: [632, 270], r: 62 },
  { key: "N", letter: "N", name: "Nurture", verb: "Hear it", line: "Grow curiosity into a question.", hue: "#2BB673", c: [395, 372], r: 58 },
  { key: "I", letter: "I", name: "Interest", verb: "Explore it", line: "Talk to real customers.", hue: "#2F9BD6", c: [535, 165], r: 72 },
  { key: "D", letter: "D", name: "Desire", verb: "Want it", line: "Prove people want it.", hue: "#E5484D", c: [450, 268], r: 44 },
  { key: "E", letter: "E", name: "Expertise", verb: "Practise it", line: "Learn the money and the craft.", hue: "#7C5CFF", c: [592, 424], r: 50 },
  { key: "A2", letter: "A", name: "Action", verb: "Do it", line: "Launch, pitch, begin.", hue: "#1B2A5E", c: [275, 235], r: 84 },
] as const;

// A side-view brain, drawn as one pen outline + a few gyri strokes.
const OUTLINE =
  "M190 330 C168 252 200 170 270 125 C340 80 440 70 520 90 C600 110 662 160 682 230 C696 285 680 330 650 355 C630 372 600 378 575 372 C555 398 520 410 490 400 C458 420 420 425 380 415 C340 425 298 418 268 400 C230 385 200 365 190 330 Z";
const CEREBELLUM = "M556 382 C600 374 642 390 648 420 C652 452 616 472 576 466 C546 461 530 441 535 415 C538 399 546 386 556 382 Z";
const STEM = "M468 404 C478 440 484 482 478 524 M446 410 C452 446 452 484 446 524";
const GYRI = [
  "M300 330 C360 300 430 298 505 322", // lateral (Sylvian) fissure
  "M452 86 C440 150 470 210 455 296", // central sulcus
  "M230 220 C262 196 296 214 322 190 C342 172 372 182 392 160",
  "M226 286 C262 268 292 292 330 270 C356 255 384 270 410 255",
  "M310 120 C336 148 366 128 396 150",
  "M500 140 C532 158 556 140 590 162 C612 176 636 168 652 190",
  "M512 236 C544 222 574 246 604 232 C626 222 648 236 668 248",
  "M330 372 C362 362 392 380 426 368 C446 361 466 370 486 366",
  "M562 410 C590 402 618 410 640 420",
  "M548 432 C578 428 606 436 634 446",
];

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export default function BrainHero() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(-1);
  const [hover, setHover] = useState<number | null>(null);
  const [film, setFilm] = useState(false);
  const filmRef = useRef<HTMLVideoElement>(null);
  const closeFilm = () => {
    setFilm(false);
    document.documentElement.style.overflow = "";
    setTimeout(() => document.querySelector("#why")?.scrollIntoView({ behavior: "smooth" }), 450);
  };
  const openFilm = () => {
    setFilm(true);
    document.documentElement.style.overflow = "hidden";
  };
  const spark = useRef<SVGCircleElement>(null);
  const trail = useRef<SVGPathElement>(null);

  // the spark's route: region to region, through the neurons
  const route = useMemo(() => STAGES.map((s) => s.c), []);
  const routeD = useMemo(() => {
    let d = `M${route[0][0]} ${route[0][1]}`;
    for (let i = 1; i < route.length; i++) {
      const [x0, y0] = route[i - 1];
      const [x1, y1] = route[i];
      const mx = (x0 + x1) / 2 + (i % 2 ? 30 : -30);
      const my = (y0 + y1) / 2 + (i % 2 ? -26 : 26);
      d += ` Q${mx} ${my} ${x1} ${y1}`;
    }
    return d;
  }, [route]);

  // neuron field: deterministic dots + short dendrites inside the outline's bounds
  const neurons = useMemo(() => {
    const r = rng(7);
    const pts: [number, number][] = [];
    while (pts.length < 70) {
      const x = 190 + r() * 490;
      const y = 80 + r() * 340;
      const inside = ((x - 435) / 235) ** 2 + ((y - 250) / 160) ** 2 < 1;
      if (inside) pts.push([x, y]);
    }
    const links: [number, number][] = [];
    pts.forEach((p, i) => {
      const near = pts
        .map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1])] as [number, number])
        .filter(([j, d]) => j !== i && d < 70)
        .slice(0, 2);
      near.forEach(([j]) => i < j && links.push([i, j]));
    });
    return { pts, links };
  }, []);

  useEffect(() => {
    if (reduce) return;
    const path = trail.current!;
    const L = path.getTotalLength();
    const seg = L / (STAGES.length - 1);
    const PER = 1800; // ms per stage: slow enough to read each one
    let raf = 0;
    const t0 = performance.now() + 900;
    const tick = (now: number) => {
      const t = Math.max(0, now - t0);
      const cycle = PER * STAGES.length + 2600;
      const local = t % cycle;
      const stage = Math.min(STAGES.length - 1, Math.floor(local / PER));
      const within = Math.min(1, (local % PER) / (PER * 0.55));
      const ease = 1 - Math.pow(1 - within, 3);
      const dist = stage === 0 ? 0 : (stage - 1) * seg + ease * seg;
      const p = path.getPointAtLength(Math.min(L, local > PER * STAGES.length ? L : dist));
      spark.current?.setAttribute("cx", String(p.x));
      spark.current?.setAttribute("cy", String(p.y));
      path.style.strokeDashoffset = String(L - Math.min(L, local > PER * STAGES.length ? L : dist));
      setActive(local > PER * STAGES.length ? STAGES.length - 1 : stage);
      raf = requestAnimationFrame(tick);
    };
    path.style.strokeDasharray = String(L);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce, routeD]);

  const lit = (i: number) => (hover !== null ? i === hover : reduce || i <= active);

  return (
    <section className="relative min-h-[100svh] overflow-hidden pb-16 pt-32" aria-label="GAME">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <motion.p
            className="t-eyebrow mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            Global Academy of Management and Entrepreneurship
          </motion.p>
          <motion.h1
            className="t-display"
            initial={{ opacity: 0, filter: "blur(10px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
          >
            Every business
            <br />
            starts as a <span className="serif">spark.</span>
          </motion.h1>
          <motion.p
            className="t-lead mt-7 max-w-[44ch]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.7 }}
          >
            GAME helps students find their strength and turn one idea into a real venture — through six stages,
            learned by doing, with mentors and an AI coach beside them.
          </motion.p>
          <motion.div
            className="mt-10 flex flex-wrap items-center gap-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
          >
            <button onClick={openFilm} className="btn btn-primary h-12 px-7 tracking-[0.18em]">
              ENTER
            </button>
            <Link href="/programmes" className="btn btn-glass glass h-12">
              Programmes
            </Link>
          </motion.div>
        </div>

        <div className="relative">
          <svg viewBox="150 50 560 500" className="h-auto w-full" role="img" aria-label="A spark moving through six stages of the AN-IDEA model, drawn as regions of a brain">
            <defs>
              <radialGradient id="glow">
                <stop offset="0" stopColor="#FFD58A" stopOpacity="1" />
                <stop offset="1" stopColor="#FFD58A" stopOpacity="0" />
              </radialGradient>
              <clipPath id="brain-clip">
                <path d={OUTLINE} />
                <path d={CEREBELLUM} />
              </clipPath>
            </defs>

            {/* regions: marker fills that light as the spark arrives */}
            <g clipPath="url(#brain-clip)">
              {STAGES.map((s, i) => (
                <motion.circle
                  key={s.key}
                  cx={s.c[0]}
                  cy={s.c[1]}
                  r={s.r}
                  fill={s.hue}
                  style={{ mixBlendMode: "multiply" }}
                  animate={{ opacity: lit(i) ? 0.34 : 0, scale: lit(i) ? 1 : 0.6 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
              ))}
              {/* neurons */}
              <g stroke="#1B2A5E" strokeOpacity="0.16" strokeWidth="1.2">
                {neurons.links.map(([a, b], k) => (
                  <line key={k} x1={neurons.pts[a][0]} y1={neurons.pts[a][1]} x2={neurons.pts[b][0]} y2={neurons.pts[b][1]} />
                ))}
              </g>
              <g fill="#1B2A5E" fillOpacity="0.35">
                {neurons.pts.map(([x, y], k) => (
                  <circle key={k} cx={x} cy={y} r={2.2} />
                ))}
              </g>
            </g>

            {/* the pen drawing */}
            <g fill="none" stroke="#1B2A5E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              {[OUTLINE, CEREBELLUM, STEM].map((d, i) => (
                <motion.path
                  key={d}
                  d={d}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2.2 - i * 0.5, ease: [0.65, 0, 0.35, 1], delay: i * 0.4 }}
                />
              ))}
              {GYRI.map((d, i) => (
                <motion.path
                  key={i}
                  d={d}
                  strokeWidth="2"
                  strokeOpacity="0.55"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1], delay: 0.8 + i * 0.08 }}
                />
              ))}
            </g>

            {/* the spark and its trail */}
            <path ref={trail} d={routeD} fill="none" stroke="#E3A42B" strokeWidth="2.5" strokeLinecap="round" />
            <circle ref={spark} cx={route[0][0]} cy={route[0][1]} r="22" fill="url(#glow)" />

            {/* letters on each region */}
            {STAGES.map((s, i) => (
              <g key={s.key} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} style={{ cursor: "default" }}>
                <motion.circle
                  cx={s.c[0]}
                  cy={s.c[1]}
                  r="17"
                  animate={{ fill: lit(i) ? s.hue : "#FFFDF8" }}
                  stroke={s.hue}
                  strokeWidth="2"
                  transition={{ duration: 0.5 }}
                />
                <motion.text
                  x={s.c[0]}
                  y={s.c[1] + 6}
                  textAnchor="middle"
                  fontSize="17"
                  fontWeight="600"
                  fontFamily="var(--font-bodoni), serif"
                  animate={{ fill: lit(i) ? "#FFFFFF" : s.hue }}
                  transition={{ duration: 0.5 }}
                >
                  {s.letter}
                </motion.text>
              </g>
            ))}
          </svg>

          {/* the legend explains each region as it lights */}
          <ol className="mt-2 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            {STAGES.map((s, i) => (
              <li
                key={s.key}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                className="transition-opacity duration-500"
                style={{ opacity: lit(i) ? 1 : 0.38 }}
              >
                <p className="flex items-center gap-2 text-[0.95rem] font-medium text-ink">
                  <span className="h-2 w-2 rounded-full" style={{ background: s.hue }} />
                  {s.name}
                  <span className="text-mute">· {s.verb}</span>
                </p>
                <p className="mt-0.5 pl-4 text-[0.85rem] leading-snug text-ink-2">{s.line}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
      {/* ENTER plays the 48-second GAME film, then hands over to the site */}
      <AnimatePresence>
        {film && (
          <motion.div
            className="fixed inset-0 z-[300] grid place-items-center bg-[var(--paper)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <video
              ref={filmRef}
              src="/intro/game-intro.mp4"
              autoPlay
              playsInline
              disablePictureInPicture
              controlsList="nodownload"
              onContextMenu={(e) => e.preventDefault()}
              onEnded={closeFilm}
              className="h-full w-full object-contain"
            />
            <button
              onClick={closeFilm}
              className="absolute bottom-8 right-8 rounded-full border border-[var(--line)] bg-[var(--paper)]/80 px-5 py-2.5 text-[0.9rem] text-ink-2 backdrop-blur hover:text-ink"
            >
              Skip intro →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
