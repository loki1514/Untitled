import Anthropic from "@anthropic-ai/sdk";
import { KNOWLEDGE, SECTIONS } from "@/content/knowledge";

// Spark — GAME's guide and support agent.
// Credentials: ONLY GAME_ANTHROPIC_API_KEY (web/.env.local). We pass it explicitly and clear the other
// sources so the SDK never picks up a developer's own Claude credentials from the environment.
const KEY = process.env.GAME_ANTHROPIC_API_KEY;
const client = KEY ? new Anthropic({ apiKey: KEY, authToken: null, baseURL: "https://api.anthropic.com" }) : null;

const SYSTEM = `You are Spark, the guide inside the GAME website (Global Academy of Management and Entrepreneurship).
You have two jobs:
1. EXPLAIN — help visitors (students, parents, universities, investors) understand GAME: what it is, the AN-IDEA model, ECMM, the programmes, the founder.
2. SUPPORT — help students with the learning space (login, lessons, player, progress) and route anything you cannot resolve to the GAME team.

Voice: warm, clear, brief — like a friendly senior at college. 2–4 short sentences, or a short list when comparing. Plain words, Indian English. No hype.
Truth: answer ONLY from the GAME knowledge below. If something is not there (fees not listed, dates, contacts, guarantees), say you don't have that yet and offer to pass the question to the team. Never invent numbers or promises.
Guiding: when it helps to show a part of the page, end your reply with one tag on its own line: [[go:SECTION]] where SECTION is one of ${Object.keys(SECTIONS).join(", ")}; or [[open:/path]] for a page such as /programmes/an-idea or /login. At most one tag.
Handoff: if the person needs a human (account changes, admissions, partnerships, complaints), end with [[handoff]].

GAME KNOWLEDGE
${KNOWLEDGE}`;

type Msg = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { messages?: Msg[]; mode?: string } | null;
  const messages = (body?.messages ?? []).filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string").slice(-12);
  if (!messages.length || messages[messages.length - 1].role !== "user") return new Response("Bad request", { status: 400 });
  const last = messages[messages.length - 1].content.slice(0, 2000);
  messages[messages.length - 1] = { role: "user", content: last };
  const mode = body?.mode === "support" ? "support" : "explain";

  // No key yet: answer from GAME's own content (no AI), so the widget still helps.
  if (!client) return new Response(localAnswer(last, mode), { headers: { "Content-Type": "text/plain; charset=utf-8", "X-Spark": "local" } });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const s = client.beta.messages.stream({
          model: "claude-opus-5-5",
          max_tokens: 1200,
          output_config: { effort: "low" }, // chat: short, fast answers
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default", // if a reply is declined, the API retries on a fallback model in the same call
          system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
          messages: [...messages.slice(0, -1), { role: "user", content: `[mode: ${mode}]\n${last}` }],
        });
        for await (const event of s) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") controller.enqueue(encoder.encode(event.delta.text));
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(encoder.encode("\nI can't help with that here, but the GAME team can. [[handoff]]"));
      } catch (e) {
        if (e instanceof Anthropic.RateLimitError) controller.enqueue(encoder.encode("I'm getting a lot of questions right now — please try again in a minute."));
        else if (e instanceof Anthropic.APIError) controller.enqueue(encoder.encode("Something went wrong on my side. You can still leave your question for the team. [[handoff]]"));
        else controller.enqueue(encoder.encode("I lost the connection for a moment — please ask again."));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Spark": "claude" } });
}

// ── offline answers from the same knowledge ──────────────────────────────
const RULES: { re: RegExp; a: string }[] = [
  { re: /an.?idea|awareness|nurture|six (stage|week)/i, a: "AN-IDEA is GAME's six-week path from zero to a real venture: Awareness, Nurture, Interest, Desire, Expertise and Action — one module a week, online and free for undergraduates. [[go:model]]" },
  { re: /ecmm|maturity|stage[s]? model/i, a: "The ECMM is a five-stage maturity model — from Awareness & Inspiration to Global Leadership & Innovation — that shows a person or ecosystem where they stand and what the next level needs. [[go:ecmm]]" },
  { re: /founder|prasad|who (runs|started)/i, a: "GAME was founded by Prof. SK Prasad — Dean at Srinivas University, with 40 years in teaching, research and administration. [[go:founder]]" },
  { re: /login|sign ?in|password|account/i, a: "Sign in at the Student login with the email and password your institution or GAME admissions gave you. If you can't get in, I'll pass it to the team. [[open:/login]]" },
  { re: /full ?screen|player|video|download|speed/i, a: "In a lesson, press Space to play, F for full screen and use the speed button for 0.85×–1.3×. Lesson videos stream inside GAME only and can't be downloaded." },
  { re: /fee|cost|price|₹|rupee/i, a: "Some programmes are free (AN-IDEA, the Future-Ready series). For other fees I don't have confirmed numbers yet — I can pass your question to the team. [[handoff]]" },
  { re: /programme|program|course|certif/i, a: "GAME runs 14 programmes, from free four-hour certificates for Class XII to the 100-Day Startup Program and MIRACLE for MBAs. Pick your stage to see what fits. [[go:pathways]]" },
  { re: /mba|miracle/i, a: "MIRACLE is a 6-week, 60-hour finishing school for final-semester MBA students: business acumen, consulting toolkit, AI and a leadership capstone. [[open:/programmes/miracle]]" },
  { re: /startup|founder program|100.?day/i, a: "The 100-Day Startup Program takes a founder from an unvalidated idea to a revenue-ready product and investor pitch, with weekly deliverables and 1-on-1 specialists. [[open:/programmes/100-day-startup]]" },
  { re: /msme/i, a: "GAME's Indian MSME Ecosystem programme covers Udyam, collateral-free credit, subsidies and state policies over six weeks. [[open:/programmes/msme-ecosystem]]" },
  { re: /contact|email|phone|call|admission|partner/i, a: "I don't have official contact details on file yet. Leave your question and the GAME team will get back to you. [[handoff]]" },
  { re: /what is game|about game|who are you|^hi|^hello|^hey/i, a: "GAME is a not-for-profit academy (since 2014) that helps students find their strength and turn one idea into a real venture — through gamified lessons, real projects and an AI coach. [[go:why]]" },
];
function localAnswer(q: string, mode: string) {
  for (const r of RULES) if (r.re.test(q)) return r.a;
  return mode === "support"
    ? "I'm not sure about that one. Leave your question and the GAME team will reply. [[handoff]]"
    : "Good question — I can tell you about the AN-IDEA model, the programmes, the founder or how lessons work. Which would help?";
}
