import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROGRAMMES, STAGES, getProgramme } from "@/content/programmes";
import { Reveal } from "@/components/Reveal";

export function generateStaticParams() {
  return PROGRAMMES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProgramme(slug);
  return { title: p?.name ?? "Programme", description: p?.promise };
}

export default async function ProgrammePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProgramme(slug);
  if (!p) notFound();
  const idx = PROGRAMMES.findIndex((x) => x.slug === p.slug);
  const next = PROGRAMMES[(idx + 1) % PROGRAMMES.length];

  return (
    <article className="wrap pb-10 pt-40">
      <Reveal>
        <Link href="/programmes" className="text-[0.9rem] text-mute hover:text-ink">
          ← All programmes
        </Link>
        <p className="t-eyebrow mt-10 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.hue }} /> {p.family} · {p.short}
        </p>
        <h1 className="t-display mt-5 max-w-[16ch]">{p.name}</h1>
        <p className="mt-6 max-w-[40ch] text-[clamp(1.25rem,1.8vw,1.5rem)] font-medium leading-snug text-ink-2">{p.promise}</p>
      </Reveal>

      <div className="mt-16 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <Reveal className="glass h-fit rounded-[20px] p-8 lg:sticky lg:top-28">
          <p className="t-eyebrow">Who it&rsquo;s for</p>
          <p className="mt-3 text-lg leading-relaxed text-ink">{p.audience}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {p.stages.map((s) => (
              <span key={s} className="rounded-full bg-white/70 px-3 py-1 text-[0.8rem] text-ink-2">
                {STAGES[s].label}
              </span>
            ))}
          </div>
          <div className="hairline my-7" />
          <p className="t-eyebrow">Format</p>
          <ul className="mt-3 space-y-2">
            {p.format.map((f) => (
              <li key={f} className="flex gap-2.5 text-ink-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: p.hue }} />
                {f}
              </li>
            ))}
          </ul>
          {p.outcome && (
            <>
              <div className="hairline my-7" />
              <p className="t-eyebrow">Outcome</p>
              <p className="mt-3 text-ink-2">{p.outcome}</p>
            </>
          )}
          <Link href="/login" className="btn btn-gold mt-8 w-full justify-center">
            Start learning <span className="arrow">→</span>
          </Link>
        </Reveal>

        <div>
          <Reveal>
            <h2 className="t-h3">Curriculum</h2>
          </Reveal>
          <ol className="mt-6 space-y-3">
            {p.modules.map((m, i) => (
              <Reveal as="li" key={m.title} delay={Math.min(i, 8) * 0.04}>
                <div className="glass flex gap-6 rounded-[16px] p-6">
                  <span className="tnum pt-0.5 text-sm text-mute">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="text-[1.08rem] font-medium text-ink">{m.title}</p>
                    {m.detail && <p className="mt-1.5 leading-relaxed text-ink-2">{m.detail}</p>}
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
          {p.note && (
            <Reveal className="mt-6 rounded-[16px] border border-[var(--line)] p-6">
              <p className="text-lg font-medium leading-snug text-ink">{p.note}</p>
            </Reveal>
          )}
        </div>
      </div>

      <Reveal className="mt-24">
        <Link href={`/programmes/${next.slug}`} className="glass group flex items-center justify-between rounded-[20px] p-8 md:p-8">
          <span>
            <span className="t-eyebrow">Next programme</span>
            <span className="t-h3 mt-2 block">{next.name}</span>
          </span>
          <span className="text-2xl text-mute transition-transform duration-500 group-hover:translate-x-2 group-hover:text-ink">→</span>
        </Link>
      </Reveal>
    </article>
  );
}
