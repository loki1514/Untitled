"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { buildIsland } from "./island";

const vert = /* glsl */ `
uniform float uProgress;
uniform float uTime;
uniform float uPixelRatio;
uniform float uScatter;
attribute vec3 aStart;
attribute vec3 aColor;
attribute float aDelay;
attribute float aSize;
varying vec3 vColor;
varying float vAlpha;

float easeOutQuint(float t){ return 1.0 - pow(1.0 - t, 5.0); }

void main(){
  float t = clamp((uProgress - aDelay) / (1.0 - aDelay), 0.0, 1.0);
  float e = easeOutQuint(t);
  // a curling path: particles swirl in rather than fly straight
  vec3 p = mix(aStart, position, e);
  float swirl = (1.0 - e) * 2.2;
  float c = cos(swirl), s = sin(swirl);
  p.xz = mat2(c, -s, s, c) * p.xz;
  // living breath once assembled
  p.y += sin(uTime * 0.8 + position.x * 1.3 + position.z * 0.9) * 0.035 * e;
  // optional scatter (used when leaving a scene)
  p += normalize(aStart) * uScatter * (0.5 + aDelay * 3.0);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = min(aSize * (40.0 / -mv.z), 5.5) * uPixelRatio;
  vColor = aColor;
  vAlpha = mix(0.3, 0.95, e) * (1.0 - uScatter * 0.6);
}`;

const frag = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main(){
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float a = smoothstep(0.5, 0.0, d);
  if (a < 0.02) discard;
  gl_FragColor = vec4(vColor, a * vAlpha);
}`;

export function IslandPoints({
  progressRef,
  scatterRef,
  count = 22000,
}: {
  progressRef: React.RefObject<number>;
  scatterRef?: React.RefObject<number>;
  count?: number;
}) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => {
    const b = buildIsland(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(b.end, 3));
    g.setAttribute("aStart", new THREE.BufferAttribute(b.start, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(b.color, 3));
    g.setAttribute("aDelay", new THREE.BufferAttribute(b.delay, 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(b.size, 1));
    g.computeBoundingSphere();
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uScatter: { value: 0 },
      uPixelRatio: { value: typeof window === "undefined" ? 1 : Math.min(window.devicePixelRatio, 2) },
    }),
    []
  );

  useFrame((_, dt) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value += dt;
    mat.current.uniforms.uProgress.value = progressRef.current ?? 1;
    mat.current.uniforms.uScatter.value = scatterRef?.current ?? 0;
  });

  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        vertexShader={vert}
        fragmentShader={frag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
}
