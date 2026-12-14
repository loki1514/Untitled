import type { Metadata } from "next";
import { Pathways } from "@/components/sections/Journey";
import { PROGRAMMES } from "@/content/programmes";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Programmes" };

const FAMILIES = ["Entrepreneurship", "Management", "Industry ready", "Future skills"] as const;

export default function ProgrammesPage() {
  return (
    <>
      <div className="wrap pt-40">
        <Reveal>
          <p className="t-eyebrow">Programmes</p>
          <h1 className="t-display mt-5 max-w-[14ch]">
            Fourteen ways to <span className="serif">level up.</span>
          </h1>
          <p className="t-lead mt-6 max-w-[56ch]">
            From a four-hour master class for Class XII to a hundred days of 1-on-1 startup mentoring — every GAME
            programme is practical, project-based and built to move you one stage further.
          </p>
        </Reveal>
      </div>
      <Pathways />
      <section className="wrap pb-10">
        {FAMILIES.map((f) => (
          <div key={f} className="border-t border-[var(--line)] py-12">
            <Reveal>
              <h2 className="t-h3">{f}</h2>
            </Reveal>
            <ul className="mt-6 grid gap-x-10 gap-y-2 md:grid-cols-2">
              {PROGRAMMES.filter((p) => p.family === f).map((p, i) => (
                <Reveal as="li" key={p.slug} delay={i * 0.04}>
                  <Link
                    href={`/programmes/${p.slug}`}
                    className="group flex items-baseline justify-between gap-6 rounded-2xl py-3 transition-colors"
                  >
                    <span>
                      <span className="text-lg text-ink transition-colors group-hover:text-navy">{p.name}</span>
                      <span className="block text-[0.9rem] text-mute">{p.short}</span>
                    </span>
                    <span className="text-mute transition-transform duration-500 group-hover:translate-x-1 group-hover:text-ink">→</span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
