import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";

export async function getCourseTree(slug: string, userId: string) {
  const course = await db.query.courses.findFirst({ where: eq(schema.courses.slug, slug) });
  if (!course) return null;
  const mods = await db.select().from(schema.modules).where(eq(schema.modules.courseId, course.id)).orderBy(asc(schema.modules.position));
  const lessons = mods.length
    ? await db.select().from(schema.lessons).where(inArray(schema.lessons.moduleId, mods.map((m) => m.id))).orderBy(asc(schema.lessons.position))
    : [];
  const prog = lessons.length
    ? await db.select().from(schema.progress).where(eq(schema.progress.userId, userId))
    : [];
  const done = new Set(prog.filter((p) => p.completedAt).map((p) => p.lessonId));
  const pos = new Map(prog.map((p) => [p.lessonId, p.positionSec]));
  const modules = mods.map((m) => ({
    ...m,
    lessons: lessons
      .filter((l) => l.moduleId === m.id)
      .map((l) => ({ ...l, done: done.has(l.id), positionSec: pos.get(l.id) ?? 0, available: !!l.videoUrl })),
  }));
  const flat = modules.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m })));
  const available = flat.filter((l) => l.available);
  const completed = flat.filter((l) => l.done).length;
  const next = available.find((l) => !l.done) ?? available[0] ?? null;
  return { course, modules, flat, completed, total: flat.length, next };
}

export async function getCourses() {
  return db.select().from(schema.courses).orderBy(asc(schema.courses.position));
}
