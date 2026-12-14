// A brain made of points: two hemispheres with folded (gyri) surfaces, a cerebellum with fine folia,
// and a brainstem. Points are coloured by the AN-IDEA region they belong to, so when the brain lights up
// the model is literally inside it:
//   Action → frontal (planning, doing) · Interest → parietal (exploring, sensing)
//   Awareness → occipital (seeing) · Nurture → temporal (listening, memory)
//   Desire → deep centre (wanting) · Expertise → cerebellum (practised skill)
// A metaphor, not neuroscience. Pure data — deterministic, so every visit builds the same brain.

import type { IslandBuffers } from "./island";

export const REGIONS = [
  { key: "awareness", letter: "A", name: "Awareness", hue: "#F5A524" },
  { key: "nurture", letter: "N", name: "Nurture", hue: "#2BB673" },
  { key: "interest", letter: "I", name: "Interest", hue: "#2F9BD6" },
  { key: "desire", letter: "D", name: "Desire", hue: "#E5484D" },
  { key: "expertise", letter: "E", name: "Expertise", hue: "#7C5CFF" },
  { key: "action", letter: "A", name: "Action", hue: "#14235C" },
] as const;

// region anchor points (used for firing routes and labels)
export const REGION_CENTRES: [number, number, number][] = [
  [0.55, 0.35, -2.05], // awareness: occipital (back)
  [1.05, -0.45, 0.2], // nurture: temporal (side, low)
  [0.6, 1.25, -0.5], // interest: parietal (top)
  [0.0, 0.05, 0.1], // desire: deep centre
  [0.35, -1.15, -1.85], // expertise: cerebellum
  [0.6, 0.55, 1.95], // action: frontal
];

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hex(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const mix = (a: number[], b: number[], t: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

function regionOf(x: number, y: number, z: number, inner: boolean, cerebellum: boolean) {
  if (cerebellum) return 4;
  if (inner) return 3;
  if (z > 0.95) return 5;
  if (z < -1.45) return 0;
  if (y < -0.15 && Math.abs(x) > 0.55) return 1;
  if (y > 0.55) return 2;
  return z > 0 ? 5 : 2;
}

export type BrainBuffers = IslandBuffers & { region: Uint8Array; hue: Float32Array };

export function buildBrain(count = 12000): BrainBuffers {
  // Legibility first: a thin surface shell; points kept only on the ridges of a folding pattern, so the
  // gyri read as lines and the sulci as gaps. One calm base colour; regions get colour only when lit.
  const r = rng(1103);
  const start = new Float32Array(count * 3);
  const end = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const delay = new Float32Array(count);
  const size = new Float32Array(count);
  const region = new Uint8Array(count);
  const hue = new Float32Array(count * 3);
  const base = hex("#3E4F92");
  const hues = REGIONS.map((g) => hex(g.hue));

  let i = 0, guard = 0;
  while (i < count && guard++ < count * 40) {
    const k = r();
    let x = 0, y = 0, z = 0, cb = false, s = 1;
    if (k < 0.84) {
      const side = r() < 0.5 ? -1 : 1;
      const th = r() * Math.PI * 2;
      const ph = Math.acos(2 * r() - 1);
      const dx = Math.sin(ph) * Math.cos(th);
      const dy = Math.cos(ph);
      const dz = Math.sin(ph) * Math.sin(th);
      // folding pattern: two warped wave sets; keep only ridge points
      const g = Math.sin(dz * 8.5 + 1.8 * Math.sin(dy * 4.2 + dx * 2)) * Math.sin(dy * 7.5 + 1.4 * Math.sin(dz * 3.6));
      if (Math.abs(g) < 0.34) continue;
      const depth = 0.975 + r() * 0.025;
      x = side * (0.06 + Math.abs(dx) * 1.02) * depth;
      y = dy * 1.32 * depth + (dy < 0 ? dy * 0.12 : 0);
      z = dz * 2.25 * depth;
      if (y < -0.9 && z < -1.2) continue; // leave room for the cerebellum
      s = 0.75 + r() * 0.35;
    } else if (k < 0.97) {
      cb = true;
      const th = r() * Math.PI * 2;
      const ph = Math.acos(2 * r() - 1);
      const yy = Math.cos(ph);
      if (Math.sin(yy * 26) < 0.15) continue; // folia stripes
      x = Math.sin(ph) * Math.cos(th) * 1.0;
      y = -1.12 + yy * 0.46;
      z = -1.72 + Math.sin(ph) * Math.sin(th) * 0.7;
      s = 0.7 + r() * 0.3;
    } else {
      const a = r() * Math.PI * 2;
      const t = r();
      const rad = 0.17 - t * 0.04;
      x = Math.cos(a) * rad;
      y = -0.75 - t * 1.2;
      z = -0.55 - t * 0.3 + Math.sin(a) * rad;
      s = 0.6;
    }
    const u = r() * Math.PI * 2;
    const v = Math.acos(2 * r() - 1);
    const R = 7 + Math.pow(r(), 0.5) * 9;
    start[i * 3] = R * Math.sin(v) * Math.cos(u);
    start[i * 3 + 1] = R * Math.cos(v) * 0.6;
    start[i * 3 + 2] = R * Math.sin(v) * Math.sin(u);
    end[i * 3] = x;
    end[i * 3 + 1] = y;
    end[i * 3 + 2] = z;
    const gReg = regionOf(x, y, z, false, cb);
    region[i] = gReg;
    const c = mix(base, hues[gReg], 0.14);
    color[i * 3] = c[0];
    color[i * 3 + 1] = c[1];
    color[i * 3 + 2] = c[2];
    hue[i * 3] = hues[gReg][0];
    hue[i * 3 + 1] = hues[gReg][1];
    hue[i * 3 + 2] = hues[gReg][2];
    delay[i] = Math.min(0.55, Math.hypot(x, y, z) / 6 + r() * 0.15);
    size[i] = s;
    i++;
  }
  return { start, end, color, delay, size, count: i, region, hue };
}

/** Neuron network: each node links to its nearest neighbours; returns flat edge list of positions. */
export function buildNetwork(b: BrainBuffers, nodes = 320, k = 3) {
  const r = rng(77);
  const idx: number[] = [];
  for (let i = 0; i < nodes; i++) idx.push(Math.floor(r() * b.count));
  const nodePos = new Float32Array(idx.flatMap((j) => [b.end[j * 3], b.end[j * 3 + 1], b.end[j * 3 + 2]]));
  const P = (i: number) => [b.end[i * 3], b.end[i * 3 + 1], b.end[i * 3 + 2]];
  const edges: number[] = [];
  const phase: number[] = [];
  const hue: number[] = [];
  const hues = REGIONS.map((g) => hex(g.hue));
  for (let a = 0; a < idx.length; a++) {
    const pa = P(idx[a]);
    const near = idx
      .map((j, n) => [n, Math.hypot(pa[0] - P(j)[0], pa[1] - P(j)[1], pa[2] - P(j)[2])] as [number, number])
      .filter(([n, d]) => n !== a && d < 0.9)
      .sort((x, y) => x[1] - y[1])
      .slice(0, k);
    for (const [n] of near) {
      if (n < a) continue;
      const pb = P(idx[n]);
      edges.push(...pa, ...pb);
      const ph = r();
      phase.push(ph, ph);
      const c = hues[b.region[idx[a]]];
      hue.push(...c, ...c);
    }
  }
  return { positions: new Float32Array(edges), phase: new Float32Array(phase), color: new Float32Array(hue), nodes: nodePos };
}
