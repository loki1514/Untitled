"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { IslandPoints } from "./IslandPoints";
import { STATIONS, stationPosition, stationTop, terrainHeight } from "./island";

const EASE = [0.22, 1, 0.36, 1] as const;

const QUESTS: Record<string, { objective: string; quest: string; lessons: string[] }> = {
  awareness: {
    objective: "Shift your mindset from job-seeker to job-creator.",
    quest: "Spot three businesses on your street. Who started them — and what problem do they solve?",
    lessons: ["From job-seeker to job-creator", "What an entrepreneur really does", "Entrepreneurs around you"],
  },
  nurture: {
    objective: "Grow creativity, curiosity and structured problem-finding.",
    quest: "Collect ten everyday frustrations. Rank them by how often they happen.",
    lessons: ["Curiosity is a skill", "Finding problems worth solving", "Thinking like a designer"],
  },
  interest: {
    objective: "Turn curiosity into market research and customer discovery.",
    quest: "Interview five real people about your top problem.",
    lessons: ["Who is your customer?", "Asking questions that reveal truth", "Sizing a market on a napkin"],
  },
  desire: {
    objective: "Prove your idea is wanted — and viable.",
    quest: "Get ten people to pre-commit. Proof beats opinion.",
    lessons: ["Desirability vs. viability", "Your first experiment", "Reading the evidence"],
  },
  expertise: {
    objective: "Learn the money, operations and craft of building.",
    quest: "Build a one-page money model: cost, price, break-even.",
    lessons: ["The real maths of a chai tapri", "Sushma's first six months", "Operations that scale"],
  },
  action: {
    objective: "Move from plan to execution — and pitch it.",
    quest: "Launch something small and real. Then pitch it in three minutes.",
    lessons: ["Launch week", "The three-minute pitch", "What comes next: 100 days"],
  },
};

const anchor = (i: number) => {
  const [x, , z] = stationPosition(i);
  return new THREE.Vector3(x, terrainHeight(x, z), z);
};

/* the player: a warm orb that glides along the path between stations */
function Player({ target }: { target: number }) {
  const ref = useRef<THREE.Group>(null);
  const pos = useRef(anchor(0).add(new THREE.Vector3(0, 0.25, 0)));
  useFrame((state, dt) => {
    const goal = anchor(target).add(new THREE.Vector3(0, 0.25, 0));
    pos.current.lerp(goal, 1 - Math.pow(0.02, dt));
    if (ref.current) {
      ref.current.position.copy(pos.current);
      ref.current.position.y += Math.sin(state.clock.elapsedTime * 2.2) * 0.04;
    }
  });
  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.09, 32, 32]} />
        <meshBasicMaterial color="#E3A42B" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.2, 32, 32]} />
        <meshBasicMaterial color="#FFD58A" transparent opacity={0.25} depthWrite={false} />
      </mesh>
    </group>
  );
}

