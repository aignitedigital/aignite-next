import { createClient } from "@supabase/supabase-js";
import { cleanGenerated, cleanProfile } from "@/lib/builder";
import { cleanOptions, cleanTemplate, renderPortfolio } from "@/lib/templates";

const SLUG = /^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/;

const SAFE = {
  "Content-Type": "text/html; charset=utf-8",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  // Published pages have no scripts, no images and no outside files.
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

function page(status: number, text: string) {
  return new Response(`<!doctype html><meta charset="utf-8"><title>${text}</title><p style="font-family:sans-serif;padding:40px">${text}</p>`, {
    status,
    headers: { ...SAFE, "Cache-Control": "no-store" },
  });
}

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!SLUG.test(slug)) return page(404, "Page not found");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !anon) return page(500, "Something went wrong");

  const sb = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  // Row Level Security only lets the public read rows where published = true.
  const { data, error } = await sb
    .from("portfolios")
    .select("template,content")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) return page(500, "Something went wrong");
  if (!data) return page(404, "Page not found");

  // The stored JSON came from a browser, so it is checked again before rendering.
  const c = (data.content && typeof data.content === "object" ? data.content : {}) as Record<string, unknown>;
  const profile = cleanProfile(c.profile);
  const gen = cleanGenerated(c.generated);
  if (!profile.ok || !gen) return page(404, "Page not found");

  const html = renderPortfolio(cleanTemplate(data.template), profile.value, gen, cleanOptions(c.options));
  return new Response(html, {
    status: 200,
    headers: { ...SAFE, "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300" },
  });
}
