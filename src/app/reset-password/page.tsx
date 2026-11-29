import type { Metadata } from "next";
import ResetPassword from "@/components/ResetPassword";

export const metadata: Metadata = {
  title: "Reset password — AIgnite Digital",
  robots: { index: false, follow: false },
  alternates: { canonical: "/reset-password" },
};

export default function ResetPasswordPage() {
  return (
    <main>
      <section>
        <div className="w">
          <ResetPassword />
        </div>
      </section>
    </main>
  );
}
