import { integer, pgTable, primaryKey, text, timestamp, uuid, varchar, index } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 254 }).notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 16 }).notNull().default("student"), // student | admin (admin panel comes later)
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const courses = pgTable("courses", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  hue: varchar("hue", { length: 9 }).notNull().default("#14235C"),
  position: integer("position").notNull().default(0),
});

export const modules = pgTable(
  "modules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
    slug: varchar("slug", { length: 80 }).notNull(),
    title: text("title").notNull(),
    letter: varchar("letter", { length: 2 }),
    hue: varchar("hue", { length: 9 }).notNull().default("#14235C"),
    objective: text("objective"),
    quest: text("quest"),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("modules_course_idx").on(t.courseId)]
);

export const lessons = pgTable(
  "lessons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    moduleId: uuid("module_id").notNull().references(() => modules.id, { onDelete: "cascade" }),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    title: text("title").notNull(),
    summary: text("summary"),
    videoUrl: text("video_url"),
    posterUrl: text("poster_url"),
    durationSec: integer("duration_sec"),
    keyIdeas: text("key_ideas").array(),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("lessons_module_idx").on(t.moduleId)]
);

export const progress = pgTable(
  "progress",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
    positionSec: integer("position_sec").notNull().default(0),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })]
);

// Questions Spark hands to the GAME team (support chat → human)
export const supportRequests = pgTable("support_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: varchar("email", { length: 254 }).notNull(),
  question: text("question").notNull(),
  transcript: text("transcript"),
  page: text("page"),
  status: varchar("status", { length: 16 }).notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
