// Shared types + validation for the AI Portfolio Builder.
// Used by BOTH the browser (forms) and the server (API route). The server never trusts the browser.

export const CATEGORIES = [
  { id: "developer", label: "Developer" },
  { id: "designer", label: "Designer" },
  { id: "writer", label: "Writer" },
  { id: "business", label: "Business" },
  { id: "student", label: "Student" },
  { id: "other", label: "Other" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export type Profile = {
  name: string;
  profession: string;
  bio: string;
  email: string;
  category: CategoryId;
  skills: string[];
  projects: { title: string; note: string }[];
};

export type Generated = {
  headline: string;
  tagline: string;
  about: string;
  skills: { name: string; blurb: string }[];
  projects: { title: string; description: string }[];
  cta: string;
};

const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function cleanProfile(
  raw: unknown
): { ok: true; value: Profile } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "Invalid request." };
  const r = raw as Record<string, unknown>;

  const name = s(r.name, 80);
  const profession = s(r.profession, 80);
  const bio = s(r.bio, 600);
  const email = s(r.email, 120);
  if (name.length < 2) return { ok: false, error: "Please enter your name." };
  if (profession.length < 2) return { ok: false, error: "Please enter your profession." };
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: "Enter a valid email." };

  const category = CATEGORIES.find((c) => c.id === r.category)?.id;
  if (!category) return { ok: false, error: "Please choose a category." };

  const skills = (Array.isArray(r.skills) ? r.skills : [])
    .map((x) => s(x, 40))
    .filter(Boolean)
    .slice(0, 10);

  const projects = (Array.isArray(r.projects) ? r.projects : [])
    .map((p) => {
      const o = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
      return { title: s(o.title, 80), note: s(o.note, 300) };
    })
    .filter((p) => p.title)
    .slice(0, 3);

  return { ok: true, value: { name, profession, bio, email, category, skills, projects } };
}

export function cleanGenerated(raw: unknown): Generated | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const headline = s(r.headline, 120);
  const about = s(r.about, 1200);
  if (!headline || !about) return null;

  const skills = (Array.isArray(r.skills) ? r.skills : [])
    .map((x) => {
      const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
      return { name: s(o.name, 40), blurb: s(o.blurb, 200) };
    })
    .filter((x) => x.name)
    .slice(0, 10);

  const projects = (Array.isArray(r.projects) ? r.projects : [])
    .map((x) => {
      const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
      return { title: s(o.title, 80), description: s(o.description, 400) };
    })
    .filter((x) => x.title)
    .slice(0, 3);

  return {
    headline,
    tagline: s(r.tagline, 200),
    about,
    skills,
    projects,
    cta: s(r.cta, 80) || "Get in touch",
  };
}

// Sample text used when no API key is configured ("demo mode").
// It only re-uses what the person typed; it does not invent facts.
export function demoContent(p: Profile): Generated {
  return {
    headline: `${p.name} — ${p.profession}`,
    tagline: "Sample text (demo mode). Add your own tagline here.",
    about:
      p.bio ||
      `Hi, I'm ${p.name}, a ${p.profession}. This is sample text from demo mode. Replace it with a few sentences about you.`,
    skills: p.skills.map((name) => ({
      name,
      blurb: "Sample description (demo mode). Say how you use this skill.",
    })),
    projects: p.projects.map((x) => ({
      title: x.title,
      description: x.note || "Sample description (demo mode). Describe what you did and the outcome.",
    })),
    cta: "Get in touch",
  };
}
