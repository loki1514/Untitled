"use client";
/* eslint-disable react-hooks/immutability -- three.js cameras and DOM anchors are mutated per frame by design */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { BrainScene, IDEA } from "./BrainScene";

// camera sits beside the brain (a three-quarter profile: the view people recognise as "a brain"),
// pulled back far enough that the whole brain fits whatever the screen shape
function Rig({ entering, target }: { entering: boolean; target: React.RefObject<THREE.Object3D | null> }) {
  const { camera, pointer, size } = useThree();
  const look = useRef(new THREE.Vector3());
  const ideaW = useRef(new THREE.Vector3());
  useFrame((_, dt) => {
    const aspect = size.width / size.height;
    const dist = Math.max(16, 6.6 / (0.611 * aspect));
    const lift = 0.11 * dist; // brain centre sits above the middle of the screen, clear of the headline
    const dir = new THREE.Vector3(1, 0.12 + pointer.y * 0.04, 0.22 + pointer.x * 0.05).normalize();
    target.current?.getWorldPosition(ideaW.current);
    const k = 1 - Math.pow(entering ? 0.0006 : 0.003, dt);
    const goal = entering
      ? ideaW.current.clone().add(dir.clone().multiplyScalar(0.35))
      : new THREE.Vector3(0, -lift, 0).add(dir.multiplyScalar(dist));
    const lookGoal = entering ? ideaW.current : new THREE.Vector3(0, -lift, 0);
    camera.position.lerp(goal, k);
    look.current.lerp(lookGoal, k);
    camera.lookAt(look.current);
  });
  return null;
}

function Sway({ children, entering }: { children: React.ReactNode; entering: boolean }) {
  const g = useRef<THREE.Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    if (!g.current || entering) return;
    t.current += dt;
    // a slow breath of rotation around the profile, never far enough to lose the side view
    g.current.rotation.y = Math.sin(t.current * 0.14) * 0.2;
  });
  return <group ref={g}>{children}</group>;
}

// keeps a DOM element (the ENTER ring) glued to the brain's centre on screen
function Anchor({ target, el }: { target: React.RefObject<THREE.Object3D | null>; el: React.RefObject<HTMLElement | null> }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    if (!target.current || !el.current) return;
    target.current.getWorldPosition(v).project(camera);
    const x = (v.x * 0.5 + 0.5) * size.width;
    const y = (-v.y * 0.5 + 0.5) * size.height;
    el.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    el.current.style.opacity = "1";
  });
  return null;
}

export default function HeroBrain({
  entering = false,
  onActive,
  anchorRef,
}: {
  entering?: boolean;
  onActive?: (i: number) => void;
  anchorRef: React.RefObject<HTMLElement | null>;
}) {
  const idea = useRef<THREE.Object3D>(null);
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [24, 4, 8], fov: 34, near: 0.05, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
    >
      <Rig entering={entering} target={idea} />
      <Sway entering={entering}>
        <BrainScene onActive={onActive} reduce={reduce} />
        <object3D ref={idea} position={IDEA} />
      </Sway>
      <Anchor target={idea} el={anchorRef} />
    </Canvas>
  );
}
