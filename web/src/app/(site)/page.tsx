import Hero from "@/components/sections/Hero";
import { Beliefs, Problem, Proof } from "@/components/sections/Story";
import { Ecmm, Model } from "@/components/sections/Model";
import { FinalCta, Founder, HowLearning, Impact, Partners, Pathways } from "@/components/sections/Journey";

export default function Home() {
  return (
    <>
      <Hero />
      <Proof />
      <Problem />
      <Beliefs />
      <Model />
      <Ecmm />
      <Pathways />
      <HowLearning />
      <Impact />
      <Founder />
      <Partners />
      <FinalCta />
    </>
  );
}
