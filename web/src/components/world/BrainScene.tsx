"use client";
/* eslint-disable react-hooks/immutability -- shader uniforms are mutated per frame by design */

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { loadBrain, loadNeuron, type BrainPoints, type NeuronMorph } from "./brainData";
import { REGIONS } from "./brain";

/*
  The story the hero tells, in one loop:
  dust gathers into a real brain → one neuron fires (the signal runs up its dendrites, the soma flashes,
  the impulse races down its axon) → that axon ends on the next neuron, which fires in turn —
  Awareness → Nurture → Interest → Desire → Expertise → Action — and the last axon lands in the
  centre, where the spark becomes an idea. The ENTER ring sits exactly there.
*/

// the six AN-IDEA neurons, just under the cortex of the hemisphere facing the camera
export const ANCHORS: [number, number, number][] = [
  [0.95, 0.45, -1.55], // awareness — occipital (back)
  [1.25, -0.75, 0.55], // nurture — temporal (side, low)
  [0.85, 1.2, -0.45], // interest — parietal (top)
  [1.05, -0.05, -0.55], // desire — deep, mid-brain
  [0.8, -1.25, -1.45], // expertise — cerebellum
  [0.95, 0.6, 1.55], // action — frontal
];
export const IDEA: [number, number, number] = [0.7, 0.3, 0.3];
export const STEP = 1.5; // seconds per neuron in the chain
export const ASSEMBLE = 4.2;
export const CYCLE = STEP * 6 + 2.4;
const AMBIENT = 9;
const NNEURONS = 6 + AMBIENT;

