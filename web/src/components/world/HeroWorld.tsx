"use client";
/* eslint-disable react-hooks/immutability -- three.js cameras are mutated per frame by design */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { IslandPoints } from "./IslandPoints";

function Rig({ entering }: { entering: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { camera, pointer } = useThree();
  const look = useRef(new THREE.Vector3(0, -0.6, 0));
  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * (entering ? 0.5 : 0.045);
    const tz = entering ? 2.4 : 12.5;
    const ty = entering ? 2.2 : 3.6 + pointer.y * 0.5;
    const tx = entering ? 0 : pointer.x * 0.9;
    const k = 1 - Math.pow(0.0012, dt); // frame-rate independent damping
    camera.position.x += (tx - camera.position.x) * k;
    camera.position.y += (ty - camera.position.y) * k;
    camera.position.z += (tz - camera.position.z) * k * (entering ? 1.4 : 1);
    camera.lookAt(look.current);
  });
  return <group ref={group} />;
}

function Spinner({ children, entering }: { children: React.ReactNode; entering: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * (entering ? 0.4 : 0.05);
  });
  return (
    <group ref={g} position={[0, 1.25, 0]} scale={0.72}>
      {children}
    </group>
  );
}

export default function HeroWorld({ entering = false }: { entering?: boolean }) {
  const progress = useRef(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      progress.current = 1;
      return;
    }
    let raf = 0;
    const t0 = performance.now() + 250;
    const DUR = 4600;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / DUR));
      progress.current = t;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 9, 22], fov: 38, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
    >
      <Rig entering={entering} />
      <Spinner entering={entering}>
        <IslandPoints progressRef={progress} />
      </Spinner>
    </Canvas>
  );
}
