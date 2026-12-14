import { z } from "zod";
import { db, schema } from "@/db";

const Input = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  question: z.string().trim().min(3).max(4000),
  transcript: z.string().max(20000).optional(),
  page: z.string().max(300).optional(),
});

export async function POST(req: Request) {
  const parsed = Input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false, error: "Please add your name, a valid email and your question." }, { status: 400 });
  await db.insert(schema.supportRequests).values(parsed.data);
  return Response.json({ ok: true });
}
