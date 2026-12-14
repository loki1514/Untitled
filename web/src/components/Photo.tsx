import Image from "next/image";
import { PHOTOS, type PhotoKey } from "@/content/photos";

/** Real people, framed in glass, with a whisper of navy so they belong to the palette. */
export function Photo({
  k,
  className = "",
  sizes = "(min-width: 1024px) 40vw, 90vw",
  priority = false,
}: {
  k: PhotoKey;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const p = PHOTOS[k];
  return (
    <figure className={`group relative overflow-hidden rounded-[20px] bg-white/40 ${className}`}>
      <Image
        src={p.src}
        alt={p.alt}
        fill
        sizes={sizes}
        priority={priority}
        style={"pos" in p ? { objectPosition: (p as { pos: string }).pos } : undefined}
        className="object-cover object-[50%_28%] transition-transform duration-[1200ms] [transition-timing-function:var(--ease-out)] [filter:saturate(.82)_contrast(1.06)_sepia(.1)_brightness(1.02)] group-hover:scale-[1.015]"
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,240,220,.06),rgba(20,35,92,.18))]" />
      <div className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/50" />
      <figcaption className="sr-only">Photo: {p.credit} / Unsplash</figcaption>
    </figure>
  );
}
