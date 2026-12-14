"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;
type Msg = { role: "user" | "assistant"; content: string };
type Mode = "explain" | "support";

const CHIPS: Record<Mode, string[]> = {
  explain: ["What is GAME?", "Explain AN-IDEA", "Which programme fits me?", "Who is the founder?"],
  support: ["I can't log in", "How do lessons work?", "Can I download videos?", "Talk to a person"],
};

/** Pearl orb with a face — Spark's body. Eyes follow the pointer and blink. */
export function Orb({ size = 56, look = { x: 0, y: 0 }, talking = false }: { size?: number; look?: { x: number; y: number }; talking?: boolean }) {
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(() => {
        setBlink(true);
        setTimeout(() => setBlink(false), 130);
        loop();
      }, 2800 + Math.random() * 2600);
    };
    loop();
    return () => clearTimeout(t);
  }, []);
  const ex = look.x * size * 0.05;
  const ey = look.y * size * 0.05;
  return (
    <span
      className="relative grid shrink-0 place-items-center rounded-full"
      style={{
        width: size,
        height: size,
        background: "radial-gradient(circle at 34% 28%, #ffffff 0%, #f6f4fb 32%, #dcd6ee 72%, #c3bbde 100%)",
        boxShadow: `0 0 ${size * 0.55}px ${size * 0.12}px rgba(255, 205, 120, ${talking ? 0.55 : 0.32}), inset -${size * 0.08}px -${size * 0.1}px ${size * 0.22}px rgba(91, 76, 160, .25), 0 ${size * 0.12}px ${size * 0.3}px -${size * 0.1}px rgba(11, 21, 48, .35)`,
        transition: "box-shadow 600ms cubic-bezier(.22,1,.36,1)",
      }}
    >
      <svg viewBox="0 0 40 40" width={size * 0.56} height={size * 0.56} style={{ transform: `translate(${ex}px, ${ey}px)`, transition: "transform 250ms ease-out" }} aria-hidden>
        <rect x="11" y={blink ? 16 : 12} width="4.2" height={blink ? 1.4 : 8} rx="2.1" fill="#1d2546" style={{ transition: "all 90ms" }} />
        <rect x="24.8" y={blink ? 16 : 12} width="4.2" height={blink ? 1.4 : 8} rx="2.1" fill="#1d2546" style={{ transition: "all 90ms" }} />
        <path d={talking ? "M14 26 Q20 32 26 26" : "M14.5 25.5 Q20 30 25.5 25.5"} stroke="#1d2546" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/** The Ira-style entrance: a field of dots gathers into a sphere, then the orb resolves. */
function Gathering({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const W = (c.width = c.clientWidth * 2);
    const H = (c.height = c.clientHeight * 2);
    const N = 520;
    const cx = W / 2, cy = H * 0.42, R = Math.min(W, H) * 0.12;
    const pts = Array.from({ length: N }, (_, i) => {
      const gx = ((i % 26) + 0.5) * (W / 26);
      const gy = (Math.floor(i / 26) + 0.5) * (H / 20);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / N);
      const th = Math.PI * (1 + Math.sqrt(5)) * i;
      return { gx, gy, sx: Math.sin(phi) * Math.cos(th), sy: Math.cos(phi), sz: Math.sin(phi) * Math.sin(th), gold: i % 9 === 0 };
    });
    const t0 = performance.now();
    let raf = 0;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const draw = (now: number) => {
      const t = (now - t0) / 1000;
      const k = ease(Math.min(1, Math.max(0, (t - 0.3) / 1.3)));
      const rot = t * 1.4;
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        const x3 = p.sx * Math.cos(rot) - p.sz * Math.sin(rot);
        const z3 = p.sx * Math.sin(rot) + p.sz * Math.cos(rot);
        const wave = Math.sin(p.gx * 0.01 + t * 2) * 6 * (1 - k);
        const x = p.gx + (cx + x3 * R - p.gx) * k;
        const y = p.gy + wave + (cy + p.sy * R - p.gy) * k;
        const a = 0.35 + 0.5 * k * (0.5 + z3 * 0.5);
        ctx.fillStyle = p.gold ? `rgba(227,164,43,${a})` : `rgba(27,42,94,${a * 0.8})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.4 * (1 - 0.3 * k), 0, Math.PI * 2);
        ctx.fill();
      }
      if (t < 1.9) raf = requestAnimationFrame(draw);
      else onDone();
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />;
}

/** Strip [[tags]] from text; return clean text + actions. */
function parse(text: string) {
  const go = /\[\[go:([a-z]+)\]\]/.exec(text)?.[1];
  const open = /\[\[open:([^\]]+)\]\]/.exec(text)?.[1];
  const handoff = /\[\[handoff\]\]/.test(text);
  const clean = text.replace(/\[\[[^\]]*\]\]?/g, "").replace(/\[\[[^\]]*$/, "").trim();
  return { clean, go, open, handoff };
}

export default function Spark({ defaultMode = "explain" }: { defaultMode?: Mode }) {
  const [open, setOpen] = useState(false);
  const [intro, setIntro] = useState<"gather" | "hello" | "done">("gather");
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [handoff, setHandoff] = useState(false);
  const [sent, setSent] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const on = (e: PointerEvent) => setLook({ x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 });
    addEventListener("pointermove", on, { passive: true });
    return () => removeEventListener("pointermove", on);
  }, []);
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, []);

  const ask = async (q: string) => {
    if (!q.trim() || busy) return;
    if (/talk to a person|human|agent/i.test(q)) {
      setMsgs((m) => [...m, { role: "user", content: q }, { role: "assistant", content: "Sure — leave your details and the GAME team will get back to you. [[handoff]]" }]);
      setHandoff(true);
      return;
    }
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/spark", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next, mode }) });
      const reader = res.body!.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs([...next, { role: "assistant", content: acc }]);
      }
      const { go, handoff: h } = parse(acc);
      if (go) {
        const ev = new CustomEvent("game:goto", { detail: go, cancelable: true });
        window.dispatchEvent(ev);
        // pages without the smooth scroller still move
        setTimeout(() => {
          const el = document.getElementById(go);
          if (el && Math.abs(el.getBoundingClientRect().top) > 200) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 1800);
      }
      if (h) setHandoff(true);
    } catch {
      setMsgs([...next, { role: "assistant", content: "I lost the connection for a moment — please ask again." }]);
    } finally {
      setBusy(false);
    }
  };

  const submitHandoff = async (form: FormData) => {
    const res = await fetch("/api/spark/handoff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        question: form.get("question"),
        transcript: msgs.map((m) => `${m.role}: ${parse(m.content).clean}`).join("\n"),
        page: location.pathname,
      }),
    });
    if (res.ok) setSent(true);
  };

  const lastUser = [...msgs].reverse().find((m) => m.role === "user")?.content ?? "";

  return (
    <>
      {/* launcher */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.4 }}
            onClick={() => setOpen(true)}
            className="group fixed bottom-6 right-6 z-[90] flex items-center gap-3"
            aria-label="Ask Spark, the GAME guide"
          >
            <span className="glass pointer-events-none translate-x-2 rounded-full px-4 py-2 text-[0.85rem] text-ink opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100">
              Ask Spark
            </span>
            <Orb size={58} look={look} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Spark, the GAME guide"
            initial={{ opacity: 0, y: 24, scale: 0.96, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 16, scale: 0.97, filter: "blur(6px)" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="glass-strong fixed bottom-6 right-6 z-[95] flex h-[min(640px,calc(100dvh-3rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[20px]"
          >
            {/* header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
              <div className="flex items-center gap-3">
                {intro === "done" && <Orb size={34} look={look} talking={busy} />}
                <div>
                  <p className="text-[0.95rem] font-medium text-ink">Spark</p>
                  <p className="text-[0.75rem] text-mute">GAME guide · {mode === "explain" ? "Explaining GAME" : "Support"}</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-full text-mute hover:bg-white/70 hover:text-ink" aria-label="Close">
                ✕
              </button>
            </div>

            {/* tabs */}
            <div className="flex gap-1 px-4 pt-3">
              {(["explain", "support"] as Mode[]).map((m) => (
                <button key={m} onClick={() => setMode(m)} className="relative rounded-full px-3.5 py-1.5 text-[0.82rem]">
                  {mode === m && <motion.span layoutId="spark-tab" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 320, damping: 30 }} />}
                  <span className={`relative ${mode === m ? "text-white" : "text-ink-2"}`}>{m === "explain" ? "Explain GAME" : "Support"}</span>
                </button>
              ))}
            </div>

            {/* body */}
            <div ref={list} className="relative flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {intro !== "done" && msgs.length === 0 && (
                <div className="relative h-full min-h-[300px]">
                  {intro === "gather" && <Gathering onDone={() => setIntro("hello")} />}
                  {intro === "hello" && (
                    <motion.div
                      className="absolute inset-0 flex flex-col items-center justify-center text-center"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.4 }}
                      onAnimationComplete={() => setTimeout(() => setIntro("done"), 1300)}
                    >
                      <motion.div initial={{ scale: 0.6, filter: "blur(10px)" }} animate={{ scale: 1, filter: "blur(0px)" }} transition={{ duration: 0.7, ease: EASE }}>
                        <Orb size={84} look={look} />
                      </motion.div>
                      <motion.p className="mt-6 text-2xl font-medium tracking-[-0.02em] text-ink" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.6, ease: EASE }}>
                        Hi. I&rsquo;m Spark.
                      </motion.p>
                      <motion.p className="mt-1 text-[0.9rem] text-mute" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.6 }}>
                        Your GAME guide.
                      </motion.p>
                    </motion.div>
                  )}
                </div>
              )}

              {intro === "done" && msgs.length === 0 && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                  <p className="text-[0.95rem] leading-relaxed text-ink">
                    {mode === "explain"
                      ? "Hi, I'm Spark. Ask me anything about GAME — I can also walk you through the page."
                      : "Hi, I'm Spark. Stuck with a login or a lesson? Tell me what's happening."}
                  </p>
                </motion.div>
              )}

              {msgs.map((m, i) => {
                const p = parse(m.content);
                return (
                  <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                    <div className={m.role === "user" ? "max-w-[85%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2.5 text-[0.92rem] text-white" : "max-w-[90%] text-[0.92rem] leading-relaxed text-ink"}>
                      {p.clean || (busy && i === msgs.length - 1 ? <span className="inline-flex gap-1"><Dot /><Dot d={0.15} /><Dot d={0.3} /></span> : null)}
                      {m.role === "assistant" && p.open && (
                        <Link href={p.open} onClick={() => router.prefetch(p.open!)} className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 text-[0.82rem] text-ink hover:bg-white">
                          Open {p.open} →
                        </Link>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {handoff && !sent && (
                <motion.form
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  action={submitHandoff}
                  className="space-y-2 rounded-2xl bg-white/70 p-3"
                >
                  <p className="text-[0.8rem] font-medium text-ink">Leave it with the GAME team</p>
                  <input name="name" required placeholder="Your name" className="h-10 w-full rounded-xl border border-[var(--line)] bg-white px-3 text-[0.9rem] outline-none focus:border-[var(--gold)]" />
                  <input name="email" type="email" required placeholder="Email" className="h-10 w-full rounded-xl border border-[var(--line)] bg-white px-3 text-[0.9rem] outline-none focus:border-[var(--gold)]" />
                  <textarea name="question" required defaultValue={lastUser} rows={2} className="w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-[0.9rem] outline-none focus:border-[var(--gold)]" />
                  <button className="btn btn-primary h-9 w-full justify-center text-[0.85rem]">Send to the team</button>
                </motion.form>
              )}
              {sent && <p className="text-[0.85rem] text-ink-2">Thanks — the GAME team has your question and will reply by email.</p>}
            </div>

            {/* chips + input */}
            <div className="border-t border-[var(--line)] p-3">
              {msgs.length === 0 && intro === "done" && (
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {CHIPS[mode].map((c) => (
                    <button key={c} onClick={() => ask(c)} className="rounded-full border border-[var(--line)] bg-white/70 px-3 py-1.5 text-[0.8rem] text-ink-2 transition-colors hover:bg-white hover:text-ink">
                      {c}
                    </button>
                  ))}
                </div>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  ask(input);
                }}
                className="flex items-center gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={mode === "explain" ? "Ask about GAME…" : "Describe the problem…"}
                  className="h-11 flex-1 rounded-full border border-[var(--line)] bg-white/80 px-4 text-[0.92rem] text-ink outline-none transition-all focus:border-[var(--gold)] focus:bg-white"
                  aria-label="Message Spark"
                />
                <button disabled={busy || !input.trim()} className="grid h-11 w-11 place-items-center rounded-full bg-ink text-white transition-opacity disabled:opacity-40" aria-label="Send">
                  ↑
                </button>
              </form>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}

function Dot({ d = 0 }: { d?: number }) {
  return <motion.span className="h-1.5 w-1.5 rounded-full bg-mute" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: d }} />;
}
