import type { Metadata } from "next";
import FluidBackground from "@/components/FluidBackground";
import WorldClient from "./WorldClient";

export const metadata: Metadata = { title: "Play the AN-IDEA world" };

export default function WorldPage() {
  return (
    <div className="relative h-dvh overflow-hidden">
      <div className="fixed inset-0 -z-10">
        <FluidBackground intensity={0.85} />
      </div>
      <WorldClient />
    </div>
  );
}
