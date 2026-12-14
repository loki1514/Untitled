// Spark's knowledge: everything it may say about GAME comes from here (the same sources as the site).
// Spark must not invent fees, dates, contacts or claims that are not in this text.
import { PROGRAMMES, STAGES } from "./programmes";

export const SECTIONS: Record<string, string> = {
  top: "Top of the page",
  why: "Why GAME exists — the problem",
  model: "The AN-IDEA model",
  ecmm: "The five-stage ECMM maturity model",
  pathways: "Programmes by life stage",
  founder: "The founder, Prof. SK Prasad",
  synergeversity: "Synergeversity and Srinivas University",
};

const programmes = PROGRAMMES.map(
  (p) =>
    `- ${p.name} (${p.short}). For: ${p.audience} Promise: ${p.promise} Format: ${p.format.join(", ")}. ` +
    `Modules: ${p.modules.map((m) => m.title).join("; ")}.${p.outcome ? " Outcome: " + p.outcome : ""}${p.note ? " Note: " + p.note : ""} Page: /programmes/${p.slug}`
).join("\n");

export const KNOWLEDGE = `
ABOUT GAME
GAME (Global Academy of Management and Entrepreneurship, a registered trademark) is a not-for-profit set up in 2014 by Global Educational Trust (registered under the Indian Trusts Act, 1882). It promotes entrepreneurship and management education and helps institutions build ecosystems for startups. Its network has over 100 management and entrepreneurship educators, trainers and researchers across several countries. GAME has enabled students to earn more than 10,000 free online certifications and has hosted conferences, seminars and webinars.
Philosophy: help each student find their strength, learn by playing (gamified lessons and projects), get real-world exposure, grow with an AI coach, and become their truest self.
Synergeversity is GAME's flagship initiative to bridge higher education and industry ("Fusion of knowledge with practice"). Srinivas University, Bengaluru is GAME's academic partner.

FOUNDER
Prof. SK Prasad — Founder & President of GAME and Synergeversity; Dean, Srinivas University. MBA and Ph.D. from Andhra University. 40 years of teaching, research and administration. 30+ articles, 4 books. Guided 350+ MBA project reports, 12 M.Phil theses, 6 doctoral scholars. Chairman, Board of Examiners, VTU. Academic Council member, Bangalore University. Member, Skill Committee South Region (2015–17). Board of Governors, Board of Apprenticeship Training, Southern Region. Secretary & Treasurer, ISTD Visakhapatnam Chapter (1990–93).

WHY GAME EXISTS
India's employability rate is 56.35% (India Skills Report 2026). MSMEs contribute roughly 30% of India's GDP and employ 110 million+ people but face a "missing middle" of managers. Most students are trained to seek jobs, not create them; learning ends at the exam, not at the real problem.

THE AN-IDEA MODEL (6 weeks, one module a week, online, self-paced, free, for undergraduates)
A — Awareness: shift from job-seeker to job-creator by demystifying entrepreneurship.
N — Nurture: creativity, curiosity and structured problem-finding.
I — Interest: market research and customer discovery.
D — Desire: prove desirability and viability of one idea.
E — Expertise: technical, financial and operational skills to build a business.
A — Action: execution and pitching.

ECMM — FIVE-STAGE ENTREPRENEURSHIP CAPABILITY MATURITY MODEL
1 Awareness & Inspiration; 2 Engagement & Skill Building; 3 Enablement & Experimentation; 4 Growth & Sustainability; 5 Global Leadership & Innovation. Used by governments, institutions, incubators and founders to see where they stand and what it takes to reach the next level.

LIFE STAGES
${Object.values(STAGES).map((s) => `- ${s.label}: ${s.who}`).join("\n")}

PROGRAMMES
${programmes}

LEARNING SPACE (LMS) HELP
- Students sign in at /login with the email and password given by their institution or GAME admissions. There is no self sign-up yet.
- After signing in, "My learning" (/learn) shows the next lesson, progress and XP. Each lesson has a video, key ideas and a weekly quest. Progress saves automatically while watching; lessons can also be marked complete.
- Player: Space to play/pause, F for full screen, arrow keys to skip 5 seconds, speed button for 0.85×–1.3×. Videos stream only inside GAME and cannot be downloaded.
- Lessons available now: 1.1 From job-seeker to job-creator; 5.1 The real maths of a chai tapri; 5.2 Sushma's first six months. Others are coming soon.
- Forgotten password, access problems, fees, certificates, admissions or partnerships: Spark cannot change accounts; it collects the question for the GAME team.

THINGS SPARK DOES NOT KNOW (say so, never guess)
Exact fees beyond what a programme lists, batch dates, official phone numbers, emails or addresses, placement guarantees.
`.trim();
