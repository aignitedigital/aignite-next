// Portfolio templates. Each one turns (profile + AI text + options) into ONE self-contained HTML page:
// no scripts, no external files, every piece of user text is escaped.
import type { Generated, Profile } from "@/lib/builder";

export const TEMPLATES = [
  { id: "minimal", name: "Minimal", blurb: "Simple and clean" },
  { id: "developer", name: "Developer", blurb: "Dark, code-style" },
  { id: "freelancer", name: "Freelancer", blurb: "Services and hire button" },
  { id: "business", name: "Business", blurb: "Professional, services" },
  { id: "student", name: "Student", blurb: "CV-style, two columns" },
  { id: "timeline", name: "Timeline", blurb: "Career path, top to bottom" },
  { id: "writer", name: "Writer", blurb: "Serif, reading-first" },
  { id: "agency", name: "Agency", blurb: "Premium dark" },
] as const;
export type TemplateId = (typeof TEMPLATES)[number]["id"];

export const ACCENTS = [
  { id: "violet", hex: "#7c3aed", label: "Violet" },
  { id: "blue", hex: "#2563eb", label: "Blue" },
  { id: "green", hex: "#15803d", label: "Green" },
  { id: "orange", hex: "#c2410c", label: "Orange" },
  { id: "pink", hex: "#be185d", label: "Pink" },
  { id: "slate", hex: "#334155", label: "Slate" },
] as const;
export type AccentId = (typeof ACCENTS)[number]["id"];

export const FONTS = [
  { id: "auto", label: "Template default" },
  { id: "sans", label: "Sans-serif" },
  { id: "serif", label: "Serif" },
  { id: "mono", label: "Monospace" },
] as const;
export type FontId = (typeof FONTS)[number]["id"];

export type Options = {
  accent: AccentId;
  font: FontId;
  show: { about: boolean; skills: boolean; projects: boolean; contact: boolean };
};

export const DEFAULT_OPTIONS: Options = {
  accent: "violet",
  font: "auto",
  show: { about: true, skills: true, projects: true, contact: true },
};

export function cleanTemplate(v: unknown): TemplateId {
  return TEMPLATES.find((t) => t.id === v)?.id ?? "minimal";
}

export function cleanOptions(raw: unknown): Options {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const sh = (r.show && typeof r.show === "object" ? r.show : {}) as Record<string, unknown>;
  const on = (k: keyof Options["show"]) => (typeof sh[k] === "boolean" ? (sh[k] as boolean) : true);
  return {
    accent: ACCENTS.find((a) => a.id === r.accent)?.id ?? "violet",
    font: FONTS.find((f) => f.id === r.font)?.id ?? "auto",
    show: { about: on("about"), skills: on("skills"), projects: on("projects"), contact: on("contact") },
  };
}

const FONT_STACK: Record<Exclude<FontId, "auto">, string> = {
  sans: 'system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif',
  serif: 'Georgia,"Times New Roman",Times,serif',
  mono: 'ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace',
};
const DEFAULT_FONT: Record<TemplateId, Exclude<FontId, "auto">> = {
  minimal: "sans", developer: "mono", freelancer: "sans", business: "sans",
  student: "sans", timeline: "sans", writer: "serif", agency: "sans",
};

const e = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const para = (s: string) =>
  s.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean).map((x) => `<p>${e(x).replace(/\n/g, "<br>")}</p>`).join("");

const BASE = `*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;font-family:var(--f);line-height:1.6;color:var(--tx);background:var(--bg)}
h1,h2,h3,p,ul,ol{margin:0}a{color:var(--a)}img{max-width:100%}
.btn{display:inline-block;background:var(--a);color:#fff;text-decoration:none;padding:10px 20px;border-radius:999px;font-weight:600}
ul{list-style:none;padding:0}.ft{font-size:.75rem;opacity:.6;margin-top:48px}
@media(max-width:640px){h1{font-size:1.7rem!important}}`;

