/**
 * Seeds the AN-IDEA course and one demo student.
 *   npm run db:seed
 * Demo login (local/test only — change or delete before production):
 *   email: student@game.test   password: value of DEMO_PASSWORD below
 */
import { config } from "dotenv";
config({ path: ".env.local" });
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { eq } from "drizzle-orm";
import * as s from "../src/db/schema";

const DEMO_EMAIL = "student@game.test";
const DEMO_PASSWORD = "play-the-game-2027";

const MODULES = [
  { slug: "awareness", letter: "A", title: "Awareness", hue: "#F5A524", objective: "Shift student mindsets from job-seekers to job-creators by demystifying entrepreneurship.", quest: "Spot three businesses on your street. Who started them — and what problem do they solve?", lessons: ["From job-seeker to job-creator", "What an entrepreneur really does", "Entrepreneurs around you"] },
  { slug: "nurture", letter: "N", title: "Nurture", hue: "#2BB673", objective: "Foster creativity, curiosity, and structured problem-finding skills.", quest: "Collect ten everyday frustrations from people around you. Rank them by how often they happen.", lessons: ["Curiosity is a skill", "Finding problems worth solving", "Thinking like a designer"] },
  { slug: "interest", letter: "I", title: "Interest", hue: "#2F9BD6", objective: "Channel raw curiosity into structured market research and customer discovery.", quest: "Interview five real people about your top problem. Record what surprised you.", lessons: ["Who is your customer?", "Asking questions that reveal truth", "Sizing a market on a napkin"] },
  { slug: "desire", letter: "D", title: "Desire", hue: "#E5484D", objective: "Build conviction around a specific idea by proving its desirability and viability.", quest: "Get ten people to pre-commit — a sign-up, a deposit, a promise.", lessons: ["Desirability vs. viability", "Your first experiment", "Reading the evidence"] },
  { slug: "expertise", letter: "E", title: "Expertise", hue: "#7C5CFF", objective: "Equip students with the technical, financial, and operational skills needed to build a business.", quest: "Build a one-page money model: what it costs, what you charge, when you break even.", lessons: ["The real maths of a chai tapri", "Sushma's first six months", "Operations that scale"] },
  { slug: "action", letter: "A", title: "Action", hue: "#14235C", objective: "Transition from planning to real-world execution and pitching.", quest: "Launch something small and real this week. Then pitch it in three minutes.", lessons: ["Launch week", "The three-minute pitch", "What comes next: 100 days"] },
];

// Lesson films beyond Lesson 1, keyed "<module index>.<lesson index>"
const VIDEOS: Record<string, { video: string; poster: string; duration: number; summary: string; keyIdeas: string[] }> = {
  "4.0": {
    video: "/api/media/lesson-5-1",
    poster: "/videos/lesson-5-1.jpg",
    duration: 166,
    summary: "Riya tests a viral reel's \"₹1 lakh a day\" claim with Sushma, who runs her street's chai stall — one cup, one day, one month.",
    keyIdeas: [
      "Profit is decided per unit: one cup costs about ₹7.80 to make (worked example, Bengaluru prices, 2026) and sells for ₹15.",
      "Fixed costs — rent, wages, power, wastage — come off the month before you keep anything; your own hours are unpaid.",
      "₹1 lakh a day in sales would need over 6,600 cups: nine a minute for twelve hours. Check the maths before the reel.",
    ],
  },
  "4.1": {
    video: "/api/media/lesson-5-2",
    poster: "/videos/lesson-5-2.jpg",
    duration: 167,
    summary: "What happened to Sushma: the inspector, the paperwork, the five questions of a business plan, and how to pick an idea that fits you.",
    keyIdeas: [
      "Before selling: FSSAI registration, permission to sell from your spot (vending certificate or trade licence), Udyam. GST only above ₹20 lakh a year.",
      "A business plan is five honest answers: customer, why you, unit cost and earnings, break-even units, and what could sink you.",
      "Pick an idea where three circles meet: what you are good at, what people near you need, and what you can start small.",
    ],
  },
};

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL?.includes("sslmode=require") ? { rejectUnauthorized: false } : undefined });
  const db = drizzle(pool, { schema: s });

  await db.delete(s.courses).where(eq(s.courses.slug, "an-idea"));
  const [course] = await db
    .insert(s.courses)
    .values({ slug: "an-idea", title: "AN-IDEA", subtitle: "Entrepreneurship Development Foundation Program", hue: "#F5A524", position: 0 })
    .returning();

  for (const [mi, m] of MODULES.entries()) {
    const [mod] = await db
      .insert(s.modules)
      .values({ courseId: course.id, slug: m.slug, title: m.title, letter: m.letter, hue: m.hue, objective: m.objective, quest: m.quest, position: mi })
      .returning();
    for (const [li, title] of m.lessons.entries()) {
      const first = mi === 0 && li === 0;
      const v = VIDEOS[`${mi}.${li}`];
      await db.insert(s.lessons).values({
        moduleId: mod.id,
        slug: `${mi + 1}-${li + 1}-${slugify(title)}`,
        title,
        position: li,
        summary: v ? v.summary : first
          ? "Why India needs more job-creators, what entrepreneurship really is, and the first move you can make this week."
          : null,
        videoUrl: v ? v.video : first ? "/api/media/lesson-01-awareness" : null,
        posterUrl: v ? v.poster : first ? "/videos/lesson-01-awareness.jpg" : null,
        durationSec: v ? v.duration : first ? 150 : null,
        keyIdeas: v ? v.keyIdeas : first
          ? [
              "A job-seeker looks for a problem someone else has already organised. A job-creator organises one.",
              "Entrepreneurship is a set of learnable skills, not a personality type.",
              "Every business on your street began as someone noticing a problem.",
            ]
          : null,
      });
    }
  }

  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  await db
    .insert(s.users)
    .values({ email: DEMO_EMAIL, name: "Ananya", passwordHash: hash, role: "student" })
    .onConflictDoUpdate({ target: s.users.email, set: { passwordHash: hash } });

  console.log("Seeded AN-IDEA (6 modules, 18 lessons) and demo student", DEMO_EMAIL);
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
