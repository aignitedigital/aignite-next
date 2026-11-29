"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export default function ResetPassword() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    // getSession() waits until the link in the address bar has been read, so there is no timing problem.
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const p1 = String(fd.get("p1") ?? "");
    const p2 = String(fd.get("p2") ?? "");
    if (p1.length < 8) return setErr("Password must be at least 8 characters.");
    if (p1 !== p2) return setErr("The two passwords do not match.");
    setErr("");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: p1 });
    setBusy(false);
    if (error) return setErr(error.message || "Could not change the password. Please request a new link.");
    setDone(true);
  }

  if (session === undefined) {
    return (
      <div className="auth card">
        <p className="sub" style={{ margin: 0 }}>Loading...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="auth card">
        <h1>Link not valid</h1>
        <p className="sub">This reset link is invalid or has expired. Please ask for a new one.</p>
        <Link className="btn p" href="/login">Back to sign in</Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="auth card">
        <h1>Password changed</h1>
        <p className="ok">Your password has been updated.</p>
        <Link className="btn p" href="/builder">Go to the builder</Link>
      </div>
    );
  }

  return (
    <div className="auth card">
      <h1>Choose a new password</h1>
      <p className="sub" style={{ margin: 0 }}>Use at least 8 characters.</p>
      <form noValidate onSubmit={onSubmit}>
        <div className="fl">
          <input id="rp1" name="p1" type="password" placeholder=" " autoComplete="new-password" />
          <label htmlFor="rp1">New password</label>
        </div>
        <div className="fl">
          <input id="rp2" name="p2" type="password" placeholder=" " autoComplete="new-password" />
          <label htmlFor="rp2">Repeat new password</label>
        </div>
        <button className="btn p" type="submit" disabled={busy}>
          {busy ? "Please wait..." : "Change password"}
        </button>
        {err && <p className="err" role="alert" style={{ margin: 0 }}>{err}</p>}
      </form>
    </div>
  );
}
