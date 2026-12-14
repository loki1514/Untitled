import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourseTree } from "@/lib/courses";
import { requireUser } from "@/lib/session";
import Player from "./Player";

export const metadata: Metadata = { title: "Lesson" };

export default async function LessonPage({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const { course, lesson } = await params;
  const user = await requireUser();
  const tree = await getCourseTree(course, user.id);
  if (!tree) notFound();
  const idx = tree.flat.findIndex((l) => l.slug === lesson);
  const l = tree.flat[idx];
  if (!l || !l.available) notFound();
  const next = tree.flat.slice(idx + 1).find((x) => x.available) ?? null;
  const mIndex = tree.modules.findIndex((m) => m.id === l.module.id);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        <Link href="/learn" className="text-[0.9rem] text-mute hover:text-ink">
          ← My learning
        </Link>
        <p className="t-eyebrow mt-6 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: l.module.hue }} />
          Week {mIndex + 1} · {l.module.title} · Lesson {mIndex + 1}.{l.position + 1}
        </p>
        <h1 className="mt-3 text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.05] tracking-[-0.035em]">{l.title}</h1>

        <Player
          lessonId={l.id}
          src={l.videoUrl!}
          poster={l.posterUrl ?? undefined}
          startAt={l.done ? 0 : l.positionSec}
          done={l.done}
          nextHref={next ? `/learn/${course}/${next.slug}` : "/learn"}
          nextTitle={next?.title ?? null}
          hue={l.module.hue}
        />

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {l.keyIdeas && l.keyIdeas.length > 0 && (
            <section className="glass rounded-[16px] p-7">
              <p className="t-eyebrow">Key ideas</p>
              <ol className="mt-4 space-y-3">
                {l.keyIdeas.map((k, i) => (
                  <li key={i} className="flex gap-3 leading-relaxed text-ink-2">
                    <span className="tnum text-mute">{i + 1}</span>
                    {k}
                  </li>
                ))}
              </ol>
            </section>
          )}
          {l.module.quest && (
            <section className="glass rounded-[16px] p-7">
              <p className="t-eyebrow" style={{ color: l.module.hue }}>
                This week&rsquo;s quest
              </p>
              <p className="mt-3 text-lg font-medium leading-snug text-ink">{l.module.quest}</p>
              <p className="mt-4 text-[0.85rem] text-mute">+120 XP when you finish the lesson</p>
            </section>
          )}
        </div>
      </div>

      <aside className="glass h-fit rounded-[20px] p-4 lg:sticky lg:top-24">
        <p className="t-eyebrow px-3 pt-2">{tree.course.title}</p>
        <div className="mt-3 max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          {tree.modules.map((m, mi) => (
            <div key={m.id}>
              <p className="flex items-center gap-2 px-3 text-[0.8rem] font-medium text-ink">
                <span className="grid h-5 w-5 place-items-center rounded-md font-display font-semibold text-[0.7rem] text-white" style={{ background: m.hue }}>
                  {m.letter}
                </span>
                {m.title}
              </p>
              <ul className="mt-1.5 space-y-0.5">
                {m.lessons.map((x, j) => {
                  const on = x.id === l.id;
                  const inner = (
                    <>
                      <span className="tnum w-7 text-[0.75rem] text-mute">
                        {mi + 1}.{j + 1}
                      </span>
                      <span className="flex-1">{x.title}</span>
                      {x.done && <span style={{ color: m.hue }}>✓</span>}
                    </>
                  );
                  return (
                    <li key={x.id}>
                      {x.available ? (
                        <Link
                          href={`/learn/${course}/${x.slug}`}
                          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-[0.88rem] transition-colors ${on ? "bg-white text-ink shadow-sm" : "text-ink-2 hover:bg-white/60"}`}
                          aria-current={on ? "page" : undefined}
                        >
                          {inner}
                        </Link>
                      ) : (
                        <span className="flex items-center gap-2 px-3 py-2 text-[0.88rem] text-mute/70">{inner}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
