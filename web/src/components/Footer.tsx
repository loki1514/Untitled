import Link from "next/link";
import { Logo } from "./Logo";

export default function Footer() {
  return (
    <footer className="relative mt-24 border-t border-[var(--line)] bg-white/40 backdrop-blur-xl">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-5 text-[0.95rem] leading-relaxed text-ink-2">
            A not-for-profit set up in 2014 by Global Educational Trust to grow entrepreneurship and management
            education — and the ecosystems around it.
          </p>
        </div>
        <FooterCol
          title="Learn"
          links={[
            ["Programmes", "/programmes"],
            ["Play the world", "/world"],
            ["Student login", "/login"],
          ]}
        />
        <FooterCol
          title="GAME"
          links={[
            ["Why GAME", "/#why"],
            ["The AN-IDEA model", "/#model"],
            ["Founder", "/#founder"],
            ["Synergeversity", "/#synergeversity"],
          ]}
        />
        <FooterCol
          title="Documents"
          links={[
            ["ECMM maturity model", "/#ecmm"],
          ]}
        />
      </div>
      <div className="wrap flex flex-col justify-between gap-3 border-t border-[var(--line)] py-6 text-[0.8rem] text-mute md:flex-row">
        <span>© {2026} Global Academy of Management and Entrepreneurship · Global Educational Trust</span>
        <span>In partnership with Srinivas University, Bengaluru</span>
      </div>
      <p className="wrap pb-6 text-[0.72rem] leading-relaxed text-mute">
        Hero brain from &ldquo;Full brain&rdquo; by Benjamin Menard (NIH 3D, 3DPX-000320), CC BY-NC-SA 4.0, resampled as points.
        Neuron: human pyramidal cell Fig1b_140312-1rm6_pyr, Tamás lab via NeuroMorpho.Org (doi:10.7554/eLife.18167).
      </p>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="t-eyebrow">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map(([l, h]) => (
          <li key={h}>
            <Link href={h} className="text-[0.95rem] text-ink-2 transition-colors hover:text-ink">
              {l}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
