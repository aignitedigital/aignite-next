"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type Row = {
  id: string;
  title: string;
  template: string;
  published: boolean;
  slug: string | null;
  updated_at: string;
};

export default function BuilderHome() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    let live = true;
    // Always filter by user_id: published portfolios of other people are also readable.
    supabase
      .from("portfolios")
      .select("id,title,template,published,slug,updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .then(({ data, error }) => {
        if (!live) return;
        if (error) {
          setFailed(true);
          setRows([]);
        } else {
          setFailed(false);
          setRows((data ?? []) as Row[]);
        }
      });
    return () => {
      live = false;
    };
  }, [userId]);

  async function remove(id: string) {
    if (!window.confirm("Delete this portfolio? This cannot be undone.")) return;
    const { error } = await supabase.from("portfolios").delete().eq("id", id);
    if (error) return setFailed(true);
    setRows((rs) => (rs ? rs.filter((r) => r.id !== id) : rs));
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
        <h1>AI Portfolio Builder</h1>
        <p className="sub">Sign in or create a free account to build and save your portfolios.</p>
        <Link className="btn p" href="/login">
          Sign in / Create account
        </Link>
      </div>
    );
  }

  return (
    <div className="auth" style={{ maxWidth: 760 }}>
      <div className="bh">
        <div>
          <h1 style={{ margin: 0 }}>
            Your <span className="gt">portfolios</span>
          </h1>
          <p className="sub" style={{ margin: "4px 0 0" }}>
            Signed in as {session.user.email}
          </p>
        </div>
        <button className="btn" type="button" onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </div>

      <div className="pl">
        <div className="card">
          <div>
            <h3 style={{ margin: 0 }}>New portfolio</h3>
            <p>Answer a few questions and let AI write the content.</p>
          </div>
          <Link className="btn p" href="/builder/new">
            Start
          </Link>
        </div>

        {failed && (
          <p className="err">Could not load your portfolios. Please refresh and try again.</p>
        )}
        {rows && rows.length === 0 && !failed && (
          <p className="sub" style={{ margin: 0 }}>
            You have no portfolios yet.
          </p>
        )}
        {rows?.map((r) => (
          <div className="card" key={r.id}>
            <div>
              <h3 style={{ margin: 0 }}>{r.title}</h3>
              <p>
                Template: {r.template} · Updated {new Date(r.updated_at).toLocaleDateString()}
              </p>
            </div>
            <div className="row2" style={{ alignItems: "center" }}>
              <span className="tag">{r.published ? "Published" : "Draft"}</span>
              {r.published && r.slug && (
                <a className="btn" href={`/p/${r.slug}`} target="_blank" rel="noreferrer">View</a>
              )}
              <Link className="btn" href={`/builder/new?edit=${r.id}`}>Edit</Link>
              <button className="btn" type="button" onClick={() => remove(r.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
