"use client";

import dynamic from "next/dynamic";

const WorldExplorer = dynamic(() => import("@/components/world/WorldExplorer"), {
  ssr: false,
  loading: () => (
    <div className="grid h-dvh place-items-center">
      <p className="t-eyebrow">Assembling the world…</p>
    </div>
  ),
});

export default function WorldClient() {
  return <WorldExplorer />;
}