type Parts = {
  name: string; prof: string; headline: string; tagline: string;
  cta: string; email: string;
  about: string; skills: { name: string; blurb: string }[]; projects: { title: string; description: string }[];
  sh: Options["show"];
};

function parts(p: Profile, g: Generated, o: Options): Parts {
  return {
    name: e(p.name), prof: e(p.profession), headline: e(g.headline), tagline: e(g.tagline),
    cta: p.email ? `<a class="btn" href="mailto:${e(p.email)}">${e(g.cta)}</a>` : "",
    email: p.email ? e(p.email) : "",
    about: g.about ? para(g.about) : "",
    skills: g.skills.map((s) => ({ name: e(s.name), blurb: e(s.blurb) })),
    projects: g.projects.map((x) => ({ title: e(x.title), description: e(x.description) })),
    sh: o.show,
  };
}

const sec = (title: string, inner: string, cls = "") =>
  inner ? `<section class="${cls}"><h2>${title}</h2>${inner}</section>` : "";
const aboutS = (x: Parts, t = "About") => (x.sh.about && x.about ? sec(t, x.about) : "");
const contactS = (x: Parts, t = "Contact") =>
  x.sh.contact && x.email ? sec(t, `<p><a href="mailto:${x.email}">${x.email}</a></p>`) : "";
const list = (x: Parts) => x.skills.map((s) => `<div class="it"><b>${s.name}</b><span>${s.blurb}</span></div>`).join("");
const chips = (x: Parts) => `<ul class="ch">${x.skills.map((s) => `<li>${s.name}</li>`).join("")}</ul>`;
const cards = (items: { t: string; d: string }[]) =>
  `<div class="cg">${items.map((i) => `<div class="cd"><h3>${i.t}</h3><p>${i.d}</p></div>`).join("")}</div>`;
const skillCards = (x: Parts) => cards(x.skills.map((s) => ({ t: s.name, d: s.blurb })));
const projCards = (x: Parts) => cards(x.projects.map((s) => ({ t: s.title, d: s.description })));
const projList = (x: Parts) =>
  x.projects.map((s) => `<div class="it"><b>${s.title}</b><span>${s.description}</span></div>`).join("");
const skillsS = (x: Parts, t: string, f: (x: Parts) => string) => (x.sh.skills && x.skills.length ? sec(t, f(x)) : "");
const projS = (x: Parts, t: string, f: (x: Parts) => string) => (x.sh.projects && x.projects.length ? sec(t, f(x)) : "");
const tag = (x: Parts) => (x.tagline ? `<p class="tg">${x.tagline}</p>` : "");

type Tpl = { css: string; body: (x: Parts) => string };

