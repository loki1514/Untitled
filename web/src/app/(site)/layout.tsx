import FluidBackground from "@/components/FluidBackground";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import Spark from "@/components/spark/Spark";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="fixed inset-0 -z-10">
        <FluidBackground />
      </div>
      <SmoothScroll />
      <Nav />
      <main>{children}</main>
      <Footer />
      <Spark />
    </>
  );
}
