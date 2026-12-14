// Procedural "GAME world": a floating island with six learning stations (AN-IDEA),
// a gold path that links them, and a scatter of starting particles it assembles from.
// Pure data, no React — shared by the home hero and the /world explorer.

export const STATIONS = [
  { key: "awareness", letter: "A", name: "Awareness", hue: "#F5A524", week: 1, line: "From job-seeker to job-creator." },
  { key: "nurture", letter: "N", name: "Nurture", hue: "#2BB673", week: 2, line: "Curiosity, creativity, finding real problems." },
  { key: "interest", letter: "I", name: "Interest", hue: "#2F9BD6", week: 3, line: "Research the market. Talk to customers." },
  { key: "desire", letter: "D", name: "Desire", hue: "#E5484D", week: 4, line: "Prove people want it — and will pay." },
  { key: "expertise", letter: "E", name: "Expertise", hue: "#7C5CFF", week: 5, line: "Money, operations, the craft of building." },
  { key: "action", letter: "A", name: "Action", hue: "#14235C", week: 6, line: "Launch, pitch, begin." },
] as const;

export type StationKey = (typeof STATIONS)[number]["key"];

// Stations sit on a rising spiral around the island: learning is a climb.
export const stationPosition = (i: number): [number, number, number] => {
  const a = (i / STATIONS.length) * Math.PI * 2 * 0.92 - Math.PI * 0.6;
  const r = 3.1;
  return [Math.cos(a) * r, 0.35 + i * 0.22, Math.sin(a) * r];
};

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

// Deterministic PRNG so server/client and every visit build the same world.
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// cheap smooth 2D value-noise for terrain
function makeNoise(rand: () => number) {
  const P = new Float32Array(256 * 256);
  for (let i = 0; i < P.length; i++) P[i] = rand();
  const s = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x) & 255, yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x), yf = y - Math.floor(y);
    const a = P[yi * 256 + xi], b = P[yi * 256 + ((xi + 1) & 255)];
    const c = P[((yi + 1) & 255) * 256 + xi], d = P[((yi + 1) & 255) * 256 + ((xi + 1) & 255)];
    const u = s(xf), v = s(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

const TERRAIN_NOISE = makeNoise(rng(99));
export function terrainHeight(x: number, z: number) {
  const r = Math.hypot(x, z);
  const fall = Math.max(0, 1 - Math.pow(r / 4.6, 2.2));
  return (TERRAIN_NOISE(x * 0.55 + 10, z * 0.55 + 10) * 0.9 + TERRAIN_NOISE(x * 1.6, z * 1.6) * 0.25) * fall * 0.9;
}
export const stationTop = (i: number) => 0.9 + i * 0.12;

export type IslandBuffers = {
  start: Float32Array;
  end: Float32Array;
  color: Float32Array;
  delay: Float32Array;
  size: Float32Array;
  count: number;
};

export function buildIsland(count = 22000): IslandBuffers {
  const rand = rng(2027);
  const noise = makeNoise(rand);
  const start = new Float32Array(count * 3);
  const end = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const delay = new Float32Array(count);
  const size = new Float32Array(count);

  const navy = hexToRgb("#14235C");
  const soil = hexToRgb("#3A4562");
  const grass = hexToRgb("#5FBF9A");
  const sky = hexToRgb("#7FA6FF");
  const gold = hexToRgb("#E3A42B");
  const stHues = STATIONS.map((s) => hexToRgb(s.hue));

  const put = (arr: Float32Array, i: number, v: [number, number, number]) => {
    arr[i * 3] = v[0];
    arr[i * 3 + 1] = v[1];
    arr[i * 3 + 2] = v[2];
  };
  const mix = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];

  const height = terrainHeight;

  for (let i = 0; i < count; i++) {
    // ── start: a wide, slightly flattened nebula
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const R = 7 + Math.pow(rand(), 0.6) * 12;
    put(start, i, [R * Math.sin(v) * Math.cos(u), R * Math.cos(v) * 0.55, R * Math.sin(v) * Math.sin(u)]);

    const kind = rand();
    let p: [number, number, number];
    let c: [number, number, number];
    let s = 1;

    if (kind < 0.55) {
      // terrain top surface
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 4.5;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const y = height(x, z);
      p = [x, y, z];
      c = mix(grass, sky, Math.min(1, r / 4.5) * 0.6);
      c = mix(c, navy, 0.15 + rand() * 0.1);
      s = 1 + rand() * 0.7;
    } else if (kind < 0.74) {
      // the island's underside — an inverted rocky cone, like it floats
      const a = rand() * Math.PI * 2;
      const t = rand();
      const r = 4.5 * Math.pow(1 - t, 1.4) * (0.85 + rand() * 0.15);
      const y = -t * 2.3 - noise(a * 3, t * 4) * 0.35;
      p = [Math.cos(a) * r, y, Math.sin(a) * r];
      c = mix(soil, navy, t);
      s = 0.7 + rand() * 0.5;
    } else if (kind < 0.9) {
      // six stations: a glowing plateau, a hair-thin pillar of light and a halo ring above it
      const k = Math.floor(rand() * STATIONS.length);
      const [sx, , sz] = stationPosition(k);
      const baseY = height(sx, sz);
      const part = rand();
      const top = stationTop(k);
      if (part < 0.45) {
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand()) * 0.5;
        p = [sx + Math.cos(a) * r, baseY + 0.03 + rand() * 0.03, sz + Math.sin(a) * r];
        s = 0.9 + rand() * 0.5;
      } else if (part < 0.62) {
        const h = Math.pow(rand(), 0.7);
        const a = rand() * Math.PI * 2;
        const r = 0.035 * (1 - h) + rand() * 0.02;
        p = [sx + Math.cos(a) * r, baseY + h * top, sz + Math.sin(a) * r];
        s = 0.7 + (1 - h) * 0.6;
      } else {
        const a = rand() * Math.PI * 2;
        const r = 0.34 + (rand() - 0.5) * 0.04;
        p = [sx + Math.cos(a) * r, baseY + top + (rand() - 0.5) * 0.03, sz + Math.sin(a) * r];
        s = 1.1 + rand() * 0.5;
      }
      c = stHues[k];
    } else if (kind < 0.97) {
      // the gold path that links the stations in order
      const seg = rand() * (STATIONS.length - 1);
      const k = Math.floor(seg);
      const t = seg - k;
      const a = stationPosition(k), b = stationPosition(k + 1);
      const mx = (a[0] + b[0]) / 2 * 1.12, mz = (a[2] + b[2]) / 2 * 1.12;
      const bez = (p0: number, p1: number, p2: number) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2;
      const x = bez(a[0], mx, b[0]) + (rand() - 0.5) * 0.12;
      const z = bez(a[2], mz, b[2]) + (rand() - 0.5) * 0.12;
      p = [x, height(x, z) + 0.04, z];
      c = gold;
      s = 0.9 + rand() * 0.4;
    } else {
      // drifting halo — ideas in the air
      const a = rand() * Math.PI * 2;
      const r = 5.2 + rand() * 1.6;
      p = [Math.cos(a) * r, 0.6 + (rand() - 0.5) * 1.4, Math.sin(a) * r];
      c = mix(sky, gold, rand() * 0.5);
      s = 0.6 + rand() * 0.8;
    }

    put(end, i, p);
    put(color, i, c);
    // particles near the centre arrive first: the world grows outward
    delay[i] = Math.min(0.55, Math.hypot(p[0], p[2]) / 12 + rand() * 0.18);
    size[i] = s;
  }
  return { start, end, color, delay, size, count };
}
