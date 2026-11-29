"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Mode = "signin" | "signup" | "reset";

export default function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [errs, setErrs] = useState({ e: "", p: "" });
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const signup = mode === "signup";
  const reset = mode === "reset";

  function go(next: Mode) {
    setMode(next);
    setMsg(null);
    setErrs({ e: "", p: "" });
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");

    const next = {
      e: /^\S+@\S+\.\S+$/.test(email) ? "" : "Enter a valid email",
      p: reset || password.length >= 8 ? "" : "Password must be at least 8 characters",
    };
    setErrs(next);
    setMsg(null);
    if (next.e || next.p) return;

    setBusy(true);
    if (reset) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setBusy(false);
      if (error) {
        setMsg({ text: error.message || "Could not send the email. Please try again later.", ok: false });
        return;
      }
      // Same message whether or not the account exists (so nobody can check who has an account).
      setMsg({ text: "If an account exists for this email, we have sent a link to reset the password.", ok: true });
    } else if (signup) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      setBusy(false);
      if (error) {
        setMsg({ text: error.message || "Could not create the account.", ok: false });
        return;
      }
      if (data.session) {
        router.push("/builder");
        return;
      }
      setMsg({
        text: "Almost done. If this email is new, we sent a confirmation link: please open it, then sign in. If you already have an account, just sign in.",
        ok: true,
      });
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) {
        setMsg({ text: error.message || "Could not sign in.", ok: false });
        return;
      }
      router.push("/builder");
    }
  }

  return (
    <div className="auth card">
      <h1>{reset ? "Reset your password" : signup ? "Create your account" : "Sign in"}</h1>
      <p className="sub" style={{ margin: 0 }}>
        {reset
          ? "Enter your email and we will send you a link to choose a new password."
          : signup
            ? "A free account lets you save and manage your portfolios."
            : "Sign in to use the AI Portfolio Builder."}
      </p>
      <form noValidate onSubmit={onSubmit}>
        <div>
          <div className="fl">
            <input id="ae" name="email" type="email" placeholder=" " autoComplete="email" />
            <label htmlFor="ae">Email</label>
          </div>
          <div className="err">{errs.e}</div>
        </div>
        {!reset && (
          <div>
            <div className="fl">
              <input
                id="ap"
                name="password"
                type="password"
                placeholder=" "
                autoComplete={signup ? "new-password" : "current-password"}
              />
              <label htmlFor="ap">Password</label>
            </div>
            <div className="err">{errs.p}</div>
          </div>
        )}
        <button className="btn p" type="submit" disabled={busy}>
          {busy ? "Please wait..." : reset ? "Send reset link" : signup ? "Create account" : "Sign in"}
        </button>
        {msg && (
          <p className={msg.ok ? "ok" : "err"} role="status" style={{ margin: 0 }}>
            {msg.text}
          </p>
        )}
      </form>
      {signup && (
        <p className="sw" style={{ fontSize: ".8rem" }}>
          By creating an account you agree to the <Link href="/terms">Terms of Use</Link> and the{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>
      )}
      {mode === "signin" && (
        <p className="sw">
          <button type="button" onClick={() => go("reset")}>Forgot your password?</button>
        </p>
      )}
      <p className="sw">
        {mode === "signin" ? "New here? " : "Already have an account? "}
        <button type="button" onClick={() => go(mode === "signin" ? "signup" : "signin")}>
          {mode === "signin" ? "Create an account" : "Sign in"}
        </button>
      </p>
      <p className="sw">
        <Link href="/">Back to home</Link>
      </p>
    </div>
  );
}
