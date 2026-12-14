"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { markComplete, saveProgress } from "@/lib/actions";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPEEDS = [0.85, 1, 1.15, 1.3];
const fmt = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

export default function Player({
  lessonId,
  src,
  poster,
  startAt,
  done,
  nextHref,
  nextTitle,
  hue,
}: {
  lessonId: string;
  src: string;
  poster?: string;
  startAt: number;
  done: boolean;
  nextHref: string;
  nextTitle: string | null;
  hue: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const v = useRef<HTMLVideoElement>(null);
  const lastSaved = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);
  const [full, setFull] = useState(false); // real fullscreen or theatre fallback
  const [chrome, setChrome] = useState(true);
  const [ended, setEnded] = useState(false);
  const [complete, setComplete] = useState(done);
  const [, start] = useTransition();
  const router = useRouter();

  useEffect(() => {
    const el = v.current;
    if (el && startAt > 5) el.currentTime = startAt;
  }, [startAt]);

  // controls fade away while watching, come back on movement
  const poke = useCallback(() => {
    setChrome(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (v.current && !v.current.paused) setChrome(false);
    }, 2200);
  }, []);

  const toggle = () => {
    const el = v.current!;
    if (el.paused) el.play();
    else el.pause();
    poke();
  };

  const enterFull = async () => {
    const el = box.current!;
    try {
      if (document.fullscreenEnabled && el.requestFullscreen) {
        await el.requestFullscreen();
        return;
      }
    } catch {
      /* embedded browsers can refuse — fall through to theatre mode */
    }
    setFull(true);
    document.documentElement.dataset.theatre = "1";
  };
  const exitFull = async () => {
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    setFull(false);
    delete document.documentElement.dataset.theatre;
  };
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement || document.documentElement.dataset.theatre === "1");
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      if (e.key === " " || e.key === "k") {
        e.preventDefault();
        toggle();
      } else if (e.key === "f") (full ? exitFull : enterFull)();
      else if (e.key === "Escape" && full) exitFull();
      else if (e.key === "ArrowRight" && v.current) v.current.currentTime += 5;
      else if (e.key === "ArrowLeft" && v.current) v.current.currentTime -= 5;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const onTime = () => {
    const el = v.current!;
    setT(el.currentTime);
    if (el.buffered.length) setBuffered(el.buffered.end(el.buffered.length - 1));
    if (Math.abs(el.currentTime - lastSaved.current) >= 10) {
      lastSaved.current = el.currentTime;
      const nearlyDone = el.duration > 0 && el.currentTime / el.duration > 0.92;
      start(() => saveProgress(lessonId, el.currentTime, nearlyDone));
      if (nearlyDone) setComplete(true);
    }
  };

  const onEnded = () => {
    setEnded(true);
    setComplete(true);
    setChrome(true);
    start(async () => {
      await saveProgress(lessonId, 0, true);
      router.refresh();
    });
  };

  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    if (v.current && dur) v.current.currentTime = p * dur;
  };

  return (
    <div className="mt-6">
      <div
        className={
          full
            ? "fixed inset-0 z-[200] flex items-center justify-center bg-black"
            : "glass-strong relative rounded-[20px] p-2.5"
        }
      >
        <div
          ref={box}
          onPointerMove={poke}
          onContextMenu={(e) => e.preventDefault()}
          className={`group relative overflow-hidden bg-black ${full ? "h-full w-full" : "rounded-[16px]"} ${chrome ? "" : "cursor-none"}`}
        >
          <video
            ref={v}
            src={src}
            poster={poster}
            playsInline
            preload="metadata"
            disablePictureInPicture
            controlsList="nodownload noplaybackrate noremoteplayback"
            className={full ? "h-full w-full object-contain" : "aspect-video w-full"}
            onClick={toggle}
            onTimeUpdate={onTime}
            onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
            onPlay={() => {
              setPlaying(true);
              setEnded(false);
              poke();
            }}
            onPause={() => {
              setPlaying(false);
              setChrome(true);
            }}
            onEnded={onEnded}
          />

          {/* big play affordance before the first frame */}
          <AnimatePresence>
            {!playing && !ended && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.35, ease: EASE }}
                onClick={toggle}
                aria-label="Play"
                className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-2xl"
              >
                <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden>
                  <path d="M7 4.5v15l13-7.5z" />
                </svg>
              </motion.button>
            )}
          </AnimatePresence>

          {/* controls */}
          <div
            className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-5 pb-4 pt-12 transition-opacity duration-500 ${chrome ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            <div className="group/bar relative h-5 cursor-pointer" onPointerDown={seek} onPointerMove={(e) => e.buttons === 1 && seek(e)}>
              <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/20 transition-all group-hover/bar:h-1.5">
                <div className="absolute inset-y-0 left-0 rounded-full bg-white/30" style={{ width: `${dur ? (buffered / dur) * 100 : 0}%` }} />
                <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${dur ? (t / dur) * 100 : 0}%`, background: hue }} />
              </div>
            </div>
            <div className="mt-1 flex items-center gap-4 text-[0.85rem] text-white">
              <button onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10">
                {playing ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden><path d="M7 4.5v15l13-7.5z" /></svg>
                )}
              </button>
              <span className="tnum text-white/85">
                {fmt(t)} / {fmt(dur)}
              </span>
              <span className="flex-1" />
              <button
                onClick={() => {
                  const i = (SPEEDS.indexOf(speed) + 1) % SPEEDS.length;
                  setSpeed(SPEEDS[i]);
                  if (v.current) v.current.playbackRate = SPEEDS[i];
                }}
                className="tnum rounded-full px-3 py-1.5 hover:bg-white/10"
                aria-label="Playback speed"
              >
                {speed}×
              </button>
              <button
                onClick={() => {
                  if (!v.current) return;
                  v.current.muted = !v.current.muted;
                  setMuted(v.current.muted);
                }}
                aria-label={muted ? "Unmute" : "Mute"}
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
                  {muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M17 8.5a5 5 0 010 7M19.5 6a8.5 8.5 0 010 12" />}
                </svg>
              </button>
              <button onClick={() => (full ? exitFull() : enterFull())} aria-label={full ? "Exit full screen" : "Full screen"} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  {full ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
                </svg>
              </button>
            </div>
          </div>

          <AnimatePresence>
            {ended && (
              <motion.div
                initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
                animate={{ opacity: 1, backdropFilter: "blur(18px)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: EASE }}
                className="absolute inset-0 grid place-items-center bg-[#0b1530]/55 text-center text-white"
              >
                <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}>
                  <p className="text-[0.75rem] uppercase tracking-[0.16em] text-white/70">Lesson complete</p>
                  <p className="mt-3 text-3xl font-medium tracking-[-0.03em]" style={{ color: "#FFD58A" }}>
                    ◆ +120 XP
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link href={nextHref} onClick={() => exitFull()} className="btn btn-gold">
                      {nextTitle ? `Next: ${nextTitle}` : "Back to my learning"} <span className="arrow">→</span>
                    </Link>
                    <button onClick={() => { setEnded(false); v.current?.play(); }} className="btn bg-white/15 text-white backdrop-blur-md">
                      Watch again
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[0.9rem] text-mute">
          <span className="h-2 w-2 rounded-full" style={{ background: complete ? hue : "rgba(11,21,48,.2)" }} />
          {complete ? "Completed — progress saved" : "Your place is saved as you watch · Space to play, F for full screen"}
        </p>
        {!complete && (
          <button
            onClick={() =>
              start(async () => {
                await markComplete(lessonId);
                setComplete(true);
                router.refresh();
              })
            }
            className="btn btn-glass glass h-10 text-[0.88rem]"
          >
            Mark as complete
          </button>
        )}
      </div>
    </div>
  );
}
