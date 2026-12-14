import FluidBackground from "@/components/FluidBackground";
import LearnHeader from "./LearnHeader";
import Spark from "@/components/spark/Spark";
import { logout } from "@/lib/actions";
import { requireUser } from "@/lib/session";

export default async function LearnLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="relative min-h-dvh">
      <div className="fixed inset-0 -z-10">
        <FluidBackground intensity={1.15} />
      </div>
      <LearnHeader name={user.name} logout={logout} />
      <main className="wrap pb-24 pt-10">{children}</main>
      <Spark defaultMode="support" />
    </div>
  );
}
