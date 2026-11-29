import type { Metadata } from "next";
import BuilderHome from "@/components/BuilderHome";

export const metadata: Metadata = {
  title: "AI Portfolio Builder — AIgnite Digital",
  robots: { index: false, follow: false },
  alternates: { canonical: "/builder" },
};

export default function BuilderPage() {
  return (
    <main>
      <section>
        <div className="w">
          <BuilderHome />
        </div>
      </section>
    </main>
  );
}
