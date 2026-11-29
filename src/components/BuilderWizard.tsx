"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { CATEGORIES, cleanGenerated, cleanProfile, type CategoryId, type Generated } from "@/lib/builder";
import {
  ACCENTS, DEFAULT_OPTIONS, FONTS, TEMPLATES, cleanOptions, cleanTemplate, renderPortfolio,
  type FontId, type Options, type TemplateId,
} from "@/lib/templates";

type Proj = { title: string; note: string };
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/;
const slugify = (v: string) =>
  v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
const STEPS = ["Your info", "Category & work", "AI content", "Template", "Customize"];

export default function BuilderWizard({ editId = null }: { editId?: string | null }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ name: "", profession: "", bio: "", email: "", skills: "" });
  const [category, setCategory] = useState<CategoryId | "">("");
  const [projects, setProjects] = useState<Proj[]>([{ title: "", note: "" }]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [gen, setGen] = useState<Generated | null>(null);
  const [demo, setDemo] = useState(false);
  const [savedId, setSavedId] = useState("");
  const [saveMsg, setSaveMsg] = useState("");
  const [tpl, setTpl] = useState<TemplateId>("minimal");
  const [opts, setOpts] = useState<Options>(DEFAULT_OPTIONS);
  const [mobile, setMobile] = useState(false);
  const [slugInput, setSlugInput] = useState("");
  const [published, setPublished] = useState(false);
  const [loadState, setLoadState] = useState<"idle" | "loading" | "error">(editId ? "loading" : "idle");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;

  useEffect(() => {
    if (!editId || !userId) return;
    let live = true;
    supabase
      .from("portfolios")
      .select("id,category,template,content,slug,published")
      .eq("id", editId)
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!live) return;
        if (error || !data) return setLoadState("error");
        const c = (data.content && typeof data.content === "object" ? data.content : {}) as Record<string, unknown>;
        const pr = cleanProfile({ ...(c.profile as object), category: data.category });
        const g = cleanGenerated(c.generated);
        if (!pr.ok || !g) return setLoadState("error");
        const v = pr.value;
        setF({ name: v.name, profession: v.profession, bio: v.bio, email: v.email, skills: v.skills.join(", ") });
        setCategory(v.category);
        setProjects(v.projects.length ? v.projects.map((x) => ({ title: x.title, note: x.note })) : [{ title: "", note: "" }]);
        setGen(g);
        setDemo(Boolean(c.demo));
        setTpl(cleanTemplate(data.template));
        setOpts(cleanOptions(c.options));
        setSavedId(data.id);
        setSlugInput(data.slug ?? "");
        setPublished(Boolean(data.published));
        setStep(5);
        setLoadState("idle");
      });
    return () => {
      live = false;
    };
  }, [editId, userId]);

  function build(cat: CategoryId | "other") {
    return cleanProfile({
      ...f,
      category: cat,
      skills: f.skills.split(",").map((x) => x.trim()).filter(Boolean),
      projects,
    });
  }

  function next() {
    setErr("");
    if (step === 1) {
      const r = build("other");
      if (!r.ok) return setErr(r.error);
      setStep(2);
    } else if (step === 2) {
      if (!category) return setErr("Please choose a category.");
      const r = build(category);
      if (!r.ok) return setErr(r.error);
      setStep(3);
    } else if (step === 3) {
      if (!gen) return setErr("Generate your content first.");
      setStep(4);
    } else if (step === 4) {
      setStep(5);
    }
  }

  async function generate() {
    if (!category) return setErr("Please choose a category.");
    const r = build(category);
    if (!r.ok) return setErr(r.error);
    setBusy(true);
    setErr("");
    setSaveMsg("");
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(r.value),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(json.error || "Something went wrong. Please try again.");
      } else {
        setGen(json.content as Generated);
        setDemo(Boolean(json.demo));
      }
    } catch {
      setErr("Network problem. Please try again.");
    }
    setBusy(false);
  }

  function friendly(e: { code?: string; message?: string }) {
    if (e.code === "23505") return "That link name is already taken. Please try another.";
    if (e.message && /slug/i.test(e.message)) return "Link name must be 3-60 characters: letters, numbers and dashes.";
    return e.message || "Could not save. Please try again.";
  }

  async function persist(extra: Record<string, unknown>) {
    if (!gen || !category) return null;
    const r = build(category);
    if (!r.ok) {
      setErr(r.error);
      return null;
    }
    setBusy(true);
    setErr("");
    setSaveMsg("");
    const row = {
      title: `${r.value.name} — ${r.value.profession}`.slice(0, 120),
      category,
      template: tpl,
      content: { profile: r.value, generated: gen, options: opts, demo },
      ...extra,
    };
    const q = savedId
      ? supabase.from("portfolios").update(row).eq("id", savedId).select("id").single()
      : supabase.from("portfolios").insert(row).select("id").single();
    const { data, error } = await q;
    setBusy(false);
    if (error) {
      setErr(friendly(error));
      return null;
    }
    setSavedId(data.id);
    return data.id as string;
  }

  async function save() {
    if (await persist({})) setSaveMsg("Draft saved.");
  }

  async function publish() {
    const slug = slugInput || slugify(f.name);
    if (!SLUG_RE.test(slug)) {
      return setErr("Link name must be 3-60 characters: letters, numbers and dashes.");
    }
    if (await persist({ slug, published: true })) {
      setSlugInput(slug);
      setPublished(true);
      setSaveMsg("Published.");
    }
  }

  async function unpublish() {
    if (await persist({ published: false })) {
      setPublished(false);
      setSaveMsg("Unpublished. The link no longer shows your page.");
    }
  }

  function download() {
    if (!gen || !category) return;
    const r = build(category);
    if (!r.ok) return setErr(r.error);
    const blob = new Blob([renderPortfolio(tpl, r.value, gen, opts)], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (slugify(r.value.name) || "portfolio") + ".html";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyLink(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setSaveMsg("Link copied.");
    } catch {
      setSaveMsg("Could not copy. Please select and copy the link.");
    }
  }

  function setProj(i: number, key: keyof Proj, v: string) {
    setProjects((ps) => ps.map((p, j) => (j === i ? { ...p, [key]: v } : p)));
  }
  function edit<K extends keyof Generated>(key: K, v: Generated[K]) {
    setGen((g) => (g ? { ...g, [key]: v } : g));
  }

  const prof = step >= 4 && gen && category ? build(category) : null;
  const html = (id: TemplateId) =>
    prof && prof.ok && gen ? renderPortfolio(id, prof.value, gen, opts) : "";
  const setShow = (k: keyof Options["show"], v: boolean) =>
    setOpts((o) => ({ ...o, show: { ...o.show, [k]: v } }));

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
        <p className="sub">Please sign in to start building.</p>
        <Link className="btn p" href="/login">Sign in / Create account</Link>
      </div>
    );
  }

  if (loadState === "loading") {
    return (
      <div className="auth card">
        <p className="sub" style={{ margin: 0 }}>Opening your portfolio...</p>
      </div>
    );
  }
  if (loadState === "error") {
    return (
      <div className="auth card">
        <h1>Could not open this portfolio</h1>
        <p className="sub">It may have been deleted, or it belongs to another account.</p>
        <Link className="btn p" href="/builder">Back to your portfolios</Link>
      </div>
    );
  }

  const slugValue = slugInput || slugify(f.name);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const link = `${origin}/p/${slugValue}`;

  return (
    <div className="auth" style={{ maxWidth: 980 }}>
      <div className="bh">
        <h1 style={{ margin: 0 }}>
          {editId ? "Edit" : "New"} <span className="gt">portfolio</span>
        </h1>
        <Link className="btn" href="/builder">Back</Link>
      </div>

      <div className="steps" aria-label="Progress">
        {STEPS.map((t, i) => (
          <span key={t} className={"tag" + (i + 1 === step ? " on" : "")}>
            {i + 1}. {t}
          </span>
        ))}
      </div>

      <div className="card wz">
        {step === 1 && (
          <>
            <div className="f2">
              <div className="fl">
                <input id="w-name" placeholder=" " maxLength={80} value={f.name}
                  onChange={(e) => setF({ ...f, name: e.target.value })} />
                <label htmlFor="w-name">Full name</label>
              </div>
              <div className="fl">
                <input id="w-prof" placeholder=" " maxLength={80} value={f.profession}
                  onChange={(e) => setF({ ...f, profession: e.target.value })} />
                <label htmlFor="w-prof">Profession (e.g. Web Designer)</label>
              </div>
            </div>
            <div className="fl">
              <textarea id="w-bio" rows={3} placeholder=" " maxLength={600} value={f.bio}
                onChange={(e) => setF({ ...f, bio: e.target.value })} />
              <label htmlFor="w-bio">Short bio (optional)</label>
            </div>
            <div className="f2">
              <div className="fl">
                <input id="w-email" type="email" placeholder=" " maxLength={120} value={f.email}
                  onChange={(e) => setF({ ...f, email: e.target.value })} />
                <label htmlFor="w-email">Contact email (optional)</label>
              </div>
              <div className="fl">
                <input id="w-skills" placeholder=" " value={f.skills}
                  onChange={(e) => setF({ ...f, skills: e.target.value })} />
                <label htmlFor="w-skills">Skills, separated by commas (max 10)</label>
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <p className="sub" style={{ margin: 0 }}>What best describes you?</p>
            <div className="chips" role="radiogroup" aria-label="Category">
              {CATEGORIES.map((c) => (
                <button key={c.id} type="button" role="radio" aria-checked={category === c.id}
                  className={"btn" + (category === c.id ? " p on" : "")}
                  onClick={() => setCategory(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
            <p className="sub" style={{ margin: "6px 0 0" }}>
              Your work (optional, up to 3). Only real projects, please.
            </p>
            {projects.map((p, i) => (
              <div className="f2" key={i}>
                <div className="fl">
                  <input id={`w-pt-${i}`} placeholder=" " maxLength={80} value={p.title}
                    onChange={(e) => setProj(i, "title", e.target.value)} />
                  <label htmlFor={`w-pt-${i}`}>Project {i + 1} title</label>
                </div>
                <div className="fl">
                  <input id={`w-pn-${i}`} placeholder=" " maxLength={300} value={p.note}
                    onChange={(e) => setProj(i, "note", e.target.value)} />
                  <label htmlFor={`w-pn-${i}`}>What you did (one line)</label>
                </div>
              </div>
            ))}
            {projects.length < 3 && (
              <button type="button" className="btn"
                onClick={() => setProjects([...projects, { title: "", note: "" }])}>
                + Add another project
              </button>
            )}
          </>
        )}

        {step === 3 && (
          <>
            {!gen && (
              <>
                <p className="sub" style={{ margin: 0 }}>
                  AI will write your headline, about text and descriptions using only what you entered.
                  You can edit everything afterwards.
                </p>
                <button className="btn p" type="button" disabled={busy} onClick={generate}>
                  {busy ? "Writing..." : "Generate content"}
                </button>
              </>
            )}
            {gen && (
              <>
                {demo && (
                  <p className="note">
                    Demo mode: the AI key is not set yet, so this is sample text built from your answers.
                  </p>
                )}
                <div className="fl">
                  <input id="g-h" placeholder=" " maxLength={120} value={gen.headline}
                    onChange={(e) => edit("headline", e.target.value)} />
                  <label htmlFor="g-h">Headline</label>
                </div>
                <div className="fl">
                  <input id="g-t" placeholder=" " maxLength={200} value={gen.tagline}
                    onChange={(e) => edit("tagline", e.target.value)} />
                  <label htmlFor="g-t">Tagline</label>
                </div>
                <div className="fl">
                  <textarea id="g-a" rows={5} placeholder=" " maxLength={1200} value={gen.about}
                    onChange={(e) => edit("about", e.target.value)} />
                  <label htmlFor="g-a">About</label>
                </div>
                {gen.skills.map((s, i) => (
                  <div className="fl" key={"s" + i}>
                    <input id={`g-s-${i}`} placeholder=" " maxLength={200} value={s.blurb}
                      onChange={(e) =>
                        edit("skills", gen.skills.map((x, j) => (j === i ? { ...x, blurb: e.target.value } : x)))
                      } />
                    <label htmlFor={`g-s-${i}`}>Skill: {s.name}</label>
                  </div>
                ))}
                {gen.projects.map((p, i) => (
                  <div className="fl" key={"p" + i}>
                    <textarea id={`g-p-${i}`} rows={2} placeholder=" " maxLength={400} value={p.description}
                      onChange={(e) =>
                        edit("projects", gen.projects.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))
                      } />
                    <label htmlFor={`g-p-${i}`}>Project: {p.title}</label>
                  </div>
                ))}
                <p className="sub" style={{ margin: 0, fontSize: ".8rem" }}>
                  AI can make mistakes. Please read everything and fix anything that is not true before you publish.
                </p>
                <div className="row2">
                  <button className="btn p" type="button" disabled={busy} onClick={save}>
                    {busy ? "Please wait..." : savedId ? "Save changes" : "Save draft"}
                  </button>
                  <button className="btn" type="button" disabled={busy} onClick={generate}>
                    Regenerate
                  </button>
                </div>
                {saveMsg && (
                  <p className="ok" role="status" style={{ margin: 0 }}>
                    {saveMsg} <Link href="/builder">See your portfolios</Link>
                  </p>
                )}
              </>
            )}
          </>
        )}

        {step === 4 && (
          <>
            <p className="sub" style={{ margin: 0 }}>
              Pick a design. Each preview uses your own content.
            </p>
            <div className="tpls">
              {TEMPLATES.map((t) => (
                <button key={t.id} type="button" aria-pressed={tpl === t.id}
                  className={"tpl" + (tpl === t.id ? " on" : "")} onClick={() => setTpl(t.id)}>
                  <span className="tth">
                    <iframe title={t.name + " preview"} sandbox="" tabIndex={-1} aria-hidden="true"
                      srcDoc={html(t.id)} />
                  </span>
                  <b>{t.name}</b>
                  <span>{t.blurb}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <div className="ctl">
              <div>
                <p className="sub lb">Colour</p>
                <div className="chips">
                  {ACCENTS.map((a) => (
                    <button key={a.id} type="button" className={"swt" + (opts.accent === a.id ? " on" : "")}
                      style={{ background: a.hex }} aria-label={a.label} aria-pressed={opts.accent === a.id}
                      onClick={() => setOpts({ ...opts, accent: a.id })} />
                  ))}
                </div>
              </div>
              <div>
                <label className="sub lb" htmlFor="o-font">Font</label>
                <select id="o-font" value={opts.font}
                  onChange={(e) => setOpts({ ...opts, font: e.target.value as FontId })}>
                  {FONTS.map((f) => (
                    <option key={f.id} value={f.id}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <p className="sub lb">Sections</p>
                <div className="chips">
                  {(["about", "skills", "projects", "contact"] as const).map((k) => (
                    <label key={k} className="ck">
                      <input type="checkbox" checked={opts.show[k]} onChange={(e) => setShow(k, e.target.checked)} />
                      {k[0].toUpperCase() + k.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <p className="sub lb">Preview</p>
                <div className="chips">
                  <button type="button" className={"btn" + (!mobile ? " p on" : "")} onClick={() => setMobile(false)}>Desktop</button>
                  <button type="button" className={"btn" + (mobile ? " p on" : "")} onClick={() => setMobile(true)}>Phone</button>
                </div>
              </div>
            </div>
            <div className="pv">
              <iframe title="Portfolio preview" sandbox="" srcDoc={html(tpl)}
                style={{ width: mobile ? 390 : "100%" }} />
            </div>
            <div className="row2">
              <button className="btn p" type="button" disabled={busy} onClick={save}>
                {busy ? "Please wait..." : savedId ? "Save changes" : "Save draft"}
              </button>
              <button className="btn" type="button" disabled={busy} onClick={download}>
                Download HTML
              </button>
            </div>
            <div className="pub">
              <h3 style={{ margin: 0 }}>Publish</h3>
              <p className="sub" style={{ margin: 0, fontSize: ".85rem" }}>
                Anyone with the link can see this page, including the email you entered. It is hidden from search engines.
              </p>
              <div className="fl">
                <input id="o-slug" placeholder=" " maxLength={60} value={slugValue}
                  onChange={(e) => setSlugInput(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} />
                <label htmlFor="o-slug">Link name (letters, numbers, dashes)</label>
              </div>
              <p className="sub mono" style={{ margin: 0 }}>{link}</p>
              <div className="row2">
                <button className="btn p" type="button" disabled={busy} onClick={publish}>
                  {published ? "Update published page" : "Publish"}
                </button>
                {published && (
                  <>
                    <a className="btn" href={`/p/${slugValue}`} target="_blank" rel="noreferrer">Open page</a>
                    <button className="btn" type="button" onClick={() => copyLink(link)}>Copy link</button>
                    <button className="btn" type="button" disabled={busy} onClick={unpublish}>Unpublish</button>
                  </>
                )}
              </div>
            </div>
            {saveMsg && (
              <p className="ok" role="status" style={{ margin: 0 }}>
                {saveMsg} <Link href="/builder">See your portfolios</Link>
              </p>
            )}
          </>
        )}

        {err && <p className="err" role="alert" style={{ margin: 0 }}>{err}</p>}

        <div className="row2">
          {step > 1 && (
            <button className="btn" type="button" disabled={busy} onClick={() => { setErr(""); setStep(step - 1); }}>
              Back
            </button>
          )}
          {step < 5 && (
            <button className="btn p" type="button" onClick={next}>
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