const T: Record<TemplateId, Tpl> = {
  minimal: {
    css: `:root{--bg:#fff;--tx:#1a1a1a}.w{max-width:680px;margin:0 auto;padding:64px 24px}h1{font-size:2.1rem;line-height:1.2;margin:6px 0 10px}
.k{color:#777;font-size:.9rem}.tg{color:#555;margin-bottom:22px}section{border-top:1px solid #e5e5e5;padding:26px 0}
h2{font-size:.75rem;text-transform:uppercase;letter-spacing:.14em;color:#888;margin-bottom:12px}.it{margin-bottom:14px}.it b{display:block}.it span{color:#555}
.ch{display:flex;flex-wrap:wrap;gap:8px}.ch li{border:1px solid #ddd;border-radius:999px;padding:3px 12px;font-size:.9rem}p+p{margin-top:10px}`,
    body: (x) => `<div class="w"><header><p class="k">${x.prof}</p><h1>${x.headline}</h1>${tag(x)}${x.cta}</header>${aboutS(x)}${skillsS(x, "Skills", list)}${projS(x, "Work", projList)}${contactS(x)}<p class="ft">Made with AIgnite</p></div>`,
  },
  developer: {
    css: `:root{--bg:#0b1220;--tx:#d7e0ee;--al:color-mix(in srgb,var(--a) 45%,#fff)}a{color:var(--al)}.w{max-width:820px;margin:0 auto;padding:56px 24px}
.k{color:var(--al);font-size:.9rem}.k::before{content:"> "}h1{font-size:2rem;line-height:1.25;margin:8px 0 10px;color:#fff}.tg{color:#93a4bd;margin-bottom:22px}
section{padding:24px 0}h2{font-size:.95rem;color:var(--al);margin-bottom:12px}h2::before{content:"// ";opacity:.7}
.ch{display:flex;flex-wrap:wrap;gap:8px}.ch li{border:1px solid #2a3957;background:#111b30;border-radius:6px;padding:4px 12px;font-size:.9rem}
.cg{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.cd{background:#111b30;border:1px solid #243452;border-radius:8px;padding:16px}.cd h3{font-size:1rem;color:#fff;margin-bottom:6px}.cd p{color:#9fb0c8;font-size:.92rem}p+p{margin-top:10px}`,
    body: (x) => `<div class="w"><header><p class="k">${x.prof}</p><h1>${x.headline}</h1>${tag(x)}${x.cta}</header>${aboutS(x, "about")}${skillsS(x, "skills", chips)}${projS(x, "projects", projCards)}${contactS(x, "contact")}<p class="ft">Made with AIgnite</p></div>`,
  },
  freelancer: {
    css: `:root{--bg:#fff;--tx:#18181b}.hero{background:#f6f7f9;padding:72px 24px 56px}.w{max-width:900px;margin:0 auto;padding:0 24px}.hero .w{padding:0}
.k{color:var(--a);font-weight:600;margin-bottom:8px}h1{font-size:2.4rem;line-height:1.15;margin-bottom:12px;max-width:720px}.tg{color:#52525b;max-width:640px;margin-bottom:24px}
section{padding:40px 0 0}h2{font-size:1.3rem;margin-bottom:16px}.cg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.cd{border:1px solid #e4e4e7;border-top:4px solid var(--a);border-radius:10px;padding:16px}.cd h3{font-size:1.02rem;margin-bottom:6px}.cd p{color:#52525b;font-size:.93rem}p+p{margin-top:10px}
.band{margin-top:48px;background:var(--a);color:#fff;padding:36px 24px;text-align:center}.band a{color:#fff;font-weight:600}.band h2{margin-bottom:8px}`,
    body: (x) => `<div class="hero"><div class="w"><p class="k">${x.prof}</p><h1>${x.headline}</h1>${tag(x)}${x.cta}</div></div><div class="w">${aboutS(x)}${skillsS(x, "Services", skillCards)}${projS(x, "Selected work", projCards)}</div>${x.sh.contact && x.email ? `<div class="band"><h2>Let's talk</h2><p><a href="mailto:${x.email}">${x.email}</a></p></div>` : ""}<div class="w"><p class="ft">Made with AIgnite</p></div>`,
  },
  business: {
    css: `:root{--bg:#f5f7fa;--tx:#1f2937}.bar{background:#fff;border-bottom:1px solid #e5e7eb}.bar .w{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 24px}.bar b{font-size:1.05rem}
.w{max-width:960px;margin:0 auto;padding:0 24px}.hero{background:var(--a);color:#fff;padding:64px 24px}.hero .w{padding:0}h1{font-size:2.3rem;line-height:1.18;margin-bottom:12px;max-width:740px}.tg{opacity:.9;max-width:640px;margin-bottom:22px}
.hero .btn{background:#fff;color:var(--a)}.bar .btn{padding:8px 16px}section{padding:40px 0 0}h2{font-size:1.25rem;margin-bottom:14px}
.cg{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.cd{background:#fff;border:1px solid #e5e7eb;border-radius:10px;padding:18px}.cd h3{font-size:1.02rem;margin-bottom:6px}.cd p{color:#4b5563;font-size:.93rem}p+p{margin-top:10px}`,
    body: (x) => `<div class="bar"><div class="w"><b>${x.name}</b>${x.cta}</div></div><div class="hero"><div class="w"><h1>${x.headline}</h1>${tag(x)}<p>${x.prof}</p></div></div><div class="w">${aboutS(x, "About us")}${skillsS(x, "What I do", skillCards)}${projS(x, "Work", projCards)}${contactS(x)}<p class="ft">Made with AIgnite</p></div>`,
  },
  student: {
    css: `:root{--bg:#fff;--tx:#1e293b}.pg{display:grid;grid-template-columns:260px minmax(0,1fr);min-height:100vh}aside{background:#eef2f9;padding:40px 24px}
aside h1{font-size:1.45rem;line-height:1.25;margin-bottom:4px}aside .k{color:#475569;margin-bottom:22px}aside h2{font-size:.72rem;text-transform:uppercase;letter-spacing:.12em;color:#64748b;margin:20px 0 8px}
aside li{padding:3px 0;font-size:.93rem;border-left:3px solid var(--a);padding-left:8px;margin-bottom:5px}main{padding:40px 36px;max-width:720px}
.hd{font-size:1.5rem;line-height:1.25;margin-bottom:6px}.tg{color:#64748b;margin-bottom:18px}section{padding-top:26px}main h2{font-size:1.1rem;border-bottom:2px solid var(--a);padding-bottom:6px;margin-bottom:12px;display:inline-block}
.it{margin-bottom:14px}.it b{display:block}.it span{color:#475569}p+p{margin-top:10px}
@media(max-width:760px){.pg{grid-template-columns:1fr}main{padding:28px 24px}}`,
    body: (x) => `<div class="pg"><aside><h1>${x.name}</h1><p class="k">${x.prof}</p>${x.sh.contact && x.email ? `<h2>Contact</h2><p><a href="mailto:${x.email}">${x.email}</a></p>` : ""}${x.sh.skills && x.skills.length ? `<h2>Skills</h2><ul>${x.skills.map((s) => `<li>${s.name}</li>`).join("")}</ul>` : ""}</aside><main><h2 class="hd" style="border:0;display:block">${x.headline}</h2>${tag(x)}${aboutS(x, "Profile")}${x.sh.skills && x.skills.some((s) => s.blurb) ? sec("What I can do", list(x)) : ""}${projS(x, "Projects", projList)}<p class="ft">Made with AIgnite</p></main></div>`,
  },
  timeline: {
    css: `:root{--bg:#fff;--tx:#1f2937}.w{max-width:720px;margin:0 auto;padding:60px 24px}.k{color:var(--a);font-weight:600}h1{font-size:2.1rem;line-height:1.2;margin:6px 0 10px}.tg{color:#6b7280;margin-bottom:20px}
section{padding-top:34px}h2{font-size:1.15rem;margin-bottom:14px}.ch{display:flex;flex-wrap:wrap;gap:8px}.ch li{background:color-mix(in srgb,var(--a) 12%,#fff);color:var(--a);border-radius:999px;padding:4px 13px;font-size:.9rem;font-weight:600}
.tl{border-left:2px solid #d1d5db;margin-left:6px;padding-left:22px}.ti{position:relative;padding-bottom:22px}.ti::before{content:"";position:absolute;left:-30px;top:5px;width:14px;height:14px;border-radius:50%;background:var(--a);border:3px solid #fff;box-shadow:0 0 0 2px var(--a)}
.ti h3{font-size:1.02rem}.ti p{color:#4b5563;font-size:.95rem}p+p{margin-top:10px}`,
    body: (x) => `<div class="w"><header><p class="k">${x.prof}</p><h1>${x.headline}</h1>${tag(x)}${x.cta}</header>${aboutS(x)}${skillsS(x, "Skills", chips)}${projS(x, "Path and projects", (y) => `<div class="tl">${y.projects.map((s) => `<div class="ti"><h3>${s.title}</h3><p>${s.description}</p></div>`).join("")}</div>`)}${contactS(x)}<p class="ft">Made with AIgnite</p></div>`,
  },
  writer: {
    css: `:root{--bg:#fffdf8;--tx:#2a2622}.w{max-width:620px;margin:0 auto;padding:64px 24px}.k{font-size:.85rem;letter-spacing:.14em;text-transform:uppercase;color:#8a7f72;margin-bottom:18px}
h1{font-size:2.4rem;line-height:1.15;font-weight:400;margin-bottom:14px}.tg{font-style:italic;color:#6b6258;font-size:1.1rem;margin-bottom:34px}section{padding-top:30px}
h2{font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;color:var(--a);margin-bottom:12px}section p{font-size:1.12rem;line-height:1.85}p+p{margin-top:14px}
.it{margin-bottom:16px}.it b{font-weight:400;font-style:italic;font-size:1.12rem;display:block}.it span{color:#5f574d}.ln{font-size:1.05rem}.ft{text-align:center}`,
    body: (x) => `<div class="w"><header><p class="k">${x.prof}</p><h1>${x.headline}</h1>${tag(x)}</header>${aboutS(x)}${x.sh.skills && x.skills.length ? sec("Topics", `<p class="ln">${x.skills.map((s) => s.name).join(" · ")}</p>`) : ""}${projS(x, "Selected work", projList)}${x.sh.contact && x.email ? sec("Say hello", `<p><a href="mailto:${x.email}">${x.email}</a></p>`) : ""}<p class="ft">Made with AIgnite</p></div>`,
  },
  agency: {
    css: `:root{--bg:#12102e;--tx:#e6e4ff;--al:color-mix(in srgb,var(--a) 45%,#fff)}a{color:var(--al)}.w{max-width:960px;margin:0 auto;padding:72px 24px 56px}.k{color:var(--al);letter-spacing:.12em;text-transform:uppercase;font-size:.8rem;margin-bottom:14px}
h1{font-size:3rem;line-height:1.1;margin-bottom:16px;max-width:760px;color:#fff}.tg{color:#a9a5d8;max-width:620px;font-size:1.1rem;margin-bottom:28px}section{padding-top:52px}h2{font-size:1.2rem;color:#fff;margin-bottom:16px}
.cg{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}.cd{background:#1c1946;border:1px solid #34306e;border-radius:14px;padding:20px}.cd h3{color:#fff;margin-bottom:6px;font-size:1.05rem}.cd p{color:#b3afe0;font-size:.94rem}
section>p{color:#c9c6f2;max-width:720px}p+p{margin-top:10px}@media(max-width:640px){h1{font-size:2rem!important}}`,
    body: (x) => `<div class="w"><header><p class="k">${x.prof}</p><h1>${x.headline}</h1>${tag(x)}${x.cta}</header>${aboutS(x, "Who we are")}${skillsS(x, "Services", skillCards)}${projS(x, "Work", projCards)}${contactS(x)}<p class="ft">Made with AIgnite</p></div>`,
  },
};

export function renderPortfolio(tpl: TemplateId, p: Profile, g: Generated, o: Options): string {
  const id = cleanTemplate(tpl);
  const opt = cleanOptions(o);
  const accent = ACCENTS.find((a) => a.id === opt.accent)!.hex;
  const font = FONT_STACK[opt.font === "auto" ? DEFAULT_FONT[id] : opt.font];
  const x = parts(p, g, opt);
  const t = T[id];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(p.name)} — ${e(p.profession)}</title><meta name="description" content="${e(g.tagline || g.headline)}"><style>:root{--a:${accent};--f:${font}}${BASE}${t.css}</style></head><body>${t.body(x)}</body></html>`;
}
