import { Suspense } from "react";
import type { Metadata } from "next";
import NewPortfolio from "@/components/NewPortfolio";

export const metadata: Metadata = {
  title: "New portfolio — AIgnite Digital",
  robots: { index: false, follow: false },
  alternates: { canonical: "/builder/new" },
};

export default function NewPortfolioPage() {
  return (
    <main>
      <section>
        <div className="w">
          <Suspense
            fallback={
              <div className="auth card">
                <p className="sub" style={{ margin: 0 }}>Loading...</p>
              </div>
            }
          >
            <NewPortfolio />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