const v3 = (a: [number, number, number]) => new THREE.Vector3(...a);

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ── cortex: reads like an X-ray — dense at the silhouette and fold edges, clear where the surface faces you ── */
const brainVert = /* glsl */ `
uniform float uProgress, uPixelRatio, uFocusAmt;
uniform vec3 uFocus, uFocusColor;
attribute vec3 aStart, aNormal;
attribute float aDelay, aDepth, aSize;
varying vec3 vColor;
varying float vAlpha;
float easeOutQuint(float t){ return 1.0 - pow(1.0 - t, 5.0); }
void main(){
  float t = clamp((uProgress - aDelay) / (1.0 - aDelay), 0.0, 1.0);
  float e = easeOutQuint(t);
  vec3 p = mix(aStart, position, e);
  float sw = (1.0 - e) * 2.0; float c = cos(sw), s = sin(sw);
  p.xz = mat2(c, -s, s, c) * p.xz;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vec3 n = normalize(normalMatrix * aNormal);
  float facing = abs(dot(n, normalize(-mv.xyz)));
  float rim = pow(1.0 - facing, 1.6);
  vec3 d = position - uFocus;
  float g = exp(-dot(d, d) * 1.6) * uFocusAmt;
  gl_PointSize = min(aSize * (1.0 + g * 0.8) * (30.0 / -mv.z), 4.0) * uPixelRatio;
  vec3 navy = vec3(0.17, 0.24, 0.50);
  vColor = mix(navy, uFocusColor, min(1.0, g * 1.1));
  float crown = 1.0 - aDepth * 0.55;
  vAlpha = mix(0.15, (0.08 + 0.62 * rim) * crown + g * 0.55, e);
}`;
const dotFrag = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, d);
  if (a * vAlpha < 0.01) discard;
  gl_FragColor = vec4(vColor, a * vAlpha);
}`;

/* ── neurons: real dendrite trees + axon; a firing front travels along s (tip → soma → axon end) ── */
const neuronVert = /* glsl */ `
uniform float uFire[${NNEURONS}];
uniform vec3 uHue[${NNEURONS}];
uniform float uReveal;
attribute float aS, aN, aBase;
varying vec3 vColor;
varying float vAlpha;
void main(){
  int i = int(aN + 0.5);
  float e = uFire[i];
  float f = e * 1.7;
  float on = step(0.0, e);
  float front = exp(-pow((aS - f) * 8.0, 2.0)) * on;
  float trail = (aS < f ? exp(-(f - aS) * 1.4) : 0.0) * on * exp(-max(e - 1.4, 0.0) * 1.6);
  vec3 navy = vec3(0.20, 0.27, 0.55);
  vec3 gold = vec3(1.0, 0.80, 0.38);
  vec3 lit = mix(uHue[i], gold, 0.55);
  vColor = mix(mix(navy, lit, min(1.0, trail * 1.3)), gold, front);
  vAlpha = (aBase + trail * 0.45 + front * 0.9) * uReveal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const neuronFrag = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main(){ gl_FragColor = vec4(vColor, vAlpha); }`;

/* ── somas: the cell bodies; they flash when the signal reaches them ── */
const somaVert = /* glsl */ `
uniform float uFire[${NNEURONS}];
uniform vec3 uHue[${NNEURONS}];
uniform float uReveal, uPixelRatio;
attribute float aN, aBase;
varying vec3 vColor;
varying float vAlpha;
void main(){
  int i = int(aN + 0.5);
  float e = uFire[i];
  float flash = exp(-pow((e * 1.7 - 1.0) * 3.0, 2.0)) * step(0.0, e);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (7.0 + flash * 26.0) * aBase * (14.0 / -mv.z) * uPixelRatio;
  vColor = mix(vec3(0.20, 0.27, 0.55), mix(uHue[i], vec3(1.0, 0.86, 0.5), 0.5), flash);
  vAlpha = (0.55 * aBase + flash) * uReveal;
}`;

/* ── the idea: a soft bloom and a burst of sparks at the centre, behind ENTER ── */
const ideaVert = /* glsl */ `
uniform float uIdea, uPixelRatio;
attribute vec3 aDir;
attribute float aSpeed, aGlow;
varying float vAlpha;
varying float vGlow;
void main(){
  float t = max(uIdea, 0.0);
  float on = step(0.0, uIdea);
  vec3 p = position + aDir * (1.0 - exp(-t * 2.6)) * aSpeed;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float bloom = (1.0 - exp(-t * 5.0)) * exp(-t * 0.9);
  gl_PointSize = (aGlow > 0.5 ? 320.0 * (0.6 + 0.4 * bloom) : 5.0) * (14.0 / -mv.z) * uPixelRatio;
  vAlpha = on * (aGlow > 0.5 ? bloom * 0.55 : exp(-t * 1.3) * smoothstep(0.0, 0.08, t));
  vGlow = aGlow;
}`;
const ideaFrag = /* glsl */ `
varying float vAlpha;
varying float vGlow;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = vGlow > 0.5 ? pow(smoothstep(0.5, 0.0, d), 2.2) : smoothstep(0.5, 0.0, d);
  vec3 col = mix(vec3(0.98, 0.66, 0.15), vec3(1.0, 0.96, 0.84), smoothstep(0.3, 0.0, d));
  gl_FragColor = vec4(col, a * vAlpha);
}`;

type Built = {
  brain: THREE.BufferGeometry;
  neurons: THREE.BufferGeometry;
  somas: THREE.BufferGeometry;
  idea: THREE.BufferGeometry;
  ambient: { off: number; per: number }[];
};

function build(b: BrainPoints, n: NeuronMorph): Built {
  const r = rng(2027);
  const brain = new THREE.BufferGeometry();
  const start = new Float32Array(b.count * 3);
  const delay = new Float32Array(b.count);
  const size = new Float32Array(b.count);
  for (let i = 0; i < b.count; i++) {
    const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), rad = 7 + r() * 6;
    start[i * 3] = rad * Math.sin(ph) * Math.cos(th);
    start[i * 3 + 1] = rad * Math.cos(ph) * 0.6;
    start[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th);
    // the brain draws itself from the brainstem up
    delay[i] = Math.min(0.6, Math.max(0, (b.pos[i * 3 + 1] + 2) / 4) * 0.45 + r() * 0.15);
    size[i] = 0.9 + r() * 0.7;
  }
  brain.setAttribute("position", new THREE.BufferAttribute(b.pos, 3));
  brain.setAttribute("aNormal", new THREE.BufferAttribute(b.normal, 3));
  brain.setAttribute("aDepth", new THREE.BufferAttribute(b.depth, 1));
  brain.setAttribute("aStart", new THREE.BufferAttribute(start, 3));
  brain.setAttribute("aDelay", new THREE.BufferAttribute(delay, 1));
  brain.setAttribute("aSize", new THREE.BufferAttribute(size, 1));

  // neuron instances, baked into one line buffer
  type Inst = { at: THREE.Vector3; q: THREE.Quaternion; sd: number; sa: number; base: number };
  const insts: Inst[] = [];
  const X = new THREE.Vector3(1, 0, 0);
  for (let k = 0; k < 6; k++) {
    const at = v3(ANCHORS[k]);
    const to = k < 5 ? v3(ANCHORS[k + 1]) : v3(IDEA);
    const dir = to.clone().sub(at);
    const len = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(X, dir.normalize());
    q.multiply(new THREE.Quaternion().setFromAxisAngle(X, r() * Math.PI * 2));
    insts.push({ at, q, sd: 1.35, sa: len, base: 0.3 });
  }
  const ambient: { off: number; per: number }[] = [];
  for (let k = 0; k < AMBIENT; k++) {
    const at = new THREE.Vector3(0.35 + r() * 0.55, -0.9 + r() * 2.0, -1.3 + r() * 2.8);
    const dir = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(X, dir);
    insts.push({ at, q, sd: 0.7 + r() * 0.2, sa: 0.55 + r() * 0.3, base: 0.12 });
    ambient.push({ off: r() * 9, per: 6 + r() * 5 });
  }
  const V = n.pos.length / 3;
  const P = new Float32Array(insts.length * V * 3);
  const S = new Float32Array(insts.length * V);
  const NI = new Float32Array(insts.length * V);
  const BA = new Float32Array(insts.length * V);
  const tmp = new THREE.Vector3();
  insts.forEach((it, k) => {
    for (let i = 0; i < V; i++) {
      const s = n.s[i];
      tmp.set(n.pos[i * 3], n.pos[i * 3 + 1], n.pos[i * 3 + 2]);
      // dendrites keep a readable size; the axon is stretched so it lands exactly on the next soma
      if (s <= 1) tmp.multiplyScalar(it.sd);
      else tmp.set(tmp.x * it.sa, tmp.y * it.sd * 0.6, tmp.z * it.sd * 0.6);
      tmp.applyQuaternion(it.q).add(it.at);
      const o = k * V + i;
      P[o * 3] = tmp.x;
      P[o * 3 + 1] = tmp.y;
      P[o * 3 + 2] = tmp.z;
      S[o] = s;
      NI[o] = k;
      BA[o] = it.base * (s > 1 ? 0.8 : 1);
    }
  });
  const neurons = new THREE.BufferGeometry();
  neurons.setAttribute("position", new THREE.BufferAttribute(P, 3));
  neurons.setAttribute("aS", new THREE.BufferAttribute(S, 1));
  neurons.setAttribute("aN", new THREE.BufferAttribute(NI, 1));
  neurons.setAttribute("aBase", new THREE.BufferAttribute(BA, 1));

  const somas = new THREE.BufferGeometry();
  somas.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(insts.flatMap((it) => it.at.toArray())), 3));
  somas.setAttribute("aN", new THREE.BufferAttribute(Float32Array.from(insts.map((_, k) => k)), 1));
  somas.setAttribute("aBase", new THREE.BufferAttribute(Float32Array.from(insts.map((it) => (it.base > 0.2 ? 1 : 0.6))), 1));

  // the idea: one bloom + 110 sparks
  const NS = 111;
  const ip = new Float32Array(NS * 3), dir = new Float32Array(NS * 3), sp = new Float32Array(NS), gl = new Float32Array(NS);
  for (let i = 0; i < NS; i++) {
    ip.set(IDEA, i * 3);
    const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1);
    dir.set([Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)], i * 3);
    sp[i] = 0.35 + r() * 0.9;
    gl[i] = i === 0 ? 1 : 0;
  }
  const idea = new THREE.BufferGeometry();
  idea.setAttribute("position", new THREE.BufferAttribute(ip, 3));
  idea.setAttribute("aDir", new THREE.BufferAttribute(dir, 3));
  idea.setAttribute("aSpeed", new THREE.BufferAttribute(sp, 1));
  idea.setAttribute("aGlow", new THREE.BufferAttribute(gl, 1));

  return { brain, neurons, somas, idea, ambient };
}

export function BrainScene({ onActive, reduce = false }: { onActive?: (i: number) => void; reduce?: boolean }) {
  const [built, setBuilt] = useState<Built | null>(null);
  useEffect(() => {
    let live = true;
    Promise.all([loadBrain(), loadNeuron()])
      .then(([b, n]) => {
        if (live) setBuilt(build(b, n));
      })
      .catch((e) => console.error("brain load failed", e));
    return () => {
      live = false;
    };
  }, []);

  const u = useMemo(() => {
    const pr = typeof window === "undefined" ? 1 : Math.min(window.devicePixelRatio, 2);
    const hues: THREE.Color[] = REGIONS.map((x) => new THREE.Color(x.hue === "#14235C" ? "#3B5BDB" : x.hue));
    while (hues.length < NNEURONS) hues.push(new THREE.Color("#3B5BDB"));
    return {
      hues,
      brain: {
        uProgress: { value: 0 },
        uPixelRatio: { value: pr },
        uFocus: { value: new THREE.Vector3(...IDEA) },
        uFocusColor: { value: new THREE.Color("#F5A524") },
        uFocusAmt: { value: 0 },
      },
      neuron: { uFire: { value: new Array<number>(NNEURONS).fill(-1) }, uHue: { value: hues }, uReveal: { value: 0 } },
      soma: { uFire: { value: new Array<number>(NNEURONS).fill(-1) }, uHue: { value: hues }, uReveal: { value: 0 }, uPixelRatio: { value: pr } },
      idea: { uIdea: { value: -1 }, uPixelRatio: { value: pr } },
    };
  }, []);

  const mats = useRef<Record<string, THREE.ShaderMaterial | null>>({});
  const clock = useRef(0);
  const last = useRef(-99);
  const focusTarget = useRef(new THREE.Vector3(...IDEA));
  const focusCol = useRef(new THREE.Color("#F5A524"));

  useFrame((_, dt) => {
    if (!built) return;
    clock.current += Math.min(dt, 0.05);
    const t = clock.current;
    const progress = reduce ? 1 : Math.min(1, t / ASSEMBLE);
    u.brain.uProgress.value = progress;
    const reveal = Math.min(1, Math.max(0, (progress - 0.75) / 0.25));
    u.neuron.uReveal.value = reveal;
    u.soma.uReveal.value = reveal;

    const fire = u.neuron.uFire.value;
    const c = t - (reduce ? 0 : ASSEMBLE) - 0.4;
    let active = -10;
    let focusAmt = 0;
    if (c > 0) {
      const cyc = c % CYCLE;
      for (let k = 0; k < 6; k++) fire[k] = cyc >= k * STEP ? cyc - k * STEP : -1;
      const ideaT = cyc - (6 * STEP - 0.25);
      u.idea.uIdea.value = ideaT >= 0 ? ideaT : -1;
      active = ideaT >= 0 ? 6 : Math.min(5, Math.floor(cyc / STEP));
      if (active === 6) {
        focusTarget.current.set(...IDEA);
        focusCol.current.set("#F5A524");
        focusAmt = Math.exp(-ideaT * 0.8) * Math.min(1, ideaT * 4);
      } else {
        focusTarget.current.set(...ANCHORS[active]);
        focusCol.current.copy(u.hues[active]);
        focusAmt = Math.min(1, (cyc - active * STEP) * 2.2) * 0.85;
      }
      built.ambient.forEach((a, j) => {
        const e = ((t + a.off) % a.per) - (a.per - 2.2);
        fire[6 + j] = e >= 0 ? e : -1;
      });
    } else {
      fire.fill(-1);
    }
    const k = 1 - Math.pow(0.004, dt);
    u.brain.uFocus.value.lerp(focusTarget.current, k);
    u.brain.uFocusColor.value.lerp(focusCol.current, k);
    u.brain.uFocusAmt.value += (focusAmt - u.brain.uFocusAmt.value) * k;
    u.soma.uFire.value = fire;
    // push values into the live materials (R3F clones the uniform objects it is given)
    (["brain", "neuron", "soma", "idea"] as const).forEach((key) => {
      const m = mats.current[key];
      if (!m) return;
      const src = u[key] as Record<string, { value: unknown }>;
      for (const name in src) if (m.uniforms[name]) m.uniforms[name].value = src[name].value;
    });
    if (active !== last.current) {
      last.current = active;
      onActive?.(active);
    }
  });

  if (!built) return null;
  return (
    <group>
      <points geometry={built.brain} frustumCulled={false}>
        <shaderMaterial vertexShader={brainVert} fragmentShader={dotFrag} ref={(m) => { mats.current.brain = m; }} uniforms={u.brain} transparent depthWrite={false} />
      </points>
      <lineSegments geometry={built.neurons} frustumCulled={false}>
        <shaderMaterial vertexShader={neuronVert} fragmentShader={neuronFrag} ref={(m) => { mats.current.neuron = m; }} uniforms={u.neuron} transparent depthWrite={false} />
      </lineSegments>
      <points geometry={built.somas} frustumCulled={false}>
        <shaderMaterial vertexShader={somaVert} fragmentShader={dotFrag} ref={(m) => { mats.current.soma = m; }} uniforms={u.soma} transparent depthWrite={false} />
      </points>
      <points geometry={built.idea} frustumCulled={false}>
        <shaderMaterial vertexShader={ideaVert} fragmentShader={ideaFrag} ref={(m) => { mats.current.idea = m; }} uniforms={u.idea} transparent depthWrite={false} />
      </points>
    </group>
  );
}
