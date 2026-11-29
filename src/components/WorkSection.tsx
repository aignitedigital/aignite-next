import { cacheLife } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { Project } from "@/lib/projects";
import Work from "@/components/Work";

async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("minutes");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];

  try {
    const supabase = createClient(url, key);
    const { data, error } = await supabase
      .from("projects")
      .select("id,title,category,description,tech,features,demo_url,github_url,kind")
      .eq("published", true)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data.map((r) => ({
      id: String(r.id),
      title: r.title,
      category: r.category,
      description: r.description,
      tech: r.tech ?? [],
      features: r.features ?? [],
      demoUrl: r.demo_url ?? null,
      githubUrl: r.github_url ?? null,
      kind: r.kind === "mine" ? "mine" : "demo",
    }));
  } catch {
    return [];
  }
}

export default async function WorkSection() {
  const projects = await getProjects();
  return <Work projects={projects} />;
}
