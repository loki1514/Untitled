"use server";

import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { createSession, destroySession, requireUser } from "./session";

const LoginInput = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export type LoginState = { error?: string } | undefined;

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const parsed = LoginInput.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Enter your email and password." };
  const user = await db.query.users.findFirst({ where: eq(schema.users.email, parsed.data.email) });
  const ok = user && (await bcrypt.compare(parsed.data.password, user.passwordHash));
  if (!ok) return { error: "That email and password don’t match. Try again." };
  await createSession(user.id);
  redirect("/learn");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

/** Saves watch position; marks complete at the end. Idempotent. */
export async function saveProgress(lessonId: string, positionSec: number, completed: boolean) {
  const user = await requireUser();
  const pos = Math.max(0, Math.floor(positionSec));
  await db
    .insert(schema.progress)
    .values({ userId: user.id, lessonId, positionSec: pos, completedAt: completed ? new Date() : null })
    .onConflictDoUpdate({
      target: [schema.progress.userId, schema.progress.lessonId],
      set: {
        positionSec: pos,
        updatedAt: new Date(),
        // never un-complete a lesson
        completedAt: completed ? sql`coalesce(${schema.progress.completedAt}, now())` : sql`${schema.progress.completedAt}`,
      },
    });
}

export async function markComplete(lessonId: string) {
  const user = await requireUser();
  await db
    .insert(schema.progress)
    .values({ userId: user.id, lessonId, completedAt: new Date() })
    .onConflictDoUpdate({
      target: [schema.progress.userId, schema.progress.lessonId],
      set: { completedAt: sql`coalesce(${schema.progress.completedAt}, now())`, updatedAt: new Date() },
    });
}
