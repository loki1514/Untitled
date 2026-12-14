"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";

/** Gets out of the way while you watch: hides on scroll down, returns on scroll up or at the top. */
export default function LearnHeader({ name, logout }: { name: string; logout: () => Promise<void> }) {
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    const on = () => {
      const y = window.scrollY;
      setHidden(y > 80 && y > last.current);
      last.current = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      className={`learn-header sticky top-0 z-40 px-4 pt-4 transition-transform duration-500 [transition-timing-function:var(--ease-out)] ${hidden ? "-translate-y-[120%]" : ""}`}
    >
      <div className="glass-strong mx-auto flex h-14 max-w-[1240px] items-center justify-between rounded-full px-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="rounded-full px-3" aria-label="GAME home">
            <Logo compact />
          </Link>
          <Link href="/learn" className="hidden text-[0.85rem] text-mute hover:text-ink sm:inline">
            Learning space
          </Link>
        </div>
        <nav className="flex items-center gap-1 text-[0.9rem]">
          <Link href="/learn" className="rounded-full px-3.5 py-2 text-ink-2 hover:bg-white/70 hover:text-ink">
            My learning
          </Link>
          <span className="mx-2 hidden h-5 w-px bg-[var(--line)] sm:block" />
          <span className="hidden items-center gap-2 pl-1 pr-2 sm:flex">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#F5A524] to-[#E5484D] text-[0.8rem] font-medium text-white">
              {name.slice(0, 1)}
            </span>
            <span className="text-ink">{name}</span>
          </span>
          <form action={logout}>
            <button className="rounded-full px-3.5 py-2 text-mute hover:bg-white/70 hover:text-ink">Sign out</button>
          </form>
        </nav>
      </div>
    </header>
  );
}
