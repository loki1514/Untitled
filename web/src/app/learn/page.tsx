import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { getCourseTree } from "@/lib/courses";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "My learning" };

const fmt = (s: number | null) => (s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "");

export default async function LearnHome() {
  const user = await requireUser();
  const tree = await getCourseTree("an-idea", user.id);
  if (!tree) return <p className="t-lead">No courses yet.</p>;
  const pct = Math.round((tree.completed / tree.total) * 100);
  const next = tree.next;
  const xp = tree.completed * 120;

  return (
    <div>
      <Reveal>
        <p className="t-eyebrow">Hello, {user.name}</p>
        <h1 className="t-title mt-4 max-w-[20ch]">
          {tree.completed === 0 ? (
            <>
              Your first move is <span className="serif">waiting.</span>
            </>
          ) : (
            <>
              Keep the streak going.
            </>
          )}
        </h1>
      </Reveal>

      <div className="mt-10 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        {next && (
          <Reveal>
            <Link
              href={`/learn/${tree.course.slug}/${next.slug}`}
              className="glass-strong group relative block overflow-hidden rounded-[24px] p-3"
            >
              <div className="relative aspect-[16/8] overflow-hidden rounded-[16px] bg-[#0f1838]">
                {next.posterUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={next.posterUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-[1200ms] [transition-timing-function:var(--ease-out)] group-hover:scale-[1.015]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b1530]/85 via-[#0b1530]/20 to-transparent" />
                <div className="absolute left-6 top-6 rounded-full bg-white/15 px-3 py-1 text-[0.7rem] font-medium tracking-[0.14em] text-white backdrop-blur-md">
                  {next.positionSec > 0 && !next.done ? "CONTINUE" : "UP NEXT"} · {next.module.title.toUpperCase()}
                </div>
                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-6">
                  <div>
                    <p className="text-[clamp(1.4rem,2.6vw,2.2rem)] font-medium leading-tight tracking-[-0.03em] text-white">{next.title}</p>
                    <p className="mt-2 text-[0.9rem] text-white/70">Lesson {tree.modules.findIndex((m) => m.id === next.module.id) + 1}.{next.position + 1} · {fmt(next.durationSec)}</p>
                  </div>
                  <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white/90 text-ink shadow-xl transition-transform duration-500 group-hover:scale-110">
                    <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor" aria-hidden>
                      <path d="M7 4.5v15l13-7.5z" />
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        )}

        <Reveal delay={0.08} className="glass flex flex-col justify-between rounded-[24px] p-8">
          <div>
            <p className="t-eyebrow">{tree.course.title} · {tree.course.subtitle}</p>
            <div className="mt-6 flex items-center gap-6">
              <Ring pct={pct} />
              <div>
                <p className="tnum text-4xl font-medium tracking-[-0.04em]">
                  {tree.completed}
                  <span className="text-mute">/{tree.total}</span>
                </p>
                <p className="text-[0.9rem] text-mute">lessons complete</p>
              </div>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/60 p-4">
              <p className="tnum text-2xl font-medium">
                <span className="text-gold">◆</span> {xp}
              </p>
              <p className="text-[0.8rem] text-mute">XP earned</p>
            </div>
            <Link href="/programmes" className="rounded-2xl bg-white/60 p-4 transition-colors hover:bg-white/90">
              <p className="text-2xl font-medium">↗</p>
              <p className="text-[0.8rem] text-mute">All programmes</p>
            </Link>
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-16">
        <h2 className="t-h3">The six stations</h2>
      </Reveal>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tree.modules.map((m, i) => {
          const done = m.lessons.filter((l) => l.done).length;
          return (
            <Reveal key={m.id} delay={i * 0.05} className="glass rounded-[20px] p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl font-display font-semibold text-xl font-semibold text-white" style={{ background: m.hue }}>
                  {m.letter}
                </span>
                <div>
                  <p className="t-eyebrow">Week {i + 1}</p>
                  <p className="text-lg font-medium">{m.title}</p>
                </div>
                <span className="tnum ml-auto text-[0.85rem] text-mute">
                  {done}/{m.lessons.length}
                </span>
              </div>
              <ul className="mt-5 space-y-1.5">
                {m.lessons.map((l, j) =>
                  l.available ? (
                    <li key={l.id}>
                      <Link
                        href={`/learn/${tree.course.slug}/${l.slug}`}
                        className="flex items-center gap-3 rounded-xl bg-white/60 px-3.5 py-2.5 text-[0.92rem] text-ink transition-colors hover:bg-white"
                      >
                        <Status done={l.done} hue={m.hue} />
                        {l.title}
                        <span className="tnum ml-auto text-[0.8rem] text-mute">{fmt(l.durationSec)}</span>
                      </Link>
                    </li>
                  ) : (
                    <li key={l.id} className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[0.92rem] text-mute">
                      <span className="tnum w-5 text-center text-[0.75rem]">
                        {i + 1}.{j + 1}
                      </span>
                      {l.title}
                      <span className="ml-auto text-[0.72rem] uppercase tracking-[0.12em]">Soon</span>
                    </li>
                  )
                )}
              </ul>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}

function Status({ done, hue }: { done: boolean; hue: string }) {
  return done ? (
    <span className="grid h-5 w-5 place-items-center rounded-full text-white" style={{ background: hue }}>
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
        <path d="M3.5 8.5l3 3 6-7" />
      </svg>
    </span>
  ) : (
    <span className="h-5 w-5 rounded-full border-2" style={{ borderColor: hue }} />
  );
}

function Ring({ pct }: { pct: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90" aria-label={`${pct}% complete`}>
      <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(11,21,48,.08)" strokeWidth="6" />
      <circle cx="40" cy="40" r={r} fill="none" stroke="var(--gold)" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} style={{ transition: "stroke-dashoffset 1.2s var(--ease-out)" }} />
    </svg>
  );
}