function StationHit({
  i,
  active,
  onPick,
}: {
  i: number;
  active: boolean;
  onPick: (i: number) => void;
}) {
  const s = STATIONS[i];
  const a = anchor(i);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);
  return (
    <group position={[a.x, a.y, a.z]}>
      <mesh
        position={[0, stationTop(i) / 2, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
        onClick={(e) => {
          e.stopPropagation();
          onPick(i);
        }}
      >
        <cylinderGeometry args={[0.55, 0.55, stationTop(i) + 0.4, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* projects each station's label anchor to screen space and moves the DOM chips there */
function LabelProjector({ els }: { els: React.RefObject<(HTMLButtonElement | null)[]> }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    STATIONS.forEach((_, i) => {
      const el = els.current?.[i];
      if (!el) return;
      const a = anchor(i);
      v.set(a.x, a.y + stationTop(i) + 0.38, a.z).project(camera);
      const behind = v.z > 1;
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      el.style.opacity = behind ? "0" : "";
    });
  });
  return null;
}

function CameraDirector({ focus, controls }: { focus: number | null; controls: React.RefObject<OrbitControlsImpl | null> }) {
  const { camera } = useThree();
  const goalPos = useRef(new THREE.Vector3(0, 5.5, 11));
  const goalTarget = useRef(new THREE.Vector3(0, 0.2, 0));
  const flying = useRef(true);
  useEffect(() => {
    if (focus === null) {
      goalPos.current.set(0, 5.5, 11);
      goalTarget.current.set(0, 0.2, 0);
    } else {
      const a = anchor(focus);
      const out = new THREE.Vector3(a.x, 0, a.z).normalize();
      goalTarget.current.set(a.x, a.y + 0.5, a.z);
      goalPos.current.set(a.x + out.x * 4.8 + out.z * 1.2, a.y + 2.6, a.z + out.z * 4.8 - out.x * 1.2);
    }
    flying.current = true;
  }, [focus]);
  useFrame((_, dt) => {
    const c = controls.current;
    if (!c || !flying.current) return;
    const k = 1 - Math.pow(0.03, dt);
    camera.position.lerp(goalPos.current, k);
    c.target.lerp(goalTarget.current, k);
    c.update();
    if (camera.position.distanceTo(goalPos.current) < 0.02) flying.current = false;
  });
  // the user grabbing the camera cancels the flight
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const stop = () => (flying.current = false);
    c.addEventListener("start", stop);
    return () => c.removeEventListener("start", stop);
  }, [controls]);
  return null;
}

export default function WorldExplorer() {
  const [focus, setFocus] = useState<number | null>(null);
  const [player, setPlayer] = useState(0);
  const controls = useRef<OrbitControlsImpl>(null);
  const progress = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      progress.current = 1;
      return;
    }
    let raf = 0;
    const t0 = performance.now() + 200;
    const tick = (now: number) => {
      progress.current = Math.min(1, Math.max(0, (now - t0) / 3800));
      if (progress.current < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pick = useCallback((i: number) => {
    setFocus(i);
    setPlayer(i);
  }, []);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") pick(Math.min(STATIONS.length - 1, (focus ?? -1) + 1));
      if (e.key === "ArrowLeft") pick(Math.max(0, (focus ?? 1) - 1));
      if (e.key === "Escape") setFocus(null);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [focus, pick]);

  const s = focus !== null ? STATIONS[focus] : null;
  const q = s ? QUESTS[s.key] : null;
  const hits = useMemo(() => STATIONS.map((_, i) => i), []);
  const labelEls = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <div className="relative h-dvh w-full overflow-hidden">
      <Canvas dpr={[1, 2]} camera={{ position: [0, 12, 22], fov: 40 }} gl={{ antialias: true, alpha: true }}>
        <IslandPoints progressRef={progress} count={26000} />
        {hits.map((i) => (
          <StationHit key={i} i={i} active={focus === i} onPick={pick} />
        ))}
        <Player target={player} />
        <OrbitControls
          ref={controls}
          enablePan={false}
          enableDamping
          dampingFactor={0.06}
          minDistance={3}
          maxDistance={16}
          maxPolarAngle={Math.PI * 0.47}
          autoRotate={focus === null}
          autoRotateSpeed={0.35}
        />
        <CameraDirector focus={focus} controls={controls} />
        <LabelProjector els={labelEls} />
      </Canvas>

      {/* station labels (DOM, positioned every frame) */}
      <div className="pointer-events-none absolute inset-0">
        {STATIONS.map((st, i) => (
          <button
            key={st.key}
            ref={(el) => {
              labelEls.current[i] = el;
            }}
            onClick={() => pick(i)}
            className={`glass-strong pointer-events-auto absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-1.5 pr-3.5 text-[13px] transition-[opacity,scale] duration-500 ${
              focus === i ? "scale-110" : "opacity-90 hover:scale-105"
            }`}
            style={{ transform: "translate3d(-999px,-999px,0)" }}
          >
            <span className="grid h-6 w-6 place-items-center rounded-full font-display font-semibold text-[13px] font-semibold text-white" style={{ background: st.hue }}>
              {st.letter}
            </span>
            <span className="font-medium text-ink">{st.name}</span>
          </button>
        ))}
      </div>

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-5 md:p-7">
        <Link href="/" className="glass-strong pointer-events-auto rounded-full px-4 py-2 text-[0.9rem] text-ink">
          ← GAME
        </Link>
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 1.5 }}
          className="glass-strong pointer-events-auto hidden rounded-full px-5 py-2 text-[0.85rem] text-ink-2 md:block"
        >
          <span className="font-medium text-ink">AN-IDEA World</span> · six stations · one idea, made real
        </motion.div>
        <Link href="/login" className="btn btn-primary pointer-events-auto h-10 px-4 text-[0.88rem]">
          Student login
        </Link>
      </div>

      {/* intro hint */}
      <AnimatePresence>
        {focus === null && (
          <motion.div
            initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 10, filter: "blur(6px)" }}
            transition={{ duration: 0.9, ease: EASE, delay: 2.2 }}
            className="pointer-events-none absolute inset-x-0 bottom-28 text-center"
          >
            <p className="t-title text-ink">
              Pick a station. <span className="serif">Begin the climb.</span>
            </p>
            <p className="mt-3 text-[0.95rem] text-mute">Drag to look around · scroll to zoom · ← → to travel</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* station dots */}
      <div className="absolute inset-x-0 bottom-6 flex justify-center">
        <div className="glass-strong flex items-center gap-1 rounded-full p-1.5">
          {STATIONS.map((st, i) => (
            <button
              key={st.key}
              onClick={() => pick(i)}
              aria-label={`Go to ${st.name}`}
              className="relative grid h-10 w-10 place-items-center rounded-full font-display font-semibold text-[15px] font-semibold transition-colors duration-500"
              style={{ color: focus === i ? "#fff" : st.hue }}
            >
              {focus === i && (
                <motion.span layoutId="dot" className="absolute inset-0 rounded-full" style={{ background: st.hue }} transition={{ type: "spring", stiffness: 300, damping: 30 }} />
              )}
              <span className="relative">{st.letter}</span>
            </button>
          ))}
          <button onClick={() => setFocus(null)} className="ml-1 rounded-full px-3 py-2 text-[0.8rem] text-mute hover:text-ink" aria-label="Overview">
            Overview
          </button>
        </div>
      </div>

      {/* station panel */}
      <AnimatePresence mode="wait">
        {s && q && (
          <motion.aside
            key={s.key}
            initial={{ opacity: 0, x: 40, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: 30, filter: "blur(10px)" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="glass-strong absolute bottom-24 right-4 top-24 flex w-[min(400px,calc(100%-2rem))] flex-col overflow-y-auto rounded-[30px] p-7 md:right-7"
            aria-label={`${s.name} station`}
          >
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl font-display font-semibold text-2xl font-semibold text-white" style={{ background: s.hue }}>
                {s.letter}
              </span>
              <div>
                <p className="t-eyebrow">Week {s.week} · Station {focus! + 1} of 6</p>
                <p className="text-2xl font-medium tracking-[-0.02em]">{s.name}</p>
              </div>
            </div>
            <p className="mt-6 leading-relaxed text-ink-2">{q.objective}</p>
            <div className="mt-6 rounded-[22px] bg-white/70 p-5">
              <p className="t-eyebrow" style={{ color: s.hue }}>
                Quest
              </p>
              <p className="mt-2 text-lg font-medium leading-snug text-ink">{q.quest}</p>
            </div>
            <p className="t-eyebrow mt-7">Lessons</p>
            <ol className="mt-3 space-y-2">
              {q.lessons.map((l, i) => (
                <li key={l} className="flex items-center gap-3 rounded-2xl bg-white/50 px-4 py-3 text-[0.95rem]">
                  <span className="tnum text-mute">{focus! + 1}.{i + 1}</span>
                  <span className="text-ink">{l}</span>
                  {((focus === 0 && i === 0) || (focus === 4 && i < 2)) && <span className="ml-auto rounded-full bg-gold/20 px-2 py-0.5 text-[0.7rem] text-[#8a5a00]">Ready</span>}
                </li>
              ))}
            </ol>
            <Link href="/learn" className="btn btn-gold mt-auto justify-center" style={{ marginTop: "1.75rem" }}>
              Start this station <span className="arrow">→</span>
            </Link>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
