import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import FluidBackground from "@/components/FluidBackground";
import { Logo } from "@/components/Logo";
import { Photo } from "@/components/Photo";
import { getUser } from "@/lib/session";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Student login" };

export default async function LoginPage() {
  if (await getUser()) redirect("/learn");
  return (
    <div className="relative grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="fixed inset-0 -z-10">
        <FluidBackground />
      </div>

      <div className="relative hidden overflow-hidden p-6 lg:block">
        <div className="relative h-full overflow-hidden rounded-[24px]">
          <Photo k="campusGroup" className="absolute inset-0 h-full w-full rounded-[24px]" sizes="55vw" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1530]/75 via-[#0b1530]/10 to-transparent" />
          <div className="absolute bottom-10 left-10 right-10 text-white">
            <p className="text-[0.75rem] uppercase tracking-[0.16em] text-white/70">GAME learning space</p>
            <p className="mt-4 max-w-[18ch] text-[clamp(2rem,3.4vw,3.25rem)] font-medium leading-[1.04] tracking-[-0.035em]">
              Every lesson is a move. <span className="serif">Make yours.</span>
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col p-6 md:p-8">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="GAME home">
            <Logo />
          </Link>
          <Link href="/" className="text-[0.9rem] text-mute hover:text-ink">
            ← Back to site
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-16">
          <div className="glass-strong w-full max-w-[440px] rounded-[24px] p-8 md:p-8">
            <p className="t-eyebrow">Student login</p>
            <h1 className="mt-4 text-[2.1rem] font-medium leading-tight tracking-[-0.03em]">
              Welcome back, <span className="serif">player.</span>
            </h1>
            <p className="mt-3 text-ink-2">Sign in to continue your lessons and quests.</p>
            <LoginForm />
          </div>
        </div>
        <p className="text-center text-[0.8rem] text-mute">
          New to GAME? Your institution or GAME admissions will send your login.
        </p>
      </div>
    </div>
  );
}
