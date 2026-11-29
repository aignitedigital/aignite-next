import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Sign in — AIgnite Digital",
  robots: { index: false, follow: false },
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <main>
      <section>
        <div className="w">
          <AuthForm />
        </div>
      </section>
    </main>
  );
}
